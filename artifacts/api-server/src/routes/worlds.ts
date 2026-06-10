import { Router } from "express";
import { db } from "@workspace/db";
import { worldsTable, pollsTable, votesTable } from "@workspace/db";
import { eq, and, count, sum } from "drizzle-orm";

const router = Router();

router.get("/worlds", async (req, res) => {
  const worlds = await db.select().from(worldsTable).orderBy(worldsTable.id);
  res.json(worlds);
});

router.get("/worlds/:worldId/stats", async (req, res) => {
  const { worldId } = req.params;

  const [pollStats] = await db
    .select({ total: count() })
    .from(pollsTable)
    .where(and(eq(pollsTable.worldId, worldId), eq(pollsTable.status, "approved")));

  const [pendingStats] = await db
    .select({ total: count() })
    .from(pollsTable)
    .where(and(eq(pollsTable.worldId, worldId), eq(pollsTable.status, "pending")));

  const pollIds = await db
    .select({ id: pollsTable.id })
    .from(pollsTable)
    .where(and(eq(pollsTable.worldId, worldId), eq(pollsTable.status, "approved")));

  let totalVotes = 0;
  if (pollIds.length > 0) {
    const [voteStats] = await db
      .select({ total: count() })
      .from(votesTable)
      .where(
        pollIds.length === 1
          ? eq(votesTable.pollId, pollIds[0].id)
          : eq(votesTable.pollId, pollIds[0].id)
      );
    // Simple sum across all polls in this world
    const voteRows = await db
      .select({ cnt: count() })
      .from(votesTable)
      .innerJoin(pollsTable, eq(votesTable.pollId, pollsTable.id))
      .where(and(eq(pollsTable.worldId, worldId), eq(pollsTable.status, "approved")));
    totalVotes = Number(voteRows[0]?.cnt ?? 0);
  }

  res.json({
    worldId,
    totalPolls: Number(pollStats?.total ?? 0),
    totalVotes,
    pendingPolls: Number(pendingStats?.total ?? 0),
  });
});

export default router;
