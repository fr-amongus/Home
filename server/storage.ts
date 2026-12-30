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
  mailMessages, MailMessage,
  communities,
  adminActions,
  installedApps, InstalledApp, InstalledAppFile,
  siteSettings,
  discordAccounts, DiscordAccount, InsertDiscordAccount,
  insertUserSchema, insertPostSchema, insertCommentSchema, 
  insertWarningSchema, insertActivitySchema
} from "@shared/schema";
import { eq, desc, and, sql, inArray, or } from "drizzle-orm";

const PostgresSessionStore = connectPg(session);

export interface IStorage {
  // Auth
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(userData: InsertUser): Promise<User>;
  getDiscordAccountByUserId(userId: number): Promise<DiscordAccount | undefined>;
  getDiscordAccountByDiscordUserId(discordUserId: string): Promise<DiscordAccount | undefined>;
  saveDiscordAccount(accountData: InsertDiscordAccount): Promise<DiscordAccount>;
  deleteDiscordAccountByUserId(userId: number): Promise<void>;
  updateUserWarningCount(userId: number, warningCount: number): Promise<void>;
  banUser(userId: number): Promise<void>;
  
  // Posts
  getPosts(tab?: string, userId?: number, community?: string): Promise<Post[]>;
  getPostById(id: number): Promise<Post | undefined>;
  getUserRecentMessages(userId: number, limit: number): Promise<Post[]>;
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
  
  // Communities
  getCommunities(): Promise<any[]>;
  createCommunity(name: string, description: string | null, imageUrl: string | null): Promise<any>;
  updateCommunity(id: number, name: string, description: string | null, imageUrl: string | null): Promise<any>;
  deleteCommunity(id: number): Promise<void>;

  // Home Mail
  getMailInbox(userId: number): Promise<any[]>;
  getMailSent(userId: number): Promise<any[]>;
  getMailStarred(userId: number): Promise<any[]>;
  getMailById(id: number): Promise<MailMessage | undefined>;
  sendMail(fromUserId: number, toAddress: string, subject: string, content: string): Promise<MailMessage>;
  markMailRead(id: number, userId: number): Promise<void>;
  toggleMailStar(id: number, userId: number): Promise<void>;
  deleteMail(id: number, userId: number): Promise<void>;
  getUnreadCount(userId: number): Promise<number>;

  // Site Settings
  getSiteSetting(key: string): Promise<string | null>;
  setSiteSetting(key: string, value: string): Promise<void>;

  // Admin dashboard
  getAdminDashboard(): Promise<any>;
  setUserBanned(userId: number, isBanned: boolean): Promise<void>;
  issueAdminWarning(
    actorUserId: number,
    targetUserId: number,
    reason: string,
  ): Promise<{ id: number; warningNumber: number; username: string } | undefined>;
  logAdminAction(actorUserId: number, action: string, targetType: string, targetId?: string | null, details?: string | null): Promise<void>;

  // Administrator-installed applications
  getInstalledApps(): Promise<InstalledApp[]>;
  getInstalledAppBySlug(slug: string): Promise<InstalledApp | undefined>;
  saveInstalledApp(data: {
    slug: string;
    name: string;
    description: string | null;
    iconUrl: string | null;
    launchUrl?: string | null;
    entryPath: string;
    fileManifest?: InstalledAppFile[];
  }): Promise<InstalledApp>;
  deleteInstalledApp(slug: string): Promise<void>;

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

  async getDiscordAccountByUserId(userId: number): Promise<DiscordAccount | undefined> {
    const result = await db.select().from(discordAccounts).where(eq(discordAccounts.userId, userId)).limit(1);
    return result[0];
  }

  async getDiscordAccountByDiscordUserId(discordUserId: string): Promise<DiscordAccount | undefined> {
    const result = await db.select().from(discordAccounts)
      .where(eq(discordAccounts.discordUserId, discordUserId))
      .limit(1);
    return result[0];
  }

  async saveDiscordAccount(accountData: InsertDiscordAccount): Promise<DiscordAccount> {
    const existing = await this.getDiscordAccountByDiscordUserId(accountData.discordUserId);
    if (existing) {
      const result = await db.update(discordAccounts)
        .set({
          userId: accountData.userId,
          username: accountData.username,
          globalName: accountData.globalName,
          email: accountData.email,
          avatar: accountData.avatar,
          accessTokenEncrypted: accountData.accessTokenEncrypted,
          refreshTokenEncrypted: accountData.refreshTokenEncrypted,
          tokenExpiresAt: accountData.tokenExpiresAt,
          guilds: accountData.guilds,
          updatedAt: new Date(),
        })
        .where(eq(discordAccounts.id, existing.id))
        .returning();
      return result[0];
    }

    const result = await db.insert(discordAccounts).values(accountData).returning();
    return result[0];
  }

  async deleteDiscordAccountByUserId(userId: number): Promise<void> {
    await db.delete(discordAccounts).where(eq(discordAccounts.userId, userId));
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
  async getUserRecentMessages(userId: number, limit: number): Promise<Post[]> {
    return db.select().from(posts)
      .where(eq(posts.userId, userId))
      .orderBy(desc(posts.createdAt))
      .limit(limit);
  }

  async getPosts(tab: string = 'all', userId?: number, community?: string): Promise<Post[]> {
    if (community) {
      return await db.select().from(posts)
        .where(eq(posts.community, community))
        .orderBy(desc(posts.createdAt));
    }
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

  // Communities methods
  async getCommunities(): Promise<any[]> {
    return await db.select().from(communities).orderBy(communities.name);
  }

  async createCommunity(name: string, description: string | null, imageUrl: string | null): Promise<any> {
    const result = await db.insert(communities).values({ name, description, imageUrl }).returning();
    return result[0];
  }

  async updateCommunity(id: number, name: string, description: string | null, imageUrl: string | null): Promise<any> {
    const result = await db
      .update(communities)
      .set({ name, description, imageUrl })
      .where(eq(communities.id, id))
      .returning();
    return result[0];
  }

  async deleteCommunity(id: number): Promise<void> {
    await db.delete(communities).where(eq(communities.id, id));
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

  // Home Mail methods
  async getMailInbox(userId: number): Promise<any[]> {
    return await db
      .select({
        id: mailMessages.id,
        fromUserId: mailMessages.fromUserId,
        fromUsername: users.username,
        toAddress: mailMessages.toAddress,
        subject: mailMessages.subject,
        content: mailMessages.content,
        isRead: mailMessages.isRead,
        isStarred: mailMessages.isStarred,
        sentAt: mailMessages.sentAt,
      })
      .from(mailMessages)
      .innerJoin(users, eq(mailMessages.fromUserId, users.id))
      .where(and(eq(mailMessages.toUserId, userId), eq(mailMessages.isDeletedByRecipient, false)))
      .orderBy(desc(mailMessages.sentAt));
  }

  async getMailSent(userId: number): Promise<any[]> {
    return await db
      .select({
        id: mailMessages.id,
        fromUserId: mailMessages.fromUserId,
        fromUsername: users.username,
        toAddress: mailMessages.toAddress,
        subject: mailMessages.subject,
        content: mailMessages.content,
        isRead: mailMessages.isRead,
        isStarred: mailMessages.isStarred,
        sentAt: mailMessages.sentAt,
      })
      .from(mailMessages)
      .innerJoin(users, eq(mailMessages.fromUserId, users.id))
      .where(and(eq(mailMessages.fromUserId, userId), eq(mailMessages.isDeletedBySender, false)))
      .orderBy(desc(mailMessages.sentAt));
  }

  async getMailStarred(userId: number): Promise<any[]> {
    return await db
      .select({
        id: mailMessages.id,
        fromUserId: mailMessages.fromUserId,
        fromUsername: users.username,
        toAddress: mailMessages.toAddress,
        subject: mailMessages.subject,
        content: mailMessages.content,
        isRead: mailMessages.isRead,
        isStarred: mailMessages.isStarred,
        sentAt: mailMessages.sentAt,
      })
      .from(mailMessages)
      .innerJoin(users, eq(mailMessages.fromUserId, users.id))
      .where(and(
        eq(mailMessages.isStarred, true),
        or(
          and(eq(mailMessages.toUserId, userId), eq(mailMessages.isDeletedByRecipient, false)),
          and(eq(mailMessages.fromUserId, userId), eq(mailMessages.isDeletedBySender, false))
        )
      ))
      .orderBy(desc(mailMessages.sentAt));
  }

  async getMailById(id: number): Promise<MailMessage | undefined> {
    const result = await db.select().from(mailMessages).where(eq(mailMessages.id, id)).limit(1);
    return result[0];
  }

  async sendMail(fromUserId: number, toAddress: string, subject: string, content: string): Promise<MailMessage> {
    // Resolve recipient: toAddress must be username@hmail.com
    const match = toAddress.match(/^([^@]+)@hmail\.com$/i);
    let toUserId: number | null = null;
    if (match) {
      const recipient = await db.select().from(users).where(eq(users.username, match[1])).limit(1);
      if (recipient[0]) toUserId = recipient[0].id;
    }
    const result = await db.insert(mailMessages).values({
      fromUserId,
      toAddress: toAddress.toLowerCase(),
      toUserId,
      subject,
      content,
    }).returning();
    return result[0];
  }

  async markMailRead(id: number, userId: number): Promise<void> {
    await db.update(mailMessages)
      .set({ isRead: true })
      .where(and(eq(mailMessages.id, id), eq(mailMessages.toUserId, userId)));
  }

  async toggleMailStar(id: number, userId: number): Promise<void> {
    const msg = await this.getMailById(id);
    if (!msg) return;
    // Only the recipient or sender can star
    if (msg.toUserId !== userId && msg.fromUserId !== userId) return;
    await db.update(mailMessages)
      .set({ isStarred: !msg.isStarred })
      .where(eq(mailMessages.id, id));
  }

  async deleteMail(id: number, userId: number): Promise<void> {
    const msg = await this.getMailById(id);
    if (!msg) return;
    if (msg.toUserId === userId) {
      await db.update(mailMessages).set({ isDeletedByRecipient: true }).where(eq(mailMessages.id, id));
    } else if (msg.fromUserId === userId) {
      await db.update(mailMessages).set({ isDeletedBySender: true }).where(eq(mailMessages.id, id));
    }
  }

  async getUnreadCount(userId: number): Promise<number> {
    const result = await db
      .select({ count: sql<number>`count(*)` })
      .from(mailMessages)
      .where(and(eq(mailMessages.toUserId, userId), eq(mailMessages.isRead, false), eq(mailMessages.isDeletedByRecipient, false)));
    return Number(result[0]?.count ?? 0);
  }

  async getSiteSetting(key: string): Promise<string | null> {
    const result = await db.select().from(siteSettings).where(eq(siteSettings.key, key)).limit(1);
    return result[0]?.value ?? null;
  }

  async setSiteSetting(key: string, value: string): Promise<void> {
    await db
      .insert(siteSettings)
      .values({ key, value })
      .onConflictDoUpdate({ target: siteSettings.key, set: { value, updatedAt: new Date() } });
  }

  async getAdminDashboard(): Promise<any> {
    const [
      userCount,
      postCount,
      commentCount,
      communityCount,
      warningCount,
      usersList,
      communitiesList,
      warningsList,
      actionsList,
    ] = await Promise.all([
      db.select({ count: sql<number>`count(*)` }).from(users),
      db.select({ count: sql<number>`count(*)` }).from(posts),
      db.select({ count: sql<number>`count(*)` }).from(comments),
      db.select({ count: sql<number>`count(*)` }).from(communities),
      db.select({ count: sql<number>`count(*)` }).from(warnings),
      db.select({
        id: users.id,
        username: users.username,
        email: users.email,
        role: users.role,
        warningCount: users.warningCount,
        isBanned: users.isBanned,
        createdAt: users.createdAt,
      }).from(users).orderBy(desc(users.createdAt)),
      db.select().from(communities).orderBy(desc(communities.createdAt)).limit(50),
      db.select({
        id: warnings.id,
        userId: warnings.userId,
        username: users.username,
        reason: warnings.reason,
        warningNumber: warnings.warningNumber,
        postId: warnings.postId,
        commentId: warnings.commentId,
        createdAt: warnings.createdAt,
      })
        .from(warnings)
        .innerJoin(users, eq(warnings.userId, users.id))
        .orderBy(desc(warnings.createdAt))
        .limit(25),
      db.select({
        id: adminActions.id,
        actorUserId: adminActions.actorUserId,
        actorUsername: users.username,
        action: adminActions.action,
        targetType: adminActions.targetType,
        targetId: adminActions.targetId,
        details: adminActions.details,
        createdAt: adminActions.createdAt,
      })
        .from(adminActions)
        .leftJoin(users, eq(adminActions.actorUserId, users.id))
        .orderBy(desc(adminActions.createdAt))
        .limit(50),
    ]);

    return {
      stats: {
        users: Number(userCount[0]?.count ?? 0),
        posts: Number(postCount[0]?.count ?? 0),
        comments: Number(commentCount[0]?.count ?? 0),
        communities: Number(communityCount[0]?.count ?? 0),
        warnings: Number(warningCount[0]?.count ?? 0),
      },
      users: usersList,
      communities: communitiesList,
      warnings: warningsList,
      actions: actionsList,
    };
  }

  async setUserBanned(userId: number, isBanned: boolean): Promise<void> {
    await db.update(users).set({ isBanned }).where(eq(users.id, userId));
  }

  async issueAdminWarning(
    actorUserId: number,
    targetUserId: number,
    reason: string,
  ): Promise<{ id: number; warningNumber: number; username: string } | undefined> {
    return db.transaction(async (tx) => {
      const [target] = await tx
        .select({ id: users.id, username: users.username, warningCount: users.warningCount })
        .from(users)
        .where(eq(users.id, targetUserId))
        .for("update");

      if (!target) return undefined;

      const warningNumber = target.warningCount + 1;
      const [warning] = await tx
        .insert(warnings)
        .values({ userId: targetUserId, reason, warningNumber })
        .returning({ id: warnings.id });

      await tx
        .update(users)
        .set({ warningCount: warningNumber })
        .where(eq(users.id, targetUserId));

      await tx.insert(mailMessages).values({
        fromUserId: actorUserId,
        toAddress: `${target.username.toLowerCase()}@hmail.com`,
        toUserId: targetUserId,
        subject: `Avertissement de modération #${warningNumber}`,
        content: `Vous avez reçu un avertissement de modération (#${warningNumber}).\n\nMotif :\n${reason}\n\nCet avertissement est ajouté à votre dossier de modération.`,
      });

      await tx.insert(adminActions).values({
        actorUserId,
        action: "user.warn",
        targetType: "user",
        targetId: String(targetUserId),
        details: JSON.stringify({ username: target.username, warningNumber, reason }),
      });

      return { id: warning.id, warningNumber, username: target.username };
    });
  }

  async logAdminAction(
    actorUserId: number,
    action: string,
    targetType: string,
    targetId: string | null = null,
    details: string | null = null,
  ): Promise<void> {
    await db.insert(adminActions).values({
      actorUserId,
      action,
      targetType,
      targetId,
      details,
    });
  }

  async getInstalledApps(): Promise<InstalledApp[]> {
    return await db.select().from(installedApps).orderBy(installedApps.name);
  }

  async getInstalledAppBySlug(slug: string): Promise<InstalledApp | undefined> {
    const result = await db.select().from(installedApps).where(eq(installedApps.slug, slug)).limit(1);
    return result[0];
  }

  async saveInstalledApp(data: {
    slug: string;
    name: string;
    description: string | null;
    iconUrl: string | null;
    launchUrl?: string | null;
    entryPath: string;
    fileManifest?: InstalledAppFile[];
  }): Promise<InstalledApp> {
    const current = await this.getInstalledAppBySlug(data.slug);
    const values = {
      ...data,
      launchUrl: data.launchUrl === undefined ? current?.launchUrl ?? null : data.launchUrl,
      fileManifest: data.fileManifest ?? current?.fileManifest ?? [],
      version: current ? current.version + (data.fileManifest || (data.launchUrl !== undefined && data.launchUrl !== current.launchUrl) ? 1 : 0) : 1,
      updatedAt: new Date(),
    };

    const result = await db
      .insert(installedApps)
      .values(values)
      .onConflictDoUpdate({
        target: installedApps.slug,
        set: {
          name: values.name,
          description: values.description,
          iconUrl: values.iconUrl,
          launchUrl: values.launchUrl,
          entryPath: values.entryPath,
          fileManifest: values.fileManifest,
          version: values.version,
          updatedAt: values.updatedAt,
        },
      })
      .returning();
    return result[0];
  }

  async deleteInstalledApp(slug: string): Promise<void> {
    await db.delete(installedApps).where(eq(installedApps.slug, slug));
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
