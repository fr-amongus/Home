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
          const { password, ...userData } = user;
          res.status(201).json(userData);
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
            const { password, ...userData } = user;
            res.status(200).json(userData);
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
    const { password, ...userData } = req.user as SelectUser;
    res.json(userData);
  });
}
