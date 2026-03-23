

import { db } from ".";
import {
  users,
  campaigns,
  donations,
  events,
  eventRsvps,
  newsPosts,
  reactions,
  comments,
  badges,
  userBadges,
  tasks,
  taskCompletions,
  activities,
} from "./schema";

 async function seed() {
  console.log("🌱 Seeding Addis Ababa dataset...");

  /* ============================================================
     USERS (LOCALIZED)
  ============================================================ */

  const [abel, selam, dawit, hana, yonas] = await db.insert(users).values([
    {
      name: "Abel Tesfaye",
      role: "Community Organizer",
      initials: "AT",
      avatarColor: "#2D6A4F",
      tier: "diamond",
      totalDonated: "18500",
      totalTasks: 42,
      totalEvents: 18,
    },
    {
      name: "Selam Kebede",
      role: "Idir Coordinator",
      initials: "SK",
      avatarColor: "#264653",
      tier: "gold",
      totalDonated: "12000",
      totalTasks: 30,
      totalEvents: 14,
    },
    {
      name: "Dawit Bekele",
      role: "Youth Leader",
      initials: "DB",
      avatarColor: "#E07A3A",
      tier: "gold",
      totalDonated: "9500",
      totalTasks: 55,
      totalEvents: 20,
    },
    {
      name: "Hana Girma",
      role: "Treasurer",
      initials: "HG",
      avatarColor: "#7B2D8E",
      tier: "diamond",
      totalDonated: "21000",
      totalTasks: 15,
      totalEvents: 10,
    },
    {
      name: "Yonas Alem",
      role: "Member",
      initials: "YA",
      avatarColor: "#D4A017",
      tier: "silver",
      totalDonated: "4500",
      totalTasks: 20,
      totalEvents: 8,
    },
  ]).returning();

  /* ============================================================
     BADGES
  ============================================================ */

  const badgeRows = await db.insert(badges).values([
    { label: "Top Contributor", icon: "🏆" },
    { label: "Community Voice", icon: "📣" },
    { label: "Volunteer Leader", icon: "🛠️" },
    { label: "Event Champion", icon: "🎪" },
    { label: "Idir Supporter", icon: "🤝" },
  ]).returning();

  await db.insert(userBadges).values([
    { userId: abel.id, badgeId: badgeRows[0].id },
    { userId: selam.id, badgeId: badgeRows[4].id },
    { userId: dawit.id, badgeId: badgeRows[2].id },
  ]);

  /* ============================================================
     CAMPAIGNS (REALISTIC LOCAL NEEDS)
  ============================================================ */

  const [idirFund, youthField, roadFix] = await db.insert(campaigns).values([
    {
      title: "Bole Idir Emergency Fund",
      description: "Support families during emergencies and funerals",
      fullDescription: "Community-based idir fund for emergency response and funeral support.",
      category: "charity",
      goalAmount: "150000",
      raisedAmount: "98000",
      donorCount: 76,
      emoji: "🤝",
      bgGradient: "green",
      daysLeft: 20,
      createdBy: selam.id,
    },
    {
      title: "Kazanchis Youth Football Field",
      description: "Build safe football space for youth",
      fullDescription: "Grassroots football field to keep youth engaged and active.",
      category: "youth",
      goalAmount: "200000",
      raisedAmount: "72000",
      donorCount: 54,
      emoji: "⚽",
      bgGradient: "orange",
      daysLeft: 35,
      createdBy: dawit.id,
    },
    {
      title: "Piassa Road Repair Initiative",
      description: "Fix damaged inner roads",
      fullDescription: "Community-led funding to repair critical neighborhood roads.",
      category: "environment",
      goalAmount: "300000",
      raisedAmount: "210000",
      donorCount: 102,
      emoji: "🛣️",
      bgGradient: "blue",
      daysLeft: 10,
      createdBy: abel.id,
    },
  ]).returning();

  /* ============================================================
     DONATIONS (REALISTIC AMOUNTS)
  ============================================================ */

  await db.insert(donations).values([
    { userId: abel.id, campaignId: idirFund.id, amount: "5000" },
    { userId: hana.id, campaignId: idirFund.id, amount: "7000" },
    { userId: selam.id, campaignId: roadFix.id, amount: "3000" },
    { userId: yonas.id, campaignId: youthField.id, amount: "1000" },
  ]);

  /* ============================================================
     EVENTS (LOCAL PATTERNS)
  ============================================================ */

  const [meeting, cleanup] = await db.insert(events).values([
    {
      title: "Monthly Idir Meeting",
      description: "Community contributions and planning",
      type: "meetup",
      location: "Bole Community Hall",
      attendeesCount: 60,
      createdBy: selam.id,
    },
    {
      title: "Neighborhood Clean-Up",
      description: "Volunteer street cleaning",
      type: "social",
      location: "Piassa Area",
      attendeesCount: 80,
      createdBy: abel.id,
    },
  ]).returning();

  await db.insert(eventRsvps).values([
    { userId: abel.id, eventId: meeting.id },
    { userId: dawit.id, eventId: cleanup.id },
  ]);

  /* ============================================================
     TASKS
  ============================================================ */

  const [task1, task2] = await db.insert(tasks).values([
    { title: "Organize chairs for meeting", points: 10 },
    { title: "Coordinate donations collection", points: 25 },
  ]).returning();

  await db.insert(taskCompletions).values([
    { userId: dawit.id, taskId: task1.id },
    { userId: selam.id, taskId: task2.id },
  ]);

  /* ============================================================
     NEWS
  ============================================================ */

  const [post1] = await db.insert(newsPosts).values([
    {
      authorId: abel.id,
      content: "We reached 200,000 ETB for Piassa road repair. Let’s finish strong!",
      emoji: "🎉",
      emojiBg: "green",
    },
  ]).returning();

  await db.insert(reactions).values([
    { userId: selam.id, postId: post1.id },
    { userId: dawit.id, postId: post1.id },
  ]);

  await db.insert(comments).values([
    {
      postId: post1.id,
      userId: hana.id,
      content: "Great progress, community is strong!",
    },
  ]);

  /* ============================================================
     ACTIVITY
  ============================================================ */

  await db.insert(activities).values([
    {
      type: "donation",
      actorId: hana.id,
      entityId: idirFund.id,
      metadata: { amount: 7000, currency: "ETB" },
    },
    {
      type: "event_created",
      actorId: selam.id,
      entityId: meeting.id,
      metadata: {},
    },
  ]);

  console.log("✅ Addis Ababa seed complete.");
}

if (require.main === module) {
  seed();
}

export default seed;