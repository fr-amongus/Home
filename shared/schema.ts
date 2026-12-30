import { pgTable, text, serial, integer, boolean, timestamp, varchar, json, primaryKey, customType } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

const binary = customType<{ data: Buffer; driverData: Buffer }>({
  dataType: () => "bytea",
});

export const objectFiles = pgTable("home_object_files", {
  key: text("key").primaryKey(),
  content: binary("content").notNull(),
});

// Users table
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  profilePicture: text("profile_picture"),
  language: varchar("language", { length: 5 }).default("fr").notNull(), // Default to French
  role: varchar("role", { length: 20 }).default("user").notNull(), // user, admin
  warningCount: integer("warning_count").default(0).notNull(),
  isBanned: boolean("is_banned").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Simplified password validation schema for development
const passwordSchema = z.string()
  .min(6, "Le mot de passe doit contenir au moins 6 caractères")
  .max(200, "Le mot de passe ne peut pas dépasser 200 caractères");

export const insertUserSchema = createInsertSchema(users, {
  username: (schema) => schema
    .min(3, "Le nom d'utilisateur doit contenir au moins 3 caractères")
    .max(20, "Le nom d'utilisateur ne peut pas dépasser 20 caractères")
    .regex(/^[a-zA-Z0-9_-]+$/, "Le nom d'utilisateur ne peut contenir que des lettres, chiffres, tirets et underscores"),
  email: (schema) => schema
    .email("Format d'email invalide")
    .max(100, "L'email ne peut pas dépasser 100 caractères"),
  password: () => passwordSchema,
}).pick({
  username: true,
  email: true,
  password: true,
}).extend({
  language: z.string().regex(/^[a-z]{2}$/).optional().default("fr"),
});

