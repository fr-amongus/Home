import type { Express } from "express";
import { createServer, type Server } from "http";
import { setupAuth } from "./auth";
import { storage } from "./storage";
import { z } from "zod";
import { insertPostSchema, insertCommentSchema } from "@shared/schema";
import { ModBot } from "./modbot";
import OpenAI from "openai";
import { XMLParser } from "fast-xml-parser";
import multer from "multer";
import { Client as ObjectStorageClient } from "@replit/object-storage";
import { randomUUID } from "crypto";

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });
const objectStorage = new ObjectStorageClient();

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

  // File upload endpoint (App Storage)
  app.post(`${apiPrefix}/upload`, upload.single("file"), async (req: any, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ error: "Unauthorized" });
    if (!req.file) return res.status(400).json({ error: "No file provided" });

    const allowed = ["image/jpeg", "image/png", "image/gif", "image/webp"];
    if (!allowed.includes(req.file.mimetype)) {
      return res.status(400).json({ error: "Type de fichier non supporté. JPEG, PNG, GIF ou WebP uniquement." });
    }

    const ext = req.file.originalname.split(".").pop() || "jpg";
    const key = `posts/${randomUUID()}.${ext}`;

    const result = await objectStorage.uploadFromBuffer(key, req.file.buffer, {
      contentType: req.file.mimetype,
    });

    if (!result.ok) {
      console.error("Object storage upload error:", result.error);
      return res.status(500).json({ error: "Échec de l'upload" });
    }

    res.json({ url: `/api/images/${encodeURIComponent(key)}` });
  });

  // Image serving from App Storage
  app.get(`${apiPrefix}/images/*`, async (req: any, res) => {
    const key = decodeURIComponent(req.params[0]);
    const result = await objectStorage.downloadAsBuffer(key);
    if (!result.ok || !result.value) {
      return res.status(404).json({ error: "Image non trouvée" });
    }
    const ext = key.split(".").pop() || "jpg";
    const mimeMap: Record<string, string> = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", gif: "image/gif", webp: "image/webp" };
    res.setHeader("Content-Type", mimeMap[ext] || "image/jpeg");
    res.setHeader("Cache-Control", "public, max-age=31536000");
    res.send(result.value);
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

  // News RSS endpoint
  app.get(`${apiPrefix}/news`, async (req, res) => {
    res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
    res.setHeader("Pragma", "no-cache");
    res.setHeader("Expires", "0");
    const { category = "all" } = req.query as { category?: string };

    // Static home ecosystem news (internal updates)
    const HOME_NEWS = [
      {
        id: "home-1",
        title: "Home News se connecte aux flux RSS en temps réel",
        summary: "La page Home News récupère désormais les vraies actualités depuis IGN, BBC, Nintendo Life et TechCrunch directement dans votre écosystème.",
        url: "",
        category: "home",
        source: "home.general.com",
        publishedAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
        imageUrl: null,
      },
      {
        id: "home-2",
        title: "TVii+ : 8 nouvelles émissions disponibles",
        summary: "TVii+ ajoute La Légende du Gaming, Console Wars, Pixel Pals, Mario Kart Championship et 4 autres contenus à son catalogue.",
        url: "",
        category: "home",
        source: "home.general.com",
        publishedAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
        imageUrl: null,
      },
      {
        id: "home-3",
        title: "Riiverse : correction des commentaires et profils",
        summary: "Les noms d'utilisateurs s'affichent correctement sur les publications. Les faux commentaires ModBot ont été supprimés.",
        url: "",
        category: "home",
        source: "home.general.com",
        publishedAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
        imageUrl: null,
      },
      {
        id: "home-4",
        title: "10 nouvelles applications accessibles dans l'écosystème",
        summary: "Radio U, 3DScore, Mii Moto, Home Sensor, Ur Trophy, Dégâts de Zone et 4 autres apps sont désormais disponibles via le menu Applications.",
        url: "",
        category: "home",
        source: "home.general.com",
        publishedAt: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
        imageUrl: null,
      },
      {
        id: "home-5",
        title: "Home-GPT propulsé par Groq llama-3.3-70b",
        summary: "L'assistant IA de l'écosystème utilise maintenant le modèle llama-3.3-70b-versatile via l'API Groq pour des réponses ultra-rapides sur Nintendo.",
        url: "",
        category: "home",
        source: "home.general.com",
        publishedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        imageUrl: null,
      },
      {
        id: "home-6",
        title: "Système d'authentification amélioré",
        summary: "La création de compte accepte désormais des mots de passe à partir de 6 caractères. Les messages d'erreur sont maintenant en français.",
        url: "",
        category: "home",
        source: "home.general.com",
        publishedAt: new Date(Date.now() - 30 * 60 * 60 * 1000).toISOString(),
        imageUrl: null,
      },
    ];

    if (category === "home") {
      return res.json(HOME_NEWS);
    }

    const RSS_SOURCES: Record<string, { url: string; label: string; cat: string }[]> = {
      gaming: [
        { url: "https://feeds.feedburner.com/ign/games-all", label: "IGN", cat: "gaming" },
      ],
      nintendo: [
        { url: "https://www.nintendolife.com/feeds/latest", label: "Nintendo Life", cat: "nintendo" },
        { url: "https://mynintendonews.com/feed/", label: "My Nintendo News", cat: "nintendo" },
      ],
      politics: [
        { url: "https://feeds.bbci.co.uk/news/world/rss.xml", label: "BBC World", cat: "politique" },
      ],
      tech: [
        { url: "https://feeds.feedburner.com/TechCrunch", label: "TechCrunch", cat: "tech" },
        { url: "https://www.theverge.com/rss/index.xml", label: "The Verge", cat: "tech" },
      ],
      ai: [
        { url: "https://www.theverge.com/rss/ai-artificial-intelligence/index.xml", label: "The Verge AI", cat: "IA" },
        { url: "https://venturebeat.com/category/ai/feed/", label: "VentureBeat AI", cat: "IA" },
      ],
      all: [
        { url: "https://feeds.feedburner.com/ign/games-all", label: "IGN", cat: "gaming" },
        { url: "https://www.nintendolife.com/feeds/latest", label: "Nintendo Life", cat: "nintendo" },
        { url: "https://feeds.bbci.co.uk/news/world/rss.xml", label: "BBC World", cat: "politique" },
        { url: "https://feeds.feedburner.com/TechCrunch", label: "TechCrunch", cat: "tech" },
        { url: "https://www.theverge.com/rss/ai-artificial-intelligence/index.xml", label: "The Verge AI", cat: "IA" },
      ],
    };

    const sources = RSS_SOURCES[category] || RSS_SOURCES.all;
    const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "@_" });

    const fetchFeed = async (source: { url: string; label: string; cat: string }) => {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 6000);
        const response = await fetch(source.url, {
          signal: controller.signal,
          headers: { "User-Agent": "Mozilla/5.0 (compatible; HomeNews/1.0)" },
        });
        clearTimeout(timeout);
        if (!response.ok) return [];
        const xml = await response.text();
        const parsed = parser.parse(xml);

        const channel = parsed?.rss?.channel || parsed?.feed;
        const rawItems = channel?.item || channel?.entry || [];
        const items = Array.isArray(rawItems) ? rawItems : [rawItems];

        return items.slice(0, 10).map((item: any, idx: number) => ({
          id: `${source.label}-${idx}`,
          title: item.title?.["#text"] || item.title || "",
          summary: item.description?.["#text"] || item.description || item.summary?.["#text"] || item.summary || "",
          url: item.link?.["#text"] || item.link?.["@_href"] || item.link || "",
          category: source.cat,
          source: source.label,
          publishedAt: item.pubDate || item.published || item.updated || new Date().toISOString(),
          imageUrl: item["media:thumbnail"]?.["@_url"] || item["media:content"]?.["@_url"] || null,
        }));
      } catch {
        return [];
      }
    };

    try {
      const results = await Promise.all(sources.map(fetchFeed));
      const articles = results.flat().filter((a: any) => a.title);
      articles.sort((a: any, b: any) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
      // For "all", prepend latest home news
      if (category === "all") {
        const combined = [...HOME_NEWS.slice(0, 2), ...articles];
        return res.json(combined);
      }
      res.json(articles);
    } catch (error) {
      console.error("News fetch error:", error);
      res.status(500).json({ error: "Impossible de charger les actualités" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
