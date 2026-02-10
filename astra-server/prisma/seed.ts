import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Returns midnight UTC of (today + daysOffset)
function utcDate(daysOffset: number): Date {
  const now = new Date();
  const base = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return new Date(base + daysOffset * 86400000);
}

// Returns a specific UTC time on (today + daysOffset)
function utcTime(daysOffset: number, hour: number, minute = 0): Date {
  return new Date(utcDate(daysOffset).getTime() + hour * 3600000 + minute * 60000);
}

async function seed() {
  const now = new Date();
  // 0=Mon, 6=Sun — how many days back to reach Monday
  const todayWeekday = (now.getUTCDay() + 6) % 7;
  const monOffset = -todayWeekday;

  console.log("🌱 Seeding database...");
  console.log(`   Today: ${utcDate(0).toISOString().slice(0, 10)} (weekday index ${todayWeekday})`);

  // ── Clear existing data ──────────────────────────────────────────────────
  await prisma.activityLog.deleteMany();
  await prisma.timeEntry.deleteMany();
  await prisma.note.deleteMany();
  await prisma.task.deleteMany();
  await prisma.calendarEvent.deleteMany();
  await prisma.project.deleteMany();
  await prisma.tag.deleteMany();
  console.log("✓ Cleared existing data");

  // ── Tags ─────────────────────────────────────────────────────────────────
  const [tagFrontend, tagBackend, tagBug, tagFeature, tagUrgent, tagDocs] =
    await Promise.all([
      prisma.tag.create({ data: { name: "frontend", color: "#3B82F6" } }),
      prisma.tag.create({ data: { name: "backend", color: "#10B981" } }),
      prisma.tag.create({ data: { name: "bug", color: "#EF4444" } }),
      prisma.tag.create({ data: { name: "feature", color: "#F59E0B" } }),
      prisma.tag.create({ data: { name: "urgent", color: "#8B5CF6" } }),
      prisma.tag.create({ data: { name: "docs", color: "#6B7280" } }),
    ]);
  console.log("✓ Created 6 tags");

  // ── Projects ─────────────────────────────────────────────────────────────
  const [proj1, proj2, proj3, proj4] = await Promise.all([
    prisma.project.create({
      data: {
        title: "Astra Dashboard",
        description:
          "Personal productivity dashboard with real-time data and MCP integration",
        status: "ACTIVE",
        priority: "HIGH",
        startDate: utcDate(-30),
        dueDate: utcDate(14),
        tags: { connect: [{ id: tagFrontend.id }, { id: tagFeature.id }] },
      },
    }),
    prisma.project.create({
      data: {
        title: "Mobile App",
        description:
          "Cross-platform mobile application for iOS and Android",
        status: "ACTIVE",
        priority: "CRITICAL",
        startDate: utcDate(-14),
        dueDate: utcDate(30),
        tags: { connect: [{ id: tagFrontend.id }] },
      },
    }),
    prisma.project.create({
      data: {
        title: "API Redesign",
        description:
          "Refactor the REST API to support versioning and improved performance",
        status: "ACTIVE",
        priority: "MEDIUM",
        startDate: utcDate(-7),
        dueDate: utcDate(21),
        tags: { connect: [{ id: tagBackend.id }, { id: tagFeature.id }] },
      },
    }),
    prisma.project.create({
      data: {
        title: "Documentation",
        description:
          "Technical docs for all public APIs and internal systems",
        status: "PAUSED",
        priority: "LOW",
        tags: { connect: [{ id: tagDocs.id }] },
      },
    }),
  ]);
  console.log("✓ Created 4 projects");

  // ── Tasks ────────────────────────────────────────────────────────────────
  const tasks = await Promise.all([
    // 0 — due today, IN_PROGRESS
    prisma.task.create({
      data: {
        title: "Implement sidebar navigation",
        description:
          "Add Next.js Link + usePathname for client-side routing and active state",
        status: "IN_PROGRESS",
        priority: "HIGH",
        dueDate: utcDate(0),
        estimatedMinutes: 120,
        projectId: proj1.id,
        sortOrder: 1,
        tags: { connect: [{ id: tagFrontend.id }, { id: tagFeature.id }] },
      },
    }),
    // 1 — due today
    prisma.task.create({
      data: {
        title: "Fix activity chart real data",
        description:
          "Wire up weekly_activity from dashboard API to bar chart component",
        status: "TODO",
        priority: "MEDIUM",
        dueDate: utcDate(0),
        estimatedMinutes: 60,
        projectId: proj1.id,
        sortOrder: 2,
        tags: { connect: [{ id: tagFrontend.id }, { id: tagBug.id }] },
      },
    }),
    // 2 — due today
    prisma.task.create({
      data: {
        title: "Design mobile home screen",
        description: "Create Figma wireframes for the main home screen layout",
        status: "TODO",
        priority: "HIGH",
        dueDate: utcDate(0),
        estimatedMinutes: 180,
        projectId: proj2.id,
        sortOrder: 1,
        tags: { connect: [{ id: tagFrontend.id }] },
      },
    }),
    // 3 — due +2 days
    prisma.task.create({
      data: {
        title: "Implement auth flow",
        description:
          "OAuth2 with Google and GitHub, JWT session management",
        status: "IN_PROGRESS",
        priority: "CRITICAL",
        dueDate: utcDate(2),
        estimatedMinutes: 240,
        projectId: proj2.id,
        sortOrder: 2,
        tags: { connect: [{ id: tagBackend.id }, { id: tagUrgent.id }] },
      },
    }),
    // 4 — due +2 days
    prisma.task.create({
      data: {
        title: "API endpoints documentation",
        description: "Document all REST endpoints with request/response examples",
        status: "TODO",
        priority: "MEDIUM",
        dueDate: utcDate(2),
        estimatedMinutes: 90,
        projectId: proj3.id,
        sortOrder: 1,
        tags: { connect: [{ id: tagDocs.id }] },
      },
    }),
    // 5 — due +3 days
    prisma.task.create({
      data: {
        title: "Database migration script",
        description: "Write and test migration script for the new schema",
        status: "IN_REVIEW",
        priority: "HIGH",
        dueDate: utcDate(3),
        estimatedMinutes: 120,
        projectId: proj3.id,
        sortOrder: 2,
        tags: { connect: [{ id: tagBackend.id }] },
      },
    }),
    // 6 — due +4 days
    prisma.task.create({
      data: {
        title: "Write API unit tests",
        description: "Achieve 80% code coverage for the core services",
        status: "TODO",
        priority: "MEDIUM",
        dueDate: utcDate(4),
        estimatedMinutes: 180,
        projectId: proj3.id,
        sortOrder: 3,
        tags: { connect: [{ id: tagBackend.id }] },
      },
    }),
    // 7 — due +4 days
    prisma.task.create({
      data: {
        title: "Update README",
        description:
          "Add setup instructions, environment variables, and deployment guide",
        status: "TODO",
        priority: "LOW",
        dueDate: utcDate(4),
        estimatedMinutes: 45,
        projectId: proj4.id,
        sortOrder: 1,
        tags: { connect: [{ id: tagDocs.id }] },
      },
    }),
    // 8 — OVERDUE, BLOCKED
    prisma.task.create({
      data: {
        title: "Fix login session bug",
        description:
          "Users get logged out after ~30 min, even with remember me checked",
        status: "BLOCKED",
        priority: "CRITICAL",
        dueDate: utcDate(-5),
        estimatedMinutes: 90,
        projectId: proj1.id,
        sortOrder: 3,
        tags: { connect: [{ id: tagBug.id }, { id: tagUrgent.id }] },
      },
    }),
    // 9 — OVERDUE
    prisma.task.create({
      data: {
        title: "Performance audit",
        description: "Profile the API under load and identify bottlenecks",
        status: "TODO",
        priority: "HIGH",
        dueDate: utcDate(-3),
        estimatedMinutes: 120,
        projectId: proj2.id,
        sortOrder: 3,
        tags: { connect: [{ id: tagBackend.id }] },
      },
    }),
    // 10 — OVERDUE
    prisma.task.create({
      data: {
        title: "Update npm dependencies",
        description: "Audit and update all packages, resolve breaking changes",
        status: "TODO",
        priority: "LOW",
        dueDate: utcDate(-2),
        projectId: proj3.id,
        sortOrder: 4,
      },
    }),
    // 11 — DONE
    prisma.task.create({
      data: {
        title: "Initial project setup",
        description: "Set up monorepo with TypeScript, ESLint, and Prisma",
        status: "DONE",
        priority: "LOW",
        dueDate: utcDate(-20),
        completedAt: utcDate(-19),
        projectId: proj1.id,
        sortOrder: 0,
        tags: { connect: [{ id: tagFrontend.id }, { id: tagBackend.id }] },
      },
    }),
    // 12 — DONE
    prisma.task.create({
      data: {
        title: "Set up dark mode theme",
        description: "Configure Tailwind dark theme with HSL color tokens",
        status: "DONE",
        priority: "MEDIUM",
        dueDate: utcDate(-10),
        completedAt: utcDate(-9),
        projectId: proj1.id,
        sortOrder: 0,
        tags: { connect: [{ id: tagFrontend.id }] },
      },
    }),
    // 13 — no due date, standalone
    prisma.task.create({
      data: {
        title: "Setup CI/CD pipeline",
        description: "GitHub Actions for automated testing and Docker deployment",
        status: "TODO",
        priority: "MEDIUM",
        estimatedMinutes: 180,
        projectId: null,
        sortOrder: 1,
        tags: { connect: [{ id: tagBackend.id }] },
      },
    }),
    // 14 — no due date
    prisma.task.create({
      data: {
        title: "Review pull requests",
        description: "Weekly review of open PRs across all repositories",
        status: "TODO",
        priority: "HIGH",
        projectId: proj2.id,
        sortOrder: 4,
      },
    }),
  ]);
  console.log("✓ Created 15 tasks");

  // ── Time Entries ─────────────────────────────────────────────────────────
  // Monday entries (durationMinutes contribute to time_by_project)
  const timeEntryData = [
    {
      description: "Dark mode CSS tokens refactor",
      startTime: utcTime(monOffset, 9),
      endTime: utcTime(monOffset, 10, 30),
      durationMinutes: 90,
      taskId: tasks[12].id, // proj1
    },
    {
      description: "Mobile wireframe exploration",
      startTime: utcTime(monOffset, 14),
      endTime: utcTime(monOffset, 15),
      durationMinutes: 60,
      taskId: tasks[2].id, // proj2
    },
    {
      description: "API documentation sprint",
      startTime: utcTime(0, 9),
      endTime: utcTime(0, 11),
      durationMinutes: 120,
      taskId: tasks[4].id, // proj3
    },
    // Running timer — started 2 hours ago, no endTime
    {
      description: "Implementing sidebar navigation",
      startTime: new Date(Date.now() - 2 * 3600000),
      endTime: null,
      durationMinutes: null,
      taskId: tasks[0].id, // proj1
    },
  ];

  // Add an extra entry if today is not Monday (show activity on multiple days)
  if (monOffset < 0) {
    timeEntryData.push({
      description: "Database schema review",
      startTime: utcTime(monOffset, 16),
      endTime: utcTime(monOffset, 16, 45),
      durationMinutes: 45,
      taskId: tasks[5].id, // proj3
    });
  }

  for (const entry of timeEntryData) {
    await prisma.timeEntry.create({ data: entry });
  }
  console.log(`✓ Created ${timeEntryData.length} time entries (1 running)`);

  // ── Calendar Events ───────────────────────────────────────────────────────
  await Promise.all([
    prisma.calendarEvent.create({
      data: {
        title: "Daily Standup",
        description: "15-min daily sync with the team",
        startTime: utcTime(0, 9),
        endTime: utcTime(0, 9, 15),
        projectId: proj1.id,
      },
    }),
    prisma.calendarEvent.create({
      data: {
        title: "Design Review",
        description: "Review mobile app wireframes and provide feedback",
        startTime: utcTime(0, 14),
        endTime: utcTime(0, 15),
        projectId: proj2.id,
      },
    }),
    prisma.calendarEvent.create({
      data: {
        title: "Sprint Planning",
        description: "Plan next sprint tasks and story point estimates",
        startTime: utcTime(1, 10),
        endTime: utcTime(1, 12),
      },
    }),
    prisma.calendarEvent.create({
      data: {
        title: "Client Demo",
        description: "Live demo of the API redesign progress to stakeholders",
        location: "Conference Room B",
        startTime: utcTime(2, 15),
        endTime: utcTime(2, 16),
        projectId: proj3.id,
      },
    }),
    prisma.calendarEvent.create({
      data: {
        title: "Architecture Review",
        description: "Review database migration strategy with the infrastructure team",
        startTime: utcTime(3, 11),
        endTime: utcTime(3, 12),
        projectId: proj3.id,
      },
    }),
    prisma.calendarEvent.create({
      data: {
        title: "Weekly Retrospective",
        description: "What went well, what can improve",
        startTime: utcTime(4, 16),
        endTime: utcTime(4, 17),
      },
    }),
    prisma.calendarEvent.create({
      data: {
        title: "Quarterly Planning",
        description: "Q2 goals, OKRs, and roadmap review",
        startTime: utcTime(7, 10),
        endTime: utcTime(7, 13),
      },
    }),
  ]);
  console.log("✓ Created 7 calendar events");

  // ── Notes ─────────────────────────────────────────────────────────────────
  await Promise.all([
    prisma.note.create({
      data: {
        content:
          "Dashboard improvements backlog:\n- Fix activity chart to use real weekly data\n- Wire up time_by_project to donut chart\n- Implement sidebar navigation with Next.js Link\n- Add seed data for demos",
        projectId: proj1.id,
      },
    }),
    prisma.note.create({
      data: {
        content:
          "Login bug investigation:\nUsers report logout after ~30 min despite 'remember me'. Likely a race condition in the JWT refresh flow. Need to add logging around token refresh middleware.",
        taskId: tasks[8].id,
      },
    }),
    prisma.note.create({
      data: {
        content:
          "Mobile wireframes approved ✓\nKey decisions:\n- Bottom tab navigation (5 tabs)\n- Dark mode only\n- Gesture-based interactions\n- Offline-first architecture with local SQLite",
        projectId: proj2.id,
      },
    }),
    prisma.note.create({
      data: {
        content:
          "Weekly goals:\n1. ✅ Fix dashboard charts\n2. ✅ Add seed data\n3. Implement sidebar navigation\n4. Deploy to production",
      },
    }),
  ]);
  console.log("✓ Created 4 notes");

  // ── Activity Logs (for weekly_activity chart) ─────────────────────────────
  // Create logs for each day that has already occurred this week
  const logs: Array<{
    entityType: string;
    entityId: string;
    action: string;
    details: string | null;
    timestamp: Date;
  }> = [];

  // Monday (always add if today >= Monday, which is always true)
  logs.push(
    {
      entityType: "TASK",
      entityId: tasks[12].id,
      action: "updated",
      details: JSON.stringify({ status: "DONE" }),
      timestamp: utcTime(monOffset, 8, 30),
    },
    {
      entityType: "TIME_ENTRY",
      entityId: tasks[12].id,
      action: "created",
      details: null,
      timestamp: utcTime(monOffset, 10, 15),
    },
    {
      entityType: "PROJECT",
      entityId: proj1.id,
      action: "updated",
      details: JSON.stringify({ field: "priority" }),
      timestamp: utcTime(monOffset, 14, 0),
    }
  );

  // Tuesday and beyond
  if (todayWeekday >= 1) {
    logs.push(
      {
        entityType: "TASK",
        entityId: tasks[0].id,
        action: "updated",
        details: JSON.stringify({ status: "IN_PROGRESS" }),
        timestamp: utcTime(monOffset + 1, 9, 5),
      },
      {
        entityType: "TIME_ENTRY",
        entityId: tasks[4].id,
        action: "created",
        details: null,
        timestamp: utcTime(monOffset + 1, 11, 30),
      },
      {
        entityType: "TASK",
        entityId: tasks[1].id,
        action: "created",
        details: null,
        timestamp: utcTime(monOffset + 1, 14, 45),
      },
      {
        entityType: "NOTE",
        entityId: proj1.id,
        action: "created",
        details: null,
        timestamp: utcTime(monOffset + 1, 16, 0),
      }
    );
  }

  // Wednesday and beyond
  if (todayWeekday >= 2) {
    logs.push(
      {
        entityType: "TASK",
        entityId: tasks[5].id,
        action: "updated",
        details: JSON.stringify({ status: "IN_REVIEW" }),
        timestamp: utcTime(monOffset + 2, 10, 0),
      },
      {
        entityType: "CALENDAR_EVENT",
        entityId: proj3.id,
        action: "created",
        details: null,
        timestamp: utcTime(monOffset + 2, 15, 30),
      }
    );
  }

  if (logs.length > 0) {
    await prisma.activityLog.createMany({ data: logs });
  }
  console.log(`✓ Created ${logs.length} activity logs`);

  console.log("\n✅ Seed complete!");
  console.log("   4 projects · 6 tags · 15 tasks");
  console.log("   Time entries (1 running) · 7 events · 4 notes · activity logs");
}

seed()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
