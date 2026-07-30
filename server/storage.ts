import session from "express-session";
import connectPg from "connect-pg-simple";
import { db, pool } from "@db";
import { 
  users, User, InsertUser,
  posts, Post,
  comments, Comment,
  warnings, Warning,
  activities, Activity, InsertActivity,
  shows, Show,
  watchProgress, WatchProgress,
  follows,
  insertUserSchema, insertPostSchema, insertCommentSchema, 
  insertWarningSchema, insertActivitySchema
} from "@shared/schema";
import { eq, desc, and, sql, inArray } from "drizzle-orm";

const PostgresSessionStore = connectPg(session);

export interface IStorage {
  // Auth
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(userData: InsertUser): Promise<User>;
  updateUserWarningCount(userId: number, warningCount: number): Promise<void>;
  banUser(userId: number): Promise<void>;
  
  // Posts
  getPosts(tab?: string, userId?: number): Promise<Post[]>;
  getPostById(id: number): Promise<Post | undefined>;
  createPost(postData: any): Promise<Post>;
  
  // Comments
  getCommentsByPostId(postId: number): Promise<Comment[]>;
  createComment(commentData: any): Promise<Comment>;
  
  // Warnings
  getWarningsByUserId(userId: number): Promise<Warning[]>;
  getWarningsByPostId(postId: number): Promise<Warning[]>;
  createWarning(warningData: any): Promise<Warning>;
  
  // Activities
  getActivities(limit?: number): Promise<Activity[]>;
  createActivity(activityData: InsertActivity): Promise<Activity>;
  
  // TVii+
  getFeaturedShow(): Promise<Show | undefined>;
  getRecommendedShows(limit?: number): Promise<Show[]>;
  getContinueWatching(userId: number): Promise<any[]>;
  
  // Session Store
  sessionStore: session.Store;
}

export class DatabaseStorage implements IStorage {
  sessionStore: session.Store;

  constructor() {
    try {
      this.sessionStore = new PostgresSessionStore({ 
        pool, 
        createTableIfMissing: true 
      });
    } catch (error) {
      console.warn('PostgreSQL session store failed, falling back to MemoryStore:', error);
      // Fallback to MemoryStore for development
      this.sessionStore = new session.MemoryStore();
    }
  }

  // Auth methods
  async getUser(id: number): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username)).limit(1);
    return result[0];
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
    return result[0];
  }

  async createUser(userData: InsertUser): Promise<User> {
    const validatedData = insertUserSchema.parse(userData);
    const result = await db.insert(users).values(validatedData).returning();
    return result[0];
  }

  async updateUserWarningCount(userId: number, warningCount: number): Promise<void> {
    await db.update(users)
      .set({ warningCount })
      .where(eq(users.id, userId));
  }

  async banUser(userId: number): Promise<void> {
    await db.update(users)
      .set({ isBanned: true })
      .where(eq(users.id, userId));
  }

  // Posts methods
  async getPosts(tab: string = 'all', userId?: number): Promise<Post[]> {
    if (tab === 'popular') {
      return await db.select().from(posts).orderBy(desc(posts.likes));
    }

    if (tab === 'following' && userId) {
      // Get IDs of users that the current user follows
      const followedRows = await db
        .select({ followingId: follows.followingId })
        .from(follows)
        .where(eq(follows.followerId, userId));

      const followedIds = followedRows.map(r => r.followingId);
      if (followedIds.length === 0) return [];

      return await db
        .select()
        .from(posts)
        .where(inArray(posts.userId, followedIds))
        .orderBy(desc(posts.createdAt));
    }

    // Default: all posts, newest first
    return await db.select().from(posts).orderBy(desc(posts.createdAt));
  }

  async getPostById(id: number): Promise<Post | undefined> {
    const result = await db.select().from(posts).where(eq(posts.id, id)).limit(1);
    return result[0];
  }

  async createPost(postData: any): Promise<Post> {
    const validatedData = insertPostSchema.parse(postData);
    // Add required fields that are not in the insert schema
    const insertData = {
      ...validatedData,
      userId: postData.userId // userId is required but omitted from insertPostSchema
    };
    const result = await db.insert(posts).values(insertData).returning();
    return result[0];
  }

  // Comments methods
  async getCommentsByPostId(postId: number): Promise<Comment[]> {
    return await db.select()
      .from(comments)
      .where(eq(comments.postId, postId))
      .orderBy(comments.createdAt);
  }

  async createComment(commentData: any): Promise<Comment> {
    const validatedData = insertCommentSchema.parse(commentData);
    // Add required fields that are not in the insert schema
    const insertData = {
      ...validatedData,
      userId: commentData.userId // userId is required but omitted from insertCommentSchema
    };
    const result = await db.insert(comments).values(insertData).returning();
    return result[0];
  }

  // Warnings methods
  async getWarningsByUserId(userId: number): Promise<Warning[]> {
    return await db.select()
      .from(warnings)
      .where(eq(warnings.userId, userId))
      .orderBy(desc(warnings.createdAt));
  }

  async getWarningsByPostId(postId: number): Promise<Warning[]> {
    return await db.select()
      .from(warnings)
      .where(eq(warnings.postId, postId))
      .orderBy(desc(warnings.createdAt));
  }

  async createWarning(warningData: any): Promise<Warning> {
    const validatedData = insertWarningSchema.parse(warningData);
    const result = await db.insert(warnings).values(validatedData).returning();
    return result[0];
  }

  // Activities methods
  async getActivities(limit: number = 10): Promise<Activity[]> {
    const result = await db.select({
      id: activities.id,
      userId: activities.userId,
      username: users.username,
      type: activities.type,
      content: activities.content,
      targetName: activities.targetName,
      createdAt: activities.createdAt,
    })
    .from(activities)
    .innerJoin(users, eq(activities.userId, users.id))
    .orderBy(desc(activities.createdAt))
    .limit(limit);
    
    return result;
  }

  async createActivity(activityData: InsertActivity): Promise<Activity> {
    const validatedData = insertActivitySchema.parse(activityData);
    const result = await db.insert(activities).values(validatedData).returning();
    return result[0];
  }

  // TVii+ methods
  async getFeaturedShow(): Promise<Show | undefined> {
    const result = await db.select()
      .from(shows)
      .where(eq(shows.isFeatured, true))
      .limit(1);
    return result[0];
  }

  async getRecommendedShows(limit: number = 4): Promise<Show[]> {
    return await db.select()
      .from(shows)
      .orderBy(desc(shows.createdAt))
      .limit(limit);
  }

  async getContinueWatching(userId: number): Promise<any[]> {
    const result = await db.select({
      id: watchProgress.id,
      showId: shows.id,
      title: shows.title,
      episode: watchProgress.episode,
      progress: watchProgress.progress,
      remainingTime: watchProgress.remainingTime,
      imageUrl: shows.imageUrl,
    })
    .from(watchProgress)
    .innerJoin(shows, eq(watchProgress.showId, shows.id))
    .where(eq(watchProgress.userId, userId))
    .orderBy(desc(watchProgress.lastWatched))
    .limit(5);
    
    return result;
  }
}

export const storage = new DatabaseStorage();
