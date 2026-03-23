import {
  pgTable,
  uuid,
  varchar,
  text,
  integer,
  timestamp,
  boolean,
  pgEnum,
  numeric,
  jsonb,
  index,
  primaryKey
} from "drizzle-orm/pg-core";

import { relations } from "drizzle-orm";

/* ============================================================
   ENUMS (CONTROLLED STATE MACHINES)
============================================================ */

export const campaignCategoryEnum = pgEnum("campaign_category", [
  "environment",
  "youth",
  "seniors",
  "charity",
  "other",
]);

export const campaignStatusEnum = pgEnum("campaign_status", [
  "draft",
  "active",
  "completed",
  "cancelled",
]);

export const eventTypeEnum = pgEnum("event_type", [
  "meetup",
  "charity",
  "social",
  "workshop",
]);

export const memberTierEnum = pgEnum("member_tier", [
  "diamond",
  "gold",
  "silver",
  "bronze",
  "member",
]);

export const activityTypeEnum = pgEnum("activity_type", [
  "donation",
  "event_created",
  "event_rsvp",
  "task_completed",
  "member_joined",
]);

export const reactionTypeEnum = pgEnum("reaction_type", [
  "like",
]);

/* ============================================================
   CORE TABLES
============================================================ */

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 120 }).notNull(),
  email: varchar("email", { length: 255 }),
  role: varchar("role", { length: 120 }).default("member"),

  avatarColor: varchar("avatar_color", { length: 20 }),
  initials: varchar("initials", { length: 4 }),

  tier: memberTierEnum("tier").default("member"),

  totalDonated: numeric("total_donated", { precision: 12, scale: 2 }).default("0"),
  totalTasks: integer("total_tasks").default(0),
  totalEvents: integer("total_events").default(0),

  createdAt: timestamp("created_at").defaultNow(),
});

export const campaigns = pgTable("campaigns", {
  id: uuid("id").primaryKey().defaultRandom(),

  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  fullDescription: text("full_description"),

  category: campaignCategoryEnum("category"),
  status: campaignStatusEnum("status").default("active"),

  goalAmount: numeric("goal_amount", { precision: 12, scale: 2 }).notNull(),
  raisedAmount: numeric("raised_amount", { precision: 12, scale: 2 }).default("0"),

  donorCount: integer("donor_count").default(0),

  emoji: varchar("emoji", { length: 10 }),
  bgGradient: text("bg_gradient"),

  daysLeft: integer("days_left"),

  createdBy: uuid("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
});

export const donations = pgTable("donations", {
  id: uuid("id").primaryKey().defaultRandom(),

  userId: uuid("user_id").references(() => users.id),
  campaignId: uuid("campaign_id").references(() => campaigns.id),

  amount: numeric("amount", { precision: 12, scale: 2 }).notNull(),
  message: text("message"),

  isAnonymous: boolean("is_anonymous").default(false),

  createdAt: timestamp("created_at").defaultNow(),
},
(table) => ({
  campaignIdx: index("donation_campaign_idx").on(table.campaignId),
}));

export const events = pgTable("events", {
  id: uuid("id").primaryKey().defaultRandom(),

  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),

  type: eventTypeEnum("type"),
  location: varchar("location", { length: 255 }),

  startTime: timestamp("start_time"),
  endTime: timestamp("end_time"),

  attendeesCount: integer("attendees_count").default(0),

  createdBy: uuid("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
});

export const eventRsvps = pgTable("event_rsvps", {
  userId: uuid("user_id").references(() => users.id),
  eventId: uuid("event_id").references(() => events.id),
  createdAt: timestamp("created_at").defaultNow(),
}, (t) => ({
  pk: primaryKey({ columns: [t.userId, t.eventId] }),
}));

export const newsPosts = pgTable("news_posts", {
  id: uuid("id").primaryKey().defaultRandom(),

  authorId: uuid("author_id").references(() => users.id),

  content: text("content"),
  emoji: varchar("emoji", { length: 10 }),
  emojiBg: text("emoji_bg"),

  createdAt: timestamp("created_at").defaultNow(),
});

export const reactions = pgTable("reactions", {
  userId: uuid("user_id").references(() => users.id),
  postId: uuid("post_id").references(() => newsPosts.id),
  type: reactionTypeEnum("type").default("like"),
}, (t) => ({
  pk: primaryKey({ columns: [t.userId, t.postId] }),
}));

export const comments = pgTable("comments", {
  id: uuid("id").primaryKey().defaultRandom(),
  postId: uuid("post_id").references(() => newsPosts.id),
  userId: uuid("user_id").references(() => users.id),

  content: text("content"),
  createdAt: timestamp("created_at").defaultNow(),
});

/* ============================================================
   GAMIFICATION LAYER
============================================================ */

export const badges = pgTable("badges", {
  id: uuid("id").primaryKey().defaultRandom(),
  label: varchar("label", { length: 120 }),
  icon: varchar("icon", { length: 10 }),
});

export const userBadges = pgTable("user_badges", {
  userId: uuid("user_id").references(() => users.id),
  badgeId: uuid("badge_id").references(() => badges.id),
}, (t) => ({
  pk: primaryKey({ columns: [t.userId, t.badgeId] }),
}));

export const tasks = pgTable("tasks", {
  id: uuid("id").primaryKey().defaultRandom(),

  title: varchar("title", { length: 255 }),
  description: text("description"),

  points: integer("points").default(10),

  createdAt: timestamp("created_at").defaultNow(),
});

export const taskCompletions = pgTable("task_completions", {
  userId: uuid("user_id").references(() => users.id),
  taskId: uuid("task_id").references(() => tasks.id),
  createdAt: timestamp("created_at").defaultNow(),
}, (t) => ({
  pk: primaryKey({ columns: [t.userId, t.taskId] }),
}));

/* ============================================================
   ACTIVITY FEED (SYSTEM LOG)
============================================================ */

export const activities = pgTable("activities", {
  id: uuid("id").primaryKey().defaultRandom(),

  type: activityTypeEnum("type"),

  actorId: uuid("actor_id").references(() => users.id),

  entityId: uuid("entity_id"), // campaign/event/etc
  metadata: jsonb("metadata"),

  createdAt: timestamp("created_at").defaultNow(),
});

/* ============================================================
   RELATIONS
============================================================ */

export const usersRelations = relations(users, ({ many }) => ({
  donations: many(donations),
  rsvps: many(eventRsvps),
  posts: many(newsPosts),
}));

export const campaignsRelations = relations(campaigns, ({ many, one }) => ({
  donations: many(donations),
  creator: one(users, {
    fields: [campaigns.createdBy],
    references: [users.id],
  }),
}));

export const eventsRelations = relations(events, ({ many }) => ({
  rsvps: many(eventRsvps),
}));

export const newsRelations = relations(newsPosts, ({ many, one }) => ({
  author: one(users, {
    fields: [newsPosts.authorId],
    references: [users.id],
  }),
  reactions: many(reactions),
  comments: many(comments),
}));

/* ============================================================
   TYPES (INFERRED)
============================================================ */

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

export type Campaign = typeof campaigns.$inferSelect;
export type Donation = typeof donations.$inferSelect;

export type Event = typeof events.$inferSelect;
export type RSVP = typeof eventRsvps.$inferSelect;

export type NewsPost = typeof newsPosts.$inferSelect;
export type Reaction = typeof reactions.$inferSelect;

export type Activity = typeof activities.$inferSelect;