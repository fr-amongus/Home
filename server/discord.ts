import { ReplitConnectors } from "@replit/connectors-sdk";

const connectors = new ReplitConnectors();

export type DiscordIdentity = {
  id: string;
  username: string;
  globalName: string | null;
  avatar: string | null;
};

export async function getConnectedDiscordIdentity(): Promise<DiscordIdentity> {
  const response = await connectors.proxy("discord", "/api/v10/users/@me", {
    method: "GET",
  });

  if (!response.ok) {
    throw new Error(`Discord identity request failed with status ${response.status}`);
  }

  const identity = await response.json() as {
    id?: unknown;
    username?: unknown;
    global_name?: unknown;
    avatar?: unknown;
  };

  if (typeof identity.id !== "string" || typeof identity.username !== "string") {
    throw new Error("Discord returned an invalid identity response");
  }

  return {
    id: identity.id,
    username: identity.username,
    globalName: typeof identity.global_name === "string" ? identity.global_name : null,
    avatar: typeof identity.avatar === "string" ? identity.avatar : null,
  };
}