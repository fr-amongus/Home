import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { Express, Request, Response, NextFunction } from "express";
import session from "express-session";
import { scrypt, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";
import { body, validationResult } from "express-validator";
import { storage } from "./storage";
import { User as SelectUser, insertUserSchema, loginSchema } from "@shared/schema";
import { z } from "zod";
import {
  createDiscordAuthorizationUrl,
  discordAvatarUrl,
  DiscordOAuthConfigurationError,
  encryptDiscordToken,
  exchangeDiscordCode,
  getDiscordOAuthGuilds,
  getDiscordOAuthUser,
  getDiscordRedirectUri,
  publicDiscordAccount,
} from "./discord";
import { 
  getClientIP, 
  isIPLocked, 
  recordFailedAttempt, 
  clearFailedAttempts, 
  getRemainingLockoutTime,
  sanitizeInput 
} from "./security";

declare global {
  namespace Express {
    interface User extends SelectUser {}
  }
}

declare module "express-session" {
  interface SessionData {
    discordOAuthState?: {
      value: string;
      createdAt: number;
      returnTo: string;
      linkUserId?: number;
    };
  }
}

const scryptAsync = promisify(scrypt);

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

async function comparePasswords(supplied: string, stored: string) {
  const [hashed, salt] = stored.split(".");
  const hashedBuf = Buffer.from(hashed, "hex");
  const suppliedBuf = (await scryptAsync(supplied, salt, 64)) as Buffer;
  return timingSafeEqual(hashedBuf, suppliedBuf);
}

function publicUser(user: SelectUser) {
  const { password, ...userData } = user;
  return userData;
}

function safeDiscordReturnTo(value: unknown): string {
  if (typeof value === "string" && value.startsWith("/") && !value.startsWith("//")) {
    return value;
  }
  return "/";
}

function discordUsernameBase(username: string, globalName?: string | null): string {
  const source = (globalName || username || "discord")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9_-]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 20);
  return source.length >= 3 ? source : "discord";
}

async function createUserFromDiscord(discordUser: Awaited<ReturnType<typeof getDiscordOAuthUser>>) {
  const base = discordUsernameBase(discordUser.username, discordUser.global_name);
  let username = base;
  for (let suffix = 1; suffix < 1000; suffix += 1) {
    if (!(await storage.getUserByUsername(username))) break;
    const suffixText = `_${suffix}`;
    username = `${base.slice(0, 20 - suffixText.length)}${suffixText}`;
  }

  const rawEmail = typeof discordUser.email === "string" && discordUser.email.includes("@")
    ? discordUser.email.toLowerCase()
    : `${discordUser.id}@discord.home.invalid`;
  const email = (await storage.getUserByEmail(rawEmail))
    ? `${discordUser.id}@discord.home.invalid`
    : rawEmail;

  return storage.createUser({
    username,
    email,
    password: await hashPassword(randomBytes(32).toString("base64url")),
    language: "fr",
  });
}

function discordErrorRedirect(res: Response, message: string) {
  res.redirect(`/auth?discordError=${encodeURIComponent(message)}`);
}

