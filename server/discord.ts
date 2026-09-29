import { ReplitConnectors } from "@replit/connectors-sdk";
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "crypto";
import type { Request } from "express";
import type { DiscordGuild, DiscordAccount } from "@shared/schema";

const connectors = new ReplitConnectors();
const DISCORD_API_BASE = "https://discord.com/api/v10";
const DISCORD_TOKEN_URL = `${DISCORD_API_BASE}/oauth2/token`;
const DISCORD_AUTHORIZE_URL = "https://discord.com/oauth2/authorize";
const DISCORD_SCOPES = "identify email guilds";

export type DiscordIdentity = {
  id: string;
  username: string;
  globalName: string | null;
  avatar: string | null;
};

export type DiscordOAuthToken = {
  access_token: string;
  token_type: string;
  expires_in: number;
  refresh_token: string;
  scope: string;
};

export type DiscordOAuthUser = {
  id: string;
  username: string;
  global_name?: string | null;
  email?: string | null;
  verified?: boolean;
  avatar?: string | null;
};

export class DiscordOAuthConfigurationError extends Error {}

function getDiscordClientId(): string {
  const value = process.env.DISCORD_CLIENT_ID?.trim();
  if (!value) throw new DiscordOAuthConfigurationError("DISCORD_CLIENT_ID is not configured");
  return value;
}

function getDiscordClientSecret(): string {
  const value = process.env.DISCORD_CLIENT_SECRET?.trim();
  if (!value) throw new DiscordOAuthConfigurationError("DISCORD_CLIENT_SECRET is not configured");
  return value;
}

export function getDiscordRedirectUri(req: Request): string {
  const configured = process.env.DISCORD_REDIRECT_URI?.trim();
  if (configured) return configured;

  if (process.env.NODE_ENV === "production") {
    throw new DiscordOAuthConfigurationError("DISCORD_REDIRECT_URI is not configured");
  }

  const forwardedProtocol = req.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const forwardedHost = req.get("x-forwarded-host")?.split(",")[0]?.trim();
  const protocol = forwardedProtocol || req.protocol;
  const host = forwardedHost || req.get("host");
  if (!host) throw new DiscordOAuthConfigurationError("Cannot determine OAuth redirect host");
  return `${protocol}://${host}/api/auth/discord/callback`;
}

export function createDiscordAuthorizationUrl(state: string, redirectUri: string): string {
  const params = new URLSearchParams({
    client_id: getDiscordClientId(),
    response_type: "code",
    redirect_uri: redirectUri,
    scope: DISCORD_SCOPES,
    state,
    prompt: "consent",
  });
  return `${DISCORD_AUTHORIZE_URL}?${params.toString()}`;
}

async function discordFetch<T>(path: string, accessToken: string): Promise<T> {
  const response = await fetch(`${DISCORD_API_BASE}${path}`, {
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
  });
  if (!response.ok) {
    throw new Error(`Discord API ${path} failed with status ${response.status}`);
  }
  return await response.json() as T;
}

export async function exchangeDiscordCode(code: string, redirectUri: string): Promise<DiscordOAuthToken> {
  const body = new URLSearchParams({
    client_id: getDiscordClientId(),
    client_secret: getDiscordClientSecret(),
    grant_type: "authorization_code",
    code,
    redirect_uri: redirectUri,
  });
  const response = await fetch(DISCORD_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  if (!response.ok) {
    throw new Error(`Discord OAuth token exchange failed with status ${response.status}`);
  }
  return await response.json() as DiscordOAuthToken;
}

export async function getDiscordOAuthUser(accessToken: string): Promise<DiscordOAuthUser> {
  return discordFetch<DiscordOAuthUser>("/users/@me", accessToken);
}

export async function getDiscordOAuthGuilds(accessToken: string): Promise<DiscordGuild[]> {
  const guilds = await discordFetch<Array<{
    id: string;
    name: string;
    icon?: string | null;
    owner?: boolean;
    permissions?: string;
  }>>("/users/@me/guilds?limit=200", accessToken);

  return guilds.map((guild) => ({
    id: guild.id,
    name: guild.name,
    icon: guild.icon ?? null,
    owner: Boolean(guild.owner),
    permissions: guild.permissions ?? "0",
  }));
}

function encryptionKey(): Buffer {
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("SESSION_SECRET is required to protect Discord OAuth tokens");
  return createHash("sha256").update(`home-discord-oauth:${secret}`).digest();
}

export function encryptDiscordToken(value: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", encryptionKey(), iv);
  const encrypted = Buffer.concat([cipher.update(value, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString("base64url")}.${tag.toString("base64url")}.${encrypted.toString("base64url")}`;
}

export function decryptDiscordToken(value: string): string {
  const [ivValue, tagValue, encryptedValue] = value.split(".");
  if (!ivValue || !tagValue || !encryptedValue) throw new Error("Invalid encrypted Discord token");
  const decipher = createDecipheriv(
    "aes-256-gcm",
    encryptionKey(),
    Buffer.from(ivValue, "base64url"),
  );
  decipher.setAuthTag(Buffer.from(tagValue, "base64url"));
  return Buffer.concat([
    decipher.update(Buffer.from(encryptedValue, "base64url")),
    decipher.final(),
  ]).toString("utf8");
}

export function discordAvatarUrl(user: Pick<DiscordOAuthUser, "id" | "avatar">): string | null {
  return user.avatar ? `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png` : null;
}

export function publicDiscordAccount(account: DiscordAccount) {
  return {
    discordUserId: account.discordUserId,
    username: account.username,
    globalName: account.globalName,
    email: account.email,
    avatar: account.avatar,
    guilds: account.guilds,
    linkedAt: account.createdAt,
    updatedAt: account.updatedAt,
  };
}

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