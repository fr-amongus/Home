import type { Express, Response } from "express";
import pg from "pg";

const { Client: PgClient } = pg;

const CHANNEL = "home_data_changes";
const production = process.env.NODE_ENV === "production";
const clients = new Map<Response, NodeJS.Timeout>();

let listenerClient: InstanceType<typeof PgClient> | null = null;
let listenerStarting = false;
let retryTimer: NodeJS.Timeout | null = null;
let retryDelayMs = 1_000;

function removeClient(response: Response) {
  const heartbeat = clients.get(response);
  if (heartbeat) clearInterval(heartbeat);
  clients.delete(response);
}

function sendChange(payload: string) {
  let change: { table?: unknown; operation?: unknown };
  try {
    change = JSON.parse(payload);
  } catch {
    return;
  }

  if (
    typeof change.table !== "string"
    || typeof change.operation !== "string"
  ) {
    return;
  }

  const event = `event: data-change\ndata: ${JSON.stringify({
    table: change.table,
    operation: change.operation,
  })}\n\n`;

  clients.forEach((_heartbeat, response) => {
    if (response.writableEnded || !response.write(event)) {
      removeClient(response);
      response.end();
    }
  });
}

function scheduleReconnect() {
  if (retryTimer) return;
  const delay = retryDelayMs;
  retryDelayMs = Math.min(retryDelayMs * 2, 30_000);
  retryTimer = setTimeout(() => {
    retryTimer = null;
    void connectListener();
  }, delay);
}

async function connectListener() {
  if (listenerStarting || listenerClient || !process.env.SUPABASE_DATABASE_URL) return;

  listenerStarting = true;
  const client = new PgClient({
    connectionString: process.env.SUPABASE_DATABASE_URL,
    connectionTimeoutMillis: 15_000,
    keepAlive: true,
    application_name: "home-realtime-listener",
  });

  const scheduleAfterDisconnect = () => {
    if (listenerClient !== client) return;
    listenerClient = null;
    scheduleReconnect();
  };

  client.on("notification", (notification) => {
    if (notification.channel === CHANNEL && notification.payload) {
      sendChange(notification.payload);
    }
  });
  client.on("error", (error) => {
    console.warn(
      "Supabase change listener disconnected; retrying.",
      (error as NodeJS.ErrnoException).code || "connection_error",
    );
    scheduleAfterDisconnect();
  });
  client.on("end", scheduleAfterDisconnect);

  try {
    await client.connect();
    await client.query(`LISTEN ${CHANNEL}`);
    listenerClient = client;
    retryDelayMs = 1_000;
    console.info("Supabase change listener connected.");
    sendChange(JSON.stringify({ table: "*", operation: "reconnected" }));
  } catch (error) {
    console.warn(
      "Supabase change listener could not connect; retrying.",
      (error as NodeJS.ErrnoException).code || "connection_error",
    );
    try { await client.end(); } catch {}
    scheduleReconnect();
  } finally {
    listenerStarting = false;
  }
}

export function setupDataSync(app: Express) {
  app.get("/api/events", (request, response) => {
    if (!production) return response.sendStatus(404);
    if (!request.isAuthenticated()) return response.sendStatus(401);

    response.status(200);
    response.set({
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    });
    response.flushHeaders();
    response.write(": connected\n\n");

    const heartbeat = setInterval(() => {
      if (response.writableEnded || !response.write(": keep-alive\n\n")) {
        removeClient(response);
        response.end();
      }
    }, 25_000);
    clients.set(response, heartbeat);
    response.on("close", () => removeClient(response));
    response.on("error", () => removeClient(response));
  });

  if (production) void connectListener();
}
