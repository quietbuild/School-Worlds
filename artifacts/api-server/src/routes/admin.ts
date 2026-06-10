import { Router } from "express";
import { db } from "@workspace/db";
import {
  pollsTable,
  optionsTable,
  votesTable,
  adminsTable,
  settingsTable,
  ownershipLogsTable,
} from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  AdminLoginBody,
  UpdateSettingsBody,
  TransferOwnershipBody,
  ChangePasswordInputBody,
} from "@workspace/api-zod";
import crypto from "crypto";

const router = Router();

function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password).digest("hex");
}

// Admin login
router.post("/admin/login", async (req, res) => {
  const parsed = AdminLoginBody.safeParse(req.body);
  if (!parsed.success) return void res.status(400).json({ error: "Invalid input" });

  const { password } = parsed.data;
  const hash = hashPassword(password);

  const [admin] = await db.select().from(adminsTable).where(eq(adminsTable.passwordHash, hash));
  if (!admin) return void res.status(401).json({ error: "Invalid password" });

  const token = Buffer.from(`${admin.id}:${admin.role}:${Date.now()}`).toString("base64");

  res.json({ token, role: admin.role, name: admin.name });
});

// List pending polls
router.get("/admin/pending", async (_req, res) => {
  const polls = await db.select().from(pollsTable).where(eq(pollsTable.status, "pending")).orderBy(pollsTable.createdAt);

  const pollsWithOptions = await Promise.all(
    polls.map(async (poll) => {
      const options = await db.select().from(optionsTable).where(eq(optionsTable.pollId, poll.id));
      return {
        ...poll,
        createdAt: poll.createdAt.toISOString(),
        options: options.map((o) => ({ id: o.id, text: o.text, voteCount: o.voteCount })),
      };
    })
  );

  res.json(pollsWithOptions);
});

// Approve poll
router.post("/admin/polls/:pollId/approve", async (req, res) => {
  const pollId = parseInt(req.params.pollId);
  const [poll] = await db
    .update(pollsTable)
    .set({ status: "approved" })
    .where(eq(pollsTable.id, pollId))
    .returning();

  if (!poll) return void res.status(404).json({ error: "Poll not found" });

  const options = await db.select().from(optionsTable).where(eq(optionsTable.pollId, pollId));
  res.json({
    ...poll,
    createdAt: poll.createdAt.toISOString(),
    options: options.map((o) => ({ id: o.id, text: o.text, voteCount: o.voteCount })),
  });
});

// Reject poll
router.post("/admin/polls/:pollId/reject", async (req, res) => {
  const pollId = parseInt(req.params.pollId);
  await db.delete(optionsTable).where(eq(optionsTable.pollId, pollId));
  await db.delete(votesTable).where(eq(votesTable.pollId, pollId));
  await db.delete(pollsTable).where(eq(pollsTable.id, pollId));
  res.json({ success: true });
});

// Reset votes
router.post("/admin/polls/:pollId/reset-votes", async (req, res) => {
  const pollId = parseInt(req.params.pollId);
  await db.delete(votesTable).where(eq(votesTable.pollId, pollId));
  await db.update(optionsTable).set({ voteCount: 0 }).where(eq(optionsTable.pollId, pollId));
  res.json({ success: true });
});

// Get settings
router.get("/admin/settings", async (_req, res) => {
  let [settings] = await db.select().from(settingsTable).where(eq(settingsTable.id, 1));
  if (!settings) {
    [settings] = await db.insert(settingsTable).values({ id: 1, showCopyright: true, ownerName: "Vrishab Varun" }).returning();
  }
  res.json(settings);
});

// Update settings
router.patch("/admin/settings", async (req, res) => {
  const parsed = UpdateSettingsBody.safeParse(req.body);
  if (!parsed.success) return void res.status(400).json({ error: "Invalid input" });

  let [settings] = await db.select().from(settingsTable).where(eq(settingsTable.id, 1));
  if (!settings) {
    await db.insert(settingsTable).values({ id: 1, showCopyright: true, ownerName: "Vrishab Varun" });
  }

  const [updated] = await db
    .update(settingsTable)
    .set(parsed.data)
    .where(eq(settingsTable.id, 1))
    .returning();

  res.json(updated);
});

// Transfer ownership
router.post("/admin/ownership/transfer", async (req, res) => {
  const parsed = TransferOwnershipBody.safeParse(req.body);
  if (!parsed.success) return void res.status(400).json({ error: "Invalid input" });

  const { currentPassword, newOwnerName, newOwnerPassword, signature } = parsed.data;
  const currentHash = hashPassword(currentPassword);

  // Verify current owner
  const [currentOwner] = await db
    .select()
    .from(adminsTable)
    .where(eq(adminsTable.role, "owner"));

  if (!currentOwner || currentOwner.passwordHash !== currentHash) {
    return void res.status(401).json({ error: "Invalid current owner password" });
  }

  const newHash = hashPassword(newOwnerPassword);

  // Update owner record
  await db
    .update(adminsTable)
    .set({ name: newOwnerName, passwordHash: newHash })
    .where(eq(adminsTable.id, currentOwner.id));

  // Update settings
  await db.update(settingsTable).set({ ownerName: newOwnerName }).where(eq(settingsTable.id, 1));

  const [log] = await db
    .insert(ownershipLogsTable)
    .values({
      oldOwnerName: currentOwner.name,
      newOwnerName,
      signature,
    })
    .returning();

  res.json({
    ...log,
    transferredAt: log.transferredAt.toISOString(),
  });
});

// Change password
router.post("/admin/change-password", async (req, res) => {
  const parsed = ChangePasswordInputBody.safeParse(req.body);
  if (!parsed.success) return void res.status(400).json({ error: "Invalid input" });

  const { currentPassword, newPassword, confirmPassword } = parsed.data;

  if (newPassword !== confirmPassword) {
    return void res.status(400).json({ error: "Passwords do not match" });
  }
  if (newPassword.length < 8) {
    return void res.status(400).json({ error: "New password must be at least 8 characters" });
  }

  const currentHash = hashPassword(currentPassword);
  const [admin] = await db.select().from(adminsTable).where(eq(adminsTable.passwordHash, currentHash));

  if (!admin) return void res.status(401).json({ error: "Current password is wrong" });

  const newHash = hashPassword(newPassword);
  await db.update(adminsTable).set({ passwordHash: newHash }).where(eq(adminsTable.id, admin.id));

  res.json({ success: true });
});

// List ownership logs
router.get("/admin/ownership/logs", async (_req, res) => {
  const logs = await db.select().from(ownershipLogsTable).orderBy(ownershipLogsTable.transferredAt);
  res.json(logs.map((l) => ({ ...l, transferredAt: l.transferredAt.toISOString() })));
});

export default router;
