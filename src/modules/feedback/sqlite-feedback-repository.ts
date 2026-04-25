import type Database from "better-sqlite3";
import { randomUUID } from "node:crypto";

import { FeedbackError } from "./feedback-errors.js";
import type {
  CreateTargetInput,
  FeedbackRepository,
  FeedbackSubmissionInput,
  FeedbackTargetSummary,
  FrontendExploreTarget,
  PaginatedFeedbackEntries,
  AdminDashboardData,
  UserDashboardData,
} from "./feedback-types.js";

const mapTarget = (row: {
  slug: string;
  title: string;
  description: string | null;
  category: string | null;
  team: string | null;
  max_rating: number;
  long_description: string | null;
  highlights_json: string;
  is_active: number;
  rating_count: number;
  average_rating: number;
  created_at: string;
  updated_at: string;
}): FeedbackTargetSummary => ({
  slug: row.slug,
  title: row.title,
  description: row.description,
  category: row.category,
  team: row.team,
  maxRating: row.max_rating,
  longDescription: row.long_description,
  highlights: JSON.parse(row.highlights_json) as string[],
  isActive: Boolean(row.is_active),
  ratingCount: row.rating_count,
  averageRating: Number(row.average_rating.toFixed(2)),
  createdAt: new Date(row.created_at),
  updatedAt: new Date(row.updated_at),
});

