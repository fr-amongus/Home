import type { Express } from "express";
import { createServer, type Server } from "http";
import { setupAuth } from "./auth";
import { storage } from "./storage";
import { z } from "zod";
import { insertPostSchema, insertCommentSchema } from "@shared/schema";
import { ModBot } from "./modbot";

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

  const httpServer = createServer(app);
  return httpServer;
}
