import { Router } from "express";
import { db } from "@workspace/db";
import { pollsTable, optionsTable, votesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { SubmitPollBody, CastVoteBody } from "@workspace/api-zod";

const router = Router();

async function buildPollWithResults(pollId: number) {
  const [poll] = await db.select().from(pollsTable).where(eq(pollsTable.id, pollId));
  if (!poll) return null;

  const options = await db.select().from(optionsTable).where(eq(optionsTable.pollId, pollId));
  const totalVotes = options.reduce((sum, o) => sum + o.voteCount, 0);

  return {
    ...poll,
    createdAt: poll.createdAt.toISOString(),
    options: options.map((o) => ({
      id: o.id,
      text: o.text,
      voteCount: o.voteCount,
      percent: totalVotes > 0 ? Math.round((o.voteCount / totalVotes) * 100) : 0,
    })),
    totalVotes,
  };
}

// List approved polls for a world
router.get("/worlds/:worldId/polls", async (req, res) => {
  const { worldId } = req.params;
  const polls = await db
    .select()
    .from(pollsTable)
    .where(and(eq(pollsTable.worldId, worldId), eq(pollsTable.status, "approved")))
    .orderBy(pollsTable.createdAt);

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

// Get single poll with results
router.get("/worlds/:worldId/polls/:pollId", async (req, res) => {
  const pollId = parseInt(req.params.pollId);
  const result = await buildPollWithResults(pollId);
  if (!result) return void res.status(404).json({ error: "Poll not found" });
  res.json(result);
});

// Submit poll for moderation
router.post("/worlds/:worldId/polls/submit", async (req, res) => {
  const { worldId } = req.params;
  const parsed = SubmitPollBody.safeParse(req.body);
  if (!parsed.success) return void res.status(400).json({ error: "Invalid input" });

  const { question, submittedBy, options } = parsed.data;

  const [poll] = await db
    .insert(pollsTable)
    .values({ worldId, question, submittedBy: submittedBy ?? null, status: "pending" })
    .returning();

  await db.insert(optionsTable).values(options.map((text) => ({ pollId: poll.id, text, voteCount: 0 })));

  const optionRows = await db.select().from(optionsTable).where(eq(optionsTable.pollId, poll.id));

  res.status(201).json({
    ...poll,
    createdAt: poll.createdAt.toISOString(),
    options: optionRows.map((o) => ({ id: o.id, text: o.text, voteCount: o.voteCount })),
  });
});

// Cast a vote
router.post("/worlds/:worldId/polls/:pollId/vote", async (req, res) => {
  const pollId = parseInt(req.params.pollId);
  const parsed = CastVoteBody.safeParse(req.body);
  if (!parsed.success) return void res.status(400).json({ error: "Invalid input" });

  const { optionId, voterName } = parsed.data;

  // Increment voteCount
  const [option] = await db.select().from(optionsTable).where(eq(optionsTable.id, optionId));
  if (!option) return void res.status(404).json({ error: "Option not found" });

  await db
    .update(optionsTable)
    .set({ voteCount: option.voteCount + 1 })
    .where(eq(optionsTable.id, optionId));

  await db.insert(votesTable).values({ pollId, optionId, voterName: voterName ?? null });

  const result = await buildPollWithResults(pollId);
  res.json(result);
});

export default router;