const formatRelativeTime = (value: string) => {
  const diffMs = Date.now() - new Date(value).getTime();
  const diffMinutes = Math.max(1, Math.floor(diffMs / 60000));
  if (diffMinutes < 60) {
    return `${diffMinutes} mins ago`;
  }

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return `${diffHours} hours ago`;
  }

  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays} days ago`;
};

const starsForRating = (rating: number, maxRating = 5) =>
  `${"★".repeat(Math.max(0, rating))}${"☆".repeat(Math.max(0, maxRating - rating))}`;

export class SqliteFeedbackRepository implements FeedbackRepository {
  constructor(private readonly db: Database.Database) {}

  async listTargets() {
    const rows = this.db
      .prepare(
        `SELECT slug, title, description, category, team, max_rating, long_description, highlights_json, is_active, rating_count, average_rating, created_at, updated_at
         FROM feedback_targets
         WHERE is_active = 1
         ORDER BY created_at DESC`,
      )
      .all() as Parameters<typeof mapTarget>[0][];
    return rows.map(mapTarget);
  }

  async createTarget(input: CreateTargetInput) {
    const now = new Date().toISOString();

    try {
      this.db
        .prepare(
          `INSERT INTO feedback_targets (
            id, slug, title, description, category, team, max_rating, long_description, highlights_json, is_active, rating_count, average_rating, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, ?, ?)`,
        )
        .run(
          randomUUID(),
          input.slug,
          input.title,
          input.description,
          input.category,
          input.team,
          input.maxRating,
          input.longDescription,
          JSON.stringify(input.highlights),
          input.isActive ? 1 : 0,
          now,
          now,
        );
    } catch (error) {
      if (error instanceof Error && error.message.includes("UNIQUE")) {
        throw new FeedbackError("A feedback target with that slug already exists", 409);
      }
      throw error;
    }

    const created = this.db
      .prepare(
        `SELECT slug, title, description, category, team, max_rating, long_description, highlights_json, is_active, rating_count, average_rating, created_at, updated_at
         FROM feedback_targets
         WHERE slug = ?`,
      )
      .get(input.slug) as Parameters<typeof mapTarget>[0] | undefined;

    if (!created) {
      throw new Error("Failed to load newly created target");
    }

    return mapTarget(created);
  }

  async getTargetSummary(slug: string) {
    const row = this.db
      .prepare(
        `SELECT slug, title, description, category, team, max_rating, long_description, highlights_json, is_active, rating_count, average_rating, created_at, updated_at
         FROM feedback_targets
         WHERE slug = ?`,
      )
      .get(slug) as Parameters<typeof mapTarget>[0] | undefined;

    return row ? mapTarget(row) : null;
  }

  async listFeedbackForTarget(slug: string, cursor?: string | null, limit = 25): Promise<PaginatedFeedbackEntries> {
    const target = this.db
      .prepare(`SELECT id FROM feedback_targets WHERE slug = ?`)
      .get(slug) as { id: string } | undefined;

    if (!target) {
      return { items: [], nextCursor: null };
    }

    const rows = this.db
      .prepare(
        `SELECT
           e.id,
           t.slug AS target_slug,
           u.firebase_uid AS user_id,
           u.email AS user_email,
           u.display_name AS user_display_name,
           e.rating,
           e.comment,
           e.created_at,
           e.updated_at
         FROM feedback_entries e
         INNER JOIN users u ON u.id = e.user_id
         INNER JOIN feedback_targets t ON t.id = e.target_id
         WHERE e.target_id = ?
           AND (? IS NULL OR e.id < ?)
         ORDER BY e.created_at DESC, e.id DESC
         LIMIT ?`,
      )
      .all(target.id, cursor ?? null, cursor ?? null, limit + 1) as Array<{
        id: string;
        target_slug: string;
        user_id: string;
        user_email: string;
        user_display_name: string | null;
        rating: number;
        comment: string | null;
        created_at: string;
        updated_at: string;
      }>;

    const hasMore = rows.length > limit;
    const pageRows = hasMore ? rows.slice(0, limit) : rows;

    return {
      items: pageRows.map((row) => ({
        id: row.id,
        targetSlug: row.target_slug,
        userId: row.user_id,
        userEmail: row.user_email,
        userDisplayName: row.user_display_name,
        rating: row.rating,
        comment: row.comment,
        createdAt: new Date(row.created_at),
        updatedAt: new Date(row.updated_at),
      })),
      nextCursor: hasMore ? pageRows.at(-1)?.id ?? null : null,
    };
  }

  async getFrontendExploreTargets(): Promise<FrontendExploreTarget[]> {
    const rows = this.db
      .prepare(
        `SELECT
           rowid AS row_num,
           slug,
           title,
           description,
           category,
           team,
           max_rating,
           long_description,
           highlights_json,
           rating_count,
           average_rating
         FROM feedback_targets
         WHERE is_active = 1
         ORDER BY created_at DESC`,
      )
      .all() as Array<{
        row_num: number;
        slug: string;
        title: string;
        description: string | null;
        category: string | null;
        team: string | null;
        max_rating: number;
        long_description: string | null;
        highlights_json: string;
        rating_count: number;
        average_rating: number;
      }>;

    return rows.map((row) => ({
      id: String(row.row_num),
      slug: row.slug,
      title: row.title,
      desc: row.description ?? "Rate this feedback target.",
      longDesc: row.long_description ?? row.description ?? "No long description yet.",
      raised: Number(row.average_rating.toFixed(1)),
      goal: row.max_rating,
      days: row.rating_count,
      category: row.category ?? "General",
      backers: row.rating_count,
      equity: row.average_rating.toFixed(1),
      valuation: String(row.rating_count),
      team: row.team ?? "Unassigned",
      highlights: JSON.parse(row.highlights_json) as string[],
    }));
  }

  async getAdminDashboard(): Promise<AdminDashboardData> {
    const totals = this.db
      .prepare(
        `SELECT
           COUNT(*) AS active_targets,
           COALESCE(SUM(rating_count), 0) AS total_ratings,
           COALESCE(AVG(NULLIF(average_rating, 0)), 0) AS average_rating
         FROM feedback_targets
         WHERE is_active = 1`,
      )
      .get() as { active_targets: number; total_ratings: number; average_rating: number };

    const recentRows = this.db
      .prepare(
        `SELECT
           u.email AS email,
           e.rating AS rating,
           e.created_at AS created_at,
           t.title AS title,
           t.max_rating AS max_rating
         FROM feedback_entries e
         INNER JOIN users u ON u.id = e.user_id
         INNER JOIN feedback_targets t ON t.id = e.target_id
         ORDER BY e.created_at DESC
         LIMIT 8`,
      )
      .all() as Array<{ email: string; rating: number; created_at: string; title: string; max_rating: number }>;

    const performanceRows = this.db
      .prepare(
        `SELECT
           title,
           average_rating,
           rating_count
         FROM feedback_targets
         WHERE is_active = 1
         ORDER BY average_rating DESC, rating_count DESC
         LIMIT 6`,
      )
      .all() as Array<{ title: string; average_rating: number; rating_count: number }>;

    return {
      stats: [
        { label: "Total Ratings", value: String(totals.total_ratings), trend: "Live" },
        { label: "Active Targets", value: String(totals.active_targets), trend: "Open now" },
        { label: "Avg Rating", value: totals.average_rating.toFixed(2), trend: "Across all targets" },
        { label: "Live Users", value: String(recentRows.length), trend: "Recent activity" },
      ],
      recentRatings: recentRows.map((row) => ({
        address: row.email,
        amount: `${starsForRating(row.rating, row.max_rating)} (${row.rating})`,
        time: formatRelativeTime(row.created_at),
        tx: row.title,
      })),
      targetPerformance: performanceRows.map((row) => ({
        title: row.title,
        amount: `${row.average_rating.toFixed(1)} avg`,
        status: row.average_rating >= 4 ? "Active" : "Needs Attention",
        date: `${row.rating_count} ratings`,
      })),
    };
  }

  async getUserDashboard(userId: string): Promise<UserDashboardData> {
    const rows = this.db
      .prepare(
        `SELECT
           t.title,
           t.category,
           t.rating_count,
           t.max_rating,
           e.rating,
           e.updated_at
         FROM feedback_entries e
         INNER JOIN users u ON u.id = e.user_id
         INNER JOIN feedback_targets t ON t.id = e.target_id
         WHERE u.firebase_uid = ?
         ORDER BY e.updated_at DESC`,
      )
      .all(userId) as Array<{
        title: string;
        category: string | null;
        rating_count: number;
        max_rating: number;
        rating: number;
        updated_at: string;
      }>;

    const avg = rows.length
      ? rows.reduce((sum, row) => sum + row.rating, 0) / rows.length
      : 0;

    return {
      stats: [
        { label: "Ratings Submitted", value: String(rows.length) },
        { label: "Targets Rated", value: String(rows.length) },
        { label: "Your Avg Rating", value: avg.toFixed(1), trend: rows.length ? "Live" : undefined },
      ],
      ratings: rows.map((row) => ({
        name: row.title,
        category: row.category ?? "General",
        invested: starsForRating(row.rating, row.max_rating),
        equity: String(row.rating),
        status: "Active",
        claimable: `${row.rating_count} total`,
      })),
      activity: rows.slice(0, 8).map((row) => ({
        action: `Rated ${row.title}`,
        amount: starsForRating(row.rating, row.max_rating),
        time: formatRelativeTime(row.updated_at),
      })),
    };
  }

  async upsertFeedback(input: FeedbackSubmissionInput) {
    const transaction = this.db.transaction((submission: FeedbackSubmissionInput) => {
      const target = this.db
        .prepare(`SELECT id, is_active FROM feedback_targets WHERE slug = ?`)
        .get(submission.targetSlug) as { id: string; is_active: number } | undefined;

      if (!target || target.is_active !== 1) {
        throw new FeedbackError("Target is not available for feedback", 404);
      }

      const now = new Date().toISOString();
      let user = this.db
        .prepare(`SELECT id FROM users WHERE firebase_uid = ?`)
        .get(submission.userId) as { id: string } | undefined;

      if (!user) {
        user = { id: randomUUID() };
        this.db
          .prepare(
            `INSERT INTO users (id, firebase_uid, email, display_name, role, created_at, updated_at)
             VALUES (?, ?, ?, ?, 'USER', ?, ?)`,
          )
          .run(
            user.id,
            submission.userId,
            submission.userEmail,
            submission.userDisplayName,
            now,
            now,
          );
      } else {
        this.db
          .prepare(
            `UPDATE users
             SET email = ?, display_name = ?, updated_at = ?
             WHERE id = ?`,
          )
          .run(submission.userEmail, submission.userDisplayName, now, user.id);
      }

      const existing = this.db
        .prepare(`SELECT id FROM feedback_entries WHERE target_id = ? AND user_id = ?`)
        .get(target.id, user.id) as { id: string } | undefined;

      if (existing) {
        this.db
          .prepare(
            `UPDATE feedback_entries
             SET rating = ?, comment = ?, updated_at = ?
             WHERE id = ?`,
          )
          .run(submission.rating, submission.comment, now, existing.id);
      } else {
        this.db
          .prepare(
            `INSERT INTO feedback_entries (
              id, target_id, user_id, rating, comment, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
          )
          .run(randomUUID(), target.id, user.id, submission.rating, submission.comment, now, now);
      }

      const aggregate = this.db
        .prepare(
          `SELECT COUNT(*) AS rating_count, COALESCE(AVG(rating), 0) AS average_rating
           FROM feedback_entries
           WHERE target_id = ?`,
        )
        .get(target.id) as { rating_count: number; average_rating: number };

      this.db
        .prepare(
          `UPDATE feedback_targets
           SET rating_count = ?, average_rating = ?, updated_at = ?
           WHERE id = ?`,
        )
        .run(aggregate.rating_count, aggregate.average_rating, now, target.id);

      const updated = this.db
        .prepare(
          `SELECT slug, title, description, category, team, max_rating, long_description, highlights_json, is_active, rating_count, average_rating, created_at, updated_at
           FROM feedback_targets
           WHERE id = ?`,
        )
        .get(target.id) as Parameters<typeof mapTarget>[0] | undefined;

      if (!updated) {
        throw new Error("Failed to load updated target summary");
      }

      return mapTarget(updated);
    });

    return transaction(input);
  }
}