export function setupAuth(app: Express) {
  const sessionSettings: session.SessionOptions = {
    secret: process.env.SESSION_SECRET || "riiverse-session-secret-change-me-in-production",
    resave: false,
    saveUninitialized: false,
    store: storage.sessionStore,
    name: 'home.sid', // Custom session name for obfuscation
    cookie: {
      maxAge: 1000 * 60 * 60 * 24 * 7, // 1 week
      secure: process.env.NODE_ENV === "production", // HTTPS only in production
      httpOnly: true, // Prevent XSS attacks
      sameSite: 'lax', // 'lax' works for same-site navigation; 'strict' breaks cookie delivery on redirects
    }
  };

  app.set("trust proxy", 1);
  app.use(session(sessionSettings));
  app.use(passport.initialize());
  app.use(passport.session());

  passport.use(
    new LocalStrategy(async (username, password, done) => {
      try {
        const user = await storage.getUserByUsername(username);
        if (!user || !(await comparePasswords(password, user.password))) {
          return done(null, false);
        } 
        
        if (user.isBanned) {
          return done(null, false, { message: "Your account has been banned" });
        }
        
        return done(null, user);
      } catch (error) {
        return done(error);
      }
    }),
  );

  passport.serializeUser((user, done) => done(null, user.id));
  passport.deserializeUser(async (id: number, done) => {
    try {
      const user = await storage.getUser(id);
      done(null, user);
    } catch (error) {
      done(error);
    }
  });

  app.get("/api/auth/discord", (req, res, next) => {
    try {
      const state = randomBytes(32).toString("hex");
      const redirectUri = getDiscordRedirectUri(req);
      req.session.discordOAuthState = {
        value: state,
        createdAt: Date.now(),
        returnTo: safeDiscordReturnTo(req.query.returnTo),
        linkUserId: req.isAuthenticated() ? req.user!.id : undefined,
      };
      req.session.save((error) => {
        if (error) return next(error);
        res.redirect(createDiscordAuthorizationUrl(state, redirectUri));
      });
    } catch (error) {
      if (error instanceof DiscordOAuthConfigurationError) {
        return res.status(503).json({ error: "La connexion Discord n'est pas encore configurée." });
      }
      next(error);
    }
  });

  app.get("/api/auth/discord/callback", async (req, res) => {
    const storedState = req.session.discordOAuthState;
    delete req.session.discordOAuthState;
    const state = typeof req.query.state === "string" ? req.query.state : "";
    const code = typeof req.query.code === "string" ? req.query.code : "";

    if (
      !storedState
      || !state
      || storedState.createdAt < Date.now() - 10 * 60 * 1000
      || Buffer.byteLength(storedState.value) !== Buffer.byteLength(state)
      || !timingSafeEqual(Buffer.from(storedState.value), Buffer.from(state))
    ) {
      return discordErrorRedirect(res, "La session Discord a expiré. Recommencez.");
    }
    if (!code) return discordErrorRedirect(res, "Discord n'a pas renvoyé de code d'autorisation.");

    try {
      const redirectUri = getDiscordRedirectUri(req);
      const token = await exchangeDiscordCode(code, redirectUri);
      const discordUser = await getDiscordOAuthUser(token.access_token);
      const guilds = await getDiscordOAuthGuilds(token.access_token);
      const existingAccount = await storage.getDiscordAccountByDiscordUserId(discordUser.id);

      let localUser: SelectUser | undefined;
      if (storedState.linkUserId) {
        localUser = await storage.getUser(storedState.linkUserId);
        if (!localUser) return discordErrorRedirect(res, "Le compte Home n'existe plus.");
        if (localUser.isBanned) return discordErrorRedirect(res, "Ce compte Home est suspendu.");
        const anotherDiscordAccount = await storage.getDiscordAccountByUserId(localUser.id);
        if (anotherDiscordAccount && anotherDiscordAccount.discordUserId !== discordUser.id) {
          return discordErrorRedirect(res, "Dissociez d'abord l'autre compte Discord.");
        }
        if (existingAccount && existingAccount.userId !== localUser.id) {
          return discordErrorRedirect(res, "Ce compte Discord est déjà lié à un autre compte Home.");
        }
      } else if (existingAccount) {
        localUser = await storage.getUser(existingAccount.userId);
        if (!localUser) return discordErrorRedirect(res, "Le compte Home lié n'existe plus.");
        if (localUser.isBanned) return discordErrorRedirect(res, "Ce compte Home est suspendu.");
      } else {
        localUser = await createUserFromDiscord(discordUser);
      }

      const account = await storage.saveDiscordAccount({
        userId: localUser.id,
        discordUserId: discordUser.id,
        username: discordUser.username,
        globalName: discordUser.global_name ?? null,
        email: discordUser.email ?? null,
        avatar: discordAvatarUrl(discordUser),
        accessTokenEncrypted: encryptDiscordToken(token.access_token),
        refreshTokenEncrypted: encryptDiscordToken(token.refresh_token),
        tokenExpiresAt: new Date(Date.now() + token.expires_in * 1000),
        guilds,
        createdViaOAuth: existingAccount?.createdViaOAuth ?? !storedState.linkUserId,
      });

      req.login(localUser, (loginError) => {
        if (loginError) {
          console.error("Discord session login error:", loginError);
          return discordErrorRedirect(res, "La connexion Home n'a pas pu être créée.");
        }
        res.redirect(storedState.returnTo || "/");
      });
      void account;
    } catch (error) {
      console.error("Discord OAuth callback error:", error);
      if (error instanceof DiscordOAuthConfigurationError) {
        return discordErrorRedirect(res, "La connexion Discord n'est pas encore configurée.");
      }
      discordErrorRedirect(res, "La connexion Discord a échoué. Réessayez.");
    }
  });

  app.get("/api/auth/discord/account", async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ error: "Unauthorized" });
    const account = await storage.getDiscordAccountByUserId(req.user!.id);
    if (!account) return res.status(404).json({ error: "Aucun compte Discord lié." });
    res.json(publicDiscordAccount(account));
  });

  app.post("/api/auth/discord/unlink", async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ error: "Unauthorized" });
    const account = await storage.getDiscordAccountByUserId(req.user!.id);
    if (!account) return res.status(404).json({ error: "Aucun compte Discord lié." });
    await storage.deleteDiscordAccountByUserId(req.user!.id);
    res.json({ connected: false });
  });

  // Registration with strict validation
  app.post("/api/register", 
    // Sanitization middleware
    body('username').trim().escape(),
    body('email').trim().normalizeEmail(),
    body('password').trim(),
    body('language').trim().escape(),
    async (req, res, next) => {
      try {
        // Validate with Zod
        const validationResult = insertUserSchema.safeParse(req.body);
        if (!validationResult.success) {
          return res.status(400).json({ 
            error: "Données invalides",
            details: validationResult.error.errors
          });
        }

        const validatedData = validationResult.data;

        // Check for existing user
        const existingUser = await storage.getUserByUsername(validatedData.username);
        if (existingUser) {
          return res.status(400).json({ error: "Ce nom d'utilisateur existe déjà" });
        }

        // Check for existing email
        const existingEmail = await storage.getUserByEmail(validatedData.email);
        if (existingEmail) {
          return res.status(400).json({ error: "Cette adresse email est déjà utilisée" });
        }

        const user = await storage.createUser({
          ...validatedData,
          password: await hashPassword(validatedData.password),
        });

        req.login(user, (err) => {
          if (err) return next(err);
          res.status(201).json(publicUser(user));
        });
      } catch (error) {
        console.error("Registration error:", error);
        res.status(500).json({ error: "Erreur lors de l'inscription" });
      }
    }
  );

  app.post("/api/login",
    // Sanitization middleware
    body('username').trim().escape(),
    body('password').trim(),
    (req: Request, res: Response, next: NextFunction) => {
      try {
        const clientIP = getClientIP(req);
        
        // Check if IP is locked
        if (isIPLocked(clientIP)) {
          const remainingMinutes = getRemainingLockoutTime(clientIP);
          return res.status(429).json({ 
            error: `Compte temporairement verrouillé. Réessayez dans ${remainingMinutes} minute(s).`
          });
        }

        // Validate with Zod
        const validationResult = loginSchema.safeParse(req.body);
        if (!validationResult.success) {
          recordFailedAttempt(clientIP);
          return res.status(400).json({ 
            error: "Données invalides",
            details: validationResult.error.errors
          });
        }

        passport.authenticate("local", (err: any, user: SelectUser | false, info?: any) => {
          if (err) {
            recordFailedAttempt(clientIP);
            return next(err);
          }
          
          if (!user) {
            recordFailedAttempt(clientIP);
            return res.status(400).json({ error: info?.message || "Identifiants invalides" });
          }
          
          // Clear failed attempts on successful login
          clearFailedAttempts(clientIP);
          
          req.login(user, (loginErr) => {
            if (loginErr) return next(loginErr);
            res.status(200).json(publicUser(user));
          });
        })(req, res, next);
      } catch (error) {
        console.error("Login error:", error);
        res.status(500).json({ error: "Erreur lors de la connexion" });
      }
    }
  );

  app.post("/api/logout", (req, res, next) => {
    req.logout((err) => {
      if (err) return next(err);
      res.sendStatus(200);
    });
  });

  app.get("/api/user", (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ error: "Unauthorized" });
    res.json(publicUser(req.user as SelectUser));
  });
}
