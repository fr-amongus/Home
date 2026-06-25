import type { Express } from "express";
import { createServer, type Server } from "http";
import { setupAuth } from "./auth";
import { storage } from "./storage";
import { z } from "zod";
import { insertPostSchema, insertCommentSchema } from "@shared/schema";
import { ModBot } from "./modbot";
import OpenAI from "openai";

export async function registerRoutes(app: Express): Promise<Server> {
  // Authentication routes
  setupAuth(app);

  // Create ModBot instance
  const modbot = new ModBot(storage);

  // API routes
  const apiPrefix = "/api";

  // User routes
  app.get(`${apiPrefix}/users/:id`, async (req, res) => {
    const userId = parseInt(req.params.id);
    if (isNaN(userId)) {
      return res.status(400).json({ error: "Invalid user ID" });
    }
    
    try {
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      
      // Remove sensitive data
      const { password, ...userData } = user;
      res.json(userData);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ error: "Failed to fetch user" });
    }
  });

  // Activity feed
  app.get(`${apiPrefix}/activities`, async (req, res) => {
    try {
      const activities = await storage.getActivities();
      res.json(activities);
    } catch (error) {
      console.error("Error fetching activities:", error);
      res.status(500).json({ error: "Failed to fetch activities" });
    }
  });

  // Riiverse posts
  app.get(`${apiPrefix}/posts`, async (req, res) => {
    try {
      const tab = req.query.tab as string || 'all';
      const posts = await storage.getPosts(tab);
      res.json(posts);
    } catch (error) {
      console.error("Error fetching posts:", error);
      res.status(500).json({ error: "Failed to fetch posts" });
    }
  });

  app.post(`${apiPrefix}/posts`, async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    try {
      const postData = insertPostSchema.parse(req.body);
      
      // Check content with ModBot before posting
      const { approved, reason } = await modbot.checkContent(postData.content);
      
      if (!approved) {
        // Handle warning if content is inappropriate
        await modbot.issueWarning(req.user!.id, postData.content, "post", null);
        return res.status(400).json({ error: reason });
      }
      
      // Create post
      const post = await storage.createPost({
        ...postData,
        userId: req.user!.id,
      });
      
      // Create activity for new post
      await storage.createActivity({
        userId: req.user!.id,
        type: "post",
        content: postData.content.substring(0, 100) + (postData.content.length > 100 ? "..." : ""),
        targetName: postData.community || "Riiverse",
      });
      
      res.status(201).json(post);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ errors: error.errors });
      }
      console.error("Error creating post:", error);
      res.status(500).json({ error: "Failed to create post" });
    }
  });

  // Comments
  app.get(`${apiPrefix}/posts/:postId/comments`, async (req, res) => {
    const postId = parseInt(req.params.postId);
    if (isNaN(postId)) {
      return res.status(400).json({ error: "Invalid post ID" });
    }
    
    try {
      const comments = await storage.getCommentsByPostId(postId);
      res.json(comments);
    } catch (error) {
      console.error("Error fetching comments:", error);
      res.status(500).json({ error: "Failed to fetch comments" });
    }
  });

  app.post(`${apiPrefix}/posts/:postId/comments`, async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const postId = parseInt(req.params.postId);
    if (isNaN(postId)) {
      return res.status(400).json({ error: "Invalid post ID" });
    }

    try {
      const commentData = insertCommentSchema.parse({ 
        ...req.body,
        postId
      });
      
      // Check content with ModBot before posting comment
      const { approved, reason } = await modbot.checkContent(commentData.content);
      
      if (!approved) {
        // Handle warning if content is inappropriate
        await modbot.issueWarning(req.user!.id, commentData.content, "comment", postId);
        return res.status(400).json({ error: reason });
      }
      
      // Create comment
      const comment = await storage.createComment({
        ...commentData,
        userId: req.user!.id,
      });
      
      res.status(201).json(comment);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ errors: error.errors });
      }
      console.error("Error creating comment:", error);
      res.status(500).json({ error: "Failed to create comment" });
    }
  });

  // ModBot warnings for a post
  app.get(`${apiPrefix}/posts/:postId/modbot`, async (req, res) => {
    const postId = parseInt(req.params.postId);
    if (isNaN(postId)) {
      return res.status(400).json({ error: "Invalid post ID" });
    }
    
    try {
      const warnings = await storage.getWarningsByPostId(postId);
      
      // Format warnings for frontend display
      const formattedWarnings = await Promise.all(
        warnings.map(async (warning) => {
          const user = await storage.getUser(warning.userId);
          return {
            targetUsername: user?.username || "Unknown user",
            content: warning.reason,
            warningNumber: warning.warningNumber,
            isBan: warning.warningNumber >= 20,
          };
        })
      );
      
      res.json(formattedWarnings);
    } catch (error) {
      console.error("Error fetching modbot warnings:", error);
      res.status(500).json({ error: "Failed to fetch modbot warnings" });
    }
  });

  // TVii+ routes
  app.get(`${apiPrefix}/tvii/featured`, async (req, res) => {
    try {
      const featuredShow = await storage.getFeaturedShow();
      if (!featuredShow) {
        return res.status(404).json({ error: "No featured show found" });
      }
      res.json(featuredShow);
    } catch (error) {
      console.error("Error fetching featured show:", error);
      res.status(500).json({ error: "Failed to fetch featured show" });
    }
  });

  app.get(`${apiPrefix}/tvii/recommended`, async (req, res) => {
    try {
      const recommendedShows = await storage.getRecommendedShows();
      res.json(recommendedShows);
    } catch (error) {
      console.error("Error fetching recommended shows:", error);
      res.status(500).json({ error: "Failed to fetch recommended shows" });
    }
  });

  app.get(`${apiPrefix}/tvii/continue-watching`, async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    try {
      const watchingItems = await storage.getContinueWatching(req.user!.id);
      res.json(watchingItems);
    } catch (error) {
      console.error("Error fetching continue watching:", error);
      res.status(500).json({ error: "Failed to fetch continue watching data" });
    }
  });

  // Home-GPT AI endpoint
  app.post(`${apiPrefix}/home-gpt`, async (req, res) => {
    const { message, history } = req.body;

    if (!message || typeof message !== "string") {
      return res.status(400).json({ error: "Message requis" });
    }

    if (!process.env.OPENAI_API_KEY) {
      return res.status(503).json({ error: "Clé API Groq non configurée" });
    }

    const groqKey = process.env.OPENAI_API_KEY;
    const openai = new OpenAI({
      apiKey: groqKey,
      baseURL: "https://api.groq.com/openai/v1",
    });

    const systemPrompt = `Tu es Home-GPT, un assistant IA expert en consoles et jeux Nintendo. Tu maîtrises parfaitement :

**Consoles :**
- Wii U (GamePad, eShop, Miiverse, Virtual Console)
- Wii (WiiConnect24, Canaux Wii, Wiimote, Balance Board)
- Nintendo DS & DS Lite (double écran, WFC)
- Nintendo DSi & DSi XL (DSiWare, caméra)
- Nintendo 3DS, 3DS XL, 2DS (3D sans lunettes, StreetPass, SpotPass)
- Nintendo 2DS XL, New 3DS XL (NFC, C-Stick, boutons ZL/ZR)
- Game Boy, GBC, GBA, GBA SP

**Jeux & franchises :**
- Mario (Super Mario, Mario Kart, Paper Mario, Mario Party, Mario & Luigi)
- Zelda (Ocarina of Time, Wind Waker HD, Twilight Princess HD, Breath of the Wild)
- Pokémon (toutes les générations jusqu'à XY/ORAS/SM sur 3DS)
- Splatoon, Pikmin, Xenoblade Chronicles, Fire Emblem, Metroid
- Super Smash Bros., Donkey Kong, Yoshi, Kirby, Star Fox

**Services & fonctionnalités :**
- Nintendo Network, NNID, Nintendo eShop
- Miiverse, StreetPass, SpotPass, Download Play
- Virtual Console, Club Nintendo
- Paramètres parents, contrôle parental
- Dépannage technique, codes d'erreur, réparations courantes

Réponds toujours en français, de façon précise, utile et chaleureuse. Si tu ne sais pas quelque chose avec certitude, dis-le honnêtement. Sois enthousiaste à propos de Nintendo !`;

    try {
      const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
        { role: "system", content: systemPrompt },
      ];

      if (Array.isArray(history)) {
        for (const h of history) {
          if (h.role === "user" || h.role === "assistant") {
            messages.push({ role: h.role, content: h.content });
          }
        }
      }

      messages.push({ role: "user", content: message });

      const completion = await openai.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        messages,
        max_tokens: 800,
        temperature: 0.7,
      });

      const reply = completion.choices[0]?.message?.content ?? "Désolé, je n'ai pas pu générer une réponse.";
      res.json({ reply });
    } catch (error: any) {
      console.error("Home-GPT error:", error?.message, error?.status, error?.code);
      res.status(500).json({ error: "Erreur lors de la génération de la réponse", detail: error?.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