// Login validation schema
export const loginSchema = z.object({
  username: z.string()
    .min(1, "Le nom d'utilisateur est requis")
    .max(20, "Le nom d'utilisateur ne peut pas dépasser 20 caractères"),
  password: z.string()
    .min(1, "Le mot de passe est requis")
    .max(200, "Le mot de passe ne peut pas dépasser 200 caractères")
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Login attempts tracking for security
export const loginAttempts = pgTable("login_attempts", {
  id: serial("id").primaryKey(),
  ipAddress: text("ip_address").notNull(),
  username: text("username"),
  success: boolean("success").notNull(),
  attemptedAt: timestamp("attempted_at").defaultNow().notNull(),
});

export const insertLoginAttemptSchema = createInsertSchema(loginAttempts).omit({
  id: true,
  attemptedAt: true,
});

export type LoginAttempt = typeof loginAttempts.$inferSelect;

// Communities (for Riiverse posts)
export const communities = pgTable("communities", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  description: text("description"),
  imageUrl: text("image_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertCommunitySchema = createInsertSchema(communities);
export type Community = typeof communities.$inferSelect;

// Audit trail for sensitive administrator actions
export const adminActions = pgTable("admin_actions", {
  id: serial("id").primaryKey(),
  actorUserId: integer("actor_user_id").references(() => users.id).notNull(),
  action: varchar("action", { length: 60 }).notNull(),
  targetType: varchar("target_type", { length: 30 }).notNull(),
  targetId: varchar("target_id", { length: 100 }),
  details: text("details"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type AdminAction = typeof adminActions.$inferSelect;

// Applications installed and published by an administrator
export type InstalledAppFile = {
  path: string;
  storageKey: string;
  contentType: string;
  size: number;
};

export const installedApps = pgTable("installed_apps", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 80 }).notNull().unique(),
  name: varchar("name", { length: 120 }).notNull(),
  description: text("description"),
  iconUrl: text("icon_url"),
  launchUrl: text("launch_url"),
  configurationNotes: text("configuration_notes").default("").notNull(),
  entryPath: text("entry_path").notNull(),
  fileManifest: json("file_manifest").$type<InstalledAppFile[]>().notNull(),
  version: integer("version").default(1).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type InstalledApp = typeof installedApps.$inferSelect;

export type AppPublicationSnapshot = {
  slug: string;
  name: string;
  description: string | null;
  iconUrl: string | null;
  launchUrl: string | null;
  entryPath: string;
  fileManifest: InstalledAppFile[];
  configurationNotes: string;
};

export const appPublications = pgTable("app_publications", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 80 }).notNull(),
  version: integer("version").notNull(),
  status: varchar("status", { length: 20 }).notNull(),
  snapshot: json("snapshot").$type<AppPublicationSnapshot>().notNull(),
  scheduledAt: timestamp("scheduled_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  publishedAt: timestamp("published_at", { withTimezone: true }),
});

export type AppPublication = typeof appPublications.$inferSelect;

// Posts for Riiverse
export const posts = pgTable("posts", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  content: text("content").notNull(),
  imageUrl: text("image_url"),
  community: text("community"),
  likes: integer("likes").default(0).notNull(),
  shares: integer("shares").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertPostSchema = createInsertSchema(posts).omit({
  id: true,
  userId: true,
  likes: true,
  shares: true,
  createdAt: true,
});

export type InsertPost = z.infer<typeof insertPostSchema>;
export type Post = typeof posts.$inferSelect;

// Comments on posts
export const comments = pgTable("comments", {
  id: serial("id").primaryKey(),
  postId: integer("post_id").references(() => posts.id).notNull(),
  userId: integer("user_id").references(() => users.id).notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertCommentSchema = createInsertSchema(comments).omit({
  id: true,
  userId: true,
  createdAt: true,
});

export type InsertComment = z.infer<typeof insertCommentSchema>;
export type Comment = typeof comments.$inferSelect;

// Warnings from ModBot
export const warnings = pgTable("warnings", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  postId: integer("post_id").references(() => posts.id),
  commentId: integer("comment_id").references(() => comments.id),
  reason: text("reason").notNull(),
  warningNumber: integer("warning_number").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertWarningSchema = createInsertSchema(warnings).omit({
  id: true,
  createdAt: true,
});

export type Warning = typeof warnings.$inferSelect;

// Activities for the activity feed
export const activities = pgTable("activities", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  type: varchar("type", { length: 20 }).notNull(), // 'post', 'watch', 'warning'
  content: text("content"),
  targetName: text("target_name"), // Community name, show name, or ModBot
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertActivitySchema = createInsertSchema(activities).omit({
  id: true,
  createdAt: true,
});

export type InsertActivity = z.infer<typeof insertActivitySchema>;
export type Activity = typeof activities.$inferSelect;

// TVii+ shows
export const shows = pgTable("shows", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  type: text("type").notNull(), // 'Documentary', 'Animation', etc.
  duration: text("duration").notNull(),
  imageUrl: text("image_url").notNull(),
  isFeatured: boolean("is_featured").default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertShowSchema = createInsertSchema(shows).omit({
  id: true,
  createdAt: true,
});

export type Show = typeof shows.$inferSelect;

// User watch progress
export const watchProgress = pgTable("watch_progress", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  showId: integer("show_id").references(() => shows.id).notNull(),
  episode: text("episode"),
  progress: integer("progress").notNull(), // percentage watched
  remainingTime: text("remaining_time"),
  lastWatched: timestamp("last_watched").defaultNow().notNull(),
});

export const insertWatchProgressSchema = createInsertSchema(watchProgress).omit({
  id: true,
  lastWatched: true,
});

export type WatchProgress = typeof watchProgress.$inferSelect;

// Discord tables pour la version compatible Wii U
export const discordServers = pgTable("discord_servers", {
  id: serial("id").primaryKey(),
  serverId: text("server_id").notNull().unique(), // ID du serveur Discord
  name: text("name").notNull(),
  description: text("description"),
  iconUrl: text("icon_url"),
  inviteCode: text("invite_code"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const discordChannels = pgTable("discord_channels", {
  id: serial("id").primaryKey(),
  serverId: integer("server_id").references(() => discordServers.id).notNull(),
  channelId: text("channel_id").notNull(), // ID du canal Discord
  name: text("name").notNull(),
  type: text("type").notNull(), // 'text', 'voice'
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const discordMessages = pgTable("discord_messages", {
  id: serial("id").primaryKey(),
  channelId: integer("channel_id").references(() => discordChannels.id).notNull(),
  userId: integer("user_id").references(() => users.id).notNull(),
  content: text("content").notNull(),
  attachmentUrl: text("attachment_url"),
  sentAt: timestamp("sent_at").defaultNow().notNull(),
});

export const discordUserServers = pgTable("discord_user_servers", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  serverId: integer("server_id").references(() => discordServers.id).notNull(),
  nickname: text("nickname"),
  joinedAt: timestamp("joined_at").defaultNow().notNull(),
});

// Discord schemas
export const insertDiscordServerSchema = createInsertSchema(discordServers).omit({
  id: true,
  createdAt: true,
});

export const insertDiscordChannelSchema = createInsertSchema(discordChannels).omit({
  id: true,
  createdAt: true,
});

export const insertDiscordMessageSchema = createInsertSchema(discordMessages).omit({
  id: true,
  sentAt: true,
});

export const insertDiscordUserServerSchema = createInsertSchema(discordUserServers).omit({
  id: true,
  joinedAt: true,
});

// Discord types
export type DiscordServer = typeof discordServers.$inferSelect;
export type DiscordChannel = typeof discordChannels.$inferSelect;
export type DiscordMessage = typeof discordMessages.$inferSelect;
export type DiscordUserServer = typeof discordUserServers.$inferSelect;

export type DiscordGuild = {
  id: string;
  name: string;
  icon: string | null;
  owner: boolean;
  permissions: string;
};

// Discord OAuth accounts linked to Home accounts. OAuth tokens are encrypted
// before being stored and are never returned to the client.
export const discordAccounts = pgTable("discord_accounts", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull().unique(),
  discordUserId: text("discord_user_id").notNull().unique(),
  username: text("username").notNull(),
  globalName: text("global_name"),
  email: text("email"),
  avatar: text("avatar"),
  accessTokenEncrypted: text("access_token_encrypted").notNull(),
  refreshTokenEncrypted: text("refresh_token_encrypted").notNull(),
  tokenExpiresAt: timestamp("token_expires_at").notNull(),
  guilds: json("guilds").$type<DiscordGuild[]>().notNull().default([]),
  createdViaOAuth: boolean("created_via_oauth").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertDiscordAccountSchema = createInsertSchema(discordAccounts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type DiscordAccount = typeof discordAccounts.$inferSelect;
export type InsertDiscordAccount = Omit<DiscordAccount, "id" | "createdAt" | "updatedAt">;

// Follows table (for Riiverse "Following" tab)
export const follows = pgTable("follows", {
  id: serial("id").primaryKey(),
  followerId: integer("follower_id").references(() => users.id).notNull(),
  followingId: integer("following_id").references(() => users.id).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertFollowSchema = createInsertSchema(follows).omit({
  id: true,
  createdAt: true,
});

export type Follow = typeof follows.$inferSelect;

// RELATIONS - Defined in a single place to avoid duplication issues

// User relations
export const usersRelations = relations(users, ({ many }) => ({
  posts: many(posts),
  comments: many(comments),
  warnings: many(warnings),
  activities: many(activities),
  watchProgress: many(watchProgress),
  discordMessages: many(discordMessages),
  discordUserServers: many(discordUserServers),
  discordAccounts: many(discordAccounts),
  following: many(follows, { relationName: "follower" }),
  followers: many(follows, { relationName: "following" }),
}));

// Follows relations
export const followsRelations = relations(follows, ({ one }) => ({
  follower: one(users, { fields: [follows.followerId], references: [users.id], relationName: "follower" }),
  following: one(users, { fields: [follows.followingId], references: [users.id], relationName: "following" }),
}));

// Post relations
export const postsRelations = relations(posts, ({ one, many }) => ({
  user: one(users, { fields: [posts.userId], references: [users.id] }),
  comments: many(comments),
  warnings: many(warnings),
}));

// Comment relations
export const commentsRelations = relations(comments, ({ one, many }) => ({
  user: one(users, { fields: [comments.userId], references: [users.id] }),
  post: one(posts, { fields: [comments.postId], references: [posts.id] }),
  warnings: many(warnings),
}));

// Warning relations
export const warningsRelations = relations(warnings, ({ one }) => ({
  user: one(users, { fields: [warnings.userId], references: [users.id] }),
  post: one(posts, { fields: [warnings.postId], references: [posts.id] }),
  comment: one(comments, { fields: [warnings.commentId], references: [comments.id] }),
}));

// Activity relations
export const activitiesRelations = relations(activities, ({ one }) => ({
  user: one(users, { fields: [activities.userId], references: [users.id] }),
}));

// Show relations
export const showsRelations = relations(shows, ({ many }) => ({
  watchProgress: many(watchProgress),
}));

// Watch progress relations
export const watchProgressRelations = relations(watchProgress, ({ one }) => ({
  user: one(users, { fields: [watchProgress.userId], references: [users.id] }),
  show: one(shows, { fields: [watchProgress.showId], references: [shows.id] }),
}));

// Discord server relations
export const discordServersRelations = relations(discordServers, ({ many }) => ({
  channels: many(discordChannels),
  userServers: many(discordUserServers),
}));

// Discord channel relations
export const discordChannelsRelations = relations(discordChannels, ({ one, many }) => ({
  server: one(discordServers, { fields: [discordChannels.serverId], references: [discordServers.id] }),
  messages: many(discordMessages),
}));

// Discord message relations
export const discordMessagesRelations = relations(discordMessages, ({ one }) => ({
  channel: one(discordChannels, { fields: [discordMessages.channelId], references: [discordChannels.id] }),
  user: one(users, { fields: [discordMessages.userId], references: [users.id] }),
}));

// Discord user server relations
export const discordUserServersRelations = relations(discordUserServers, ({ one }) => ({
  user: one(users, { fields: [discordUserServers.userId], references: [users.id] }),
  server: one(discordServers, { fields: [discordUserServers.serverId], references: [discordServers.id] }),
}));

// Discord OAuth account relations
export const discordAccountsRelations = relations(discordAccounts, ({ one }) => ({
  user: one(users, { fields: [discordAccounts.userId], references: [users.id] }),
}));

// Home Mail messages
export const mailMessages = pgTable("mail_messages", {
  id: serial("id").primaryKey(),
  fromUserId: integer("from_user_id").references(() => users.id).notNull(),
  toAddress: text("to_address").notNull(), // e.g. username@hmail.com
  toUserId: integer("to_user_id").references(() => users.id), // resolved if recipient exists
  subject: text("subject").notNull(),
  content: text("content").notNull(),
  isRead: boolean("is_read").default(false).notNull(),
  isStarred: boolean("is_starred").default(false).notNull(),
  isDeletedBySender: boolean("is_deleted_by_sender").default(false).notNull(),
  isDeletedByRecipient: boolean("is_deleted_by_recipient").default(false).notNull(),
  sentAt: timestamp("sent_at").defaultNow().notNull(),
});

export const insertMailMessageSchema = createInsertSchema(mailMessages).omit({
  id: true,
  isRead: true,
  isStarred: true,
  isDeletedBySender: true,
  isDeletedByRecipient: true,
  sentAt: true,
});

export type MailMessage = typeof mailMessages.$inferSelect;

export const mailMessagesRelations = relations(mailMessages, ({ one }) => ({
  from: one(users, { fields: [mailMessages.fromUserId], references: [users.id], relationName: "mailSent" }),
  to: one(users, { fields: [mailMessages.toUserId], references: [users.id], relationName: "mailReceived" }),
}));

// Site-wide settings (key/value store for global config like active theme)
export const siteSettings = pgTable("site_settings", {
  key: varchar("key", { length: 100 }).primaryKey(),
  value: text("value").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Session table — managed by connect-pg-simple; defined here so drizzle-kit doesn't drop it
export const session = pgTable("session", {
  sid: varchar("sid").primaryKey(),
  sess: json("sess").notNull(),
  expire: timestamp("expire", { precision: 6 }).notNull(),
});
