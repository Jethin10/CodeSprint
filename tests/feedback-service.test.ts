import { describe, expect, it } from "vitest";

import { FeedbackService } from "../src/modules/feedback/feedback-service.js";
import type {
  AdminDashboardData,
  FeedbackRepository,
  FeedbackSubmissionInput,
  FeedbackTargetSummary,
  FrontendExploreTarget,
  PaginatedFeedbackEntries,
  UserDashboardData,
} from "../src/modules/feedback/feedback-types.js";

class InMemoryFeedbackRepository implements FeedbackRepository {
  private readonly targets = new Map<string, FeedbackTargetSummary>();
  private readonly feedbackByTarget = new Map<string, Array<{
    id: string;
    targetSlug: string;
    userId: string;
    userEmail: string;
    userDisplayName: string | null;
    rating: number;
    comment: string | null;
    createdAt: Date;
    updatedAt: Date;
  }>>();

  constructor(initialTargets: FeedbackTargetSummary[]) {
    for (const target of initialTargets) {
      this.targets.set(target.slug, target);
      this.feedbackByTarget.set(target.slug, []);
    }
  }

  async listTargets() {
    return [...this.targets.values()];
  }

  async createTarget(input: {
    slug: string;
    title: string;
    description: string | null;
    category: string | null;
    team: string | null;
    maxRating: number;
    longDescription: string | null;
    highlights: string[];
    isActive: boolean;
  }) {
    const target: FeedbackTargetSummary = {
      slug: input.slug,
      title: input.title,
      description: input.description,
      category: input.category,
      team: input.team,
      maxRating: input.maxRating,
      longDescription: input.longDescription,
      highlights: input.highlights,
      isActive: input.isActive,
      ratingCount: 0,
      averageRating: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.targets.set(target.slug, target);
    this.feedbackByTarget.set(target.slug, []);
    return target;
  }

  async getTargetSummary(slug: string) {
    return this.targets.get(slug) ?? null;
  }

  async listFeedbackForTarget(slug: string): Promise<PaginatedFeedbackEntries> {
    return {
      items: [...(this.feedbackByTarget.get(slug) ?? [])],
      nextCursor: null,
    };
  }

  async getFrontendExploreTargets(): Promise<FrontendExploreTarget[]> {
    return [];
  }

  async getAdminDashboard(): Promise<AdminDashboardData> {
    return { stats: [], recentRatings: [], targetPerformance: [] };
  }

  async getUserDashboard(): Promise<UserDashboardData> {
    return { stats: [], ratings: [], activity: [] };
  }

  async upsertFeedback(input: FeedbackSubmissionInput) {
    const items = this.feedbackByTarget.get(input.targetSlug);
    if (!items) {
      throw new Error("missing target");
    }

    const now = new Date();
    const existing = items.find((entry) => entry.userId === input.userId);
    if (existing) {
      existing.rating = input.rating;
      existing.comment = input.comment;
      existing.updatedAt = now;
    } else {
      items.push({
        id: `${input.targetSlug}-${input.userId}`,
        targetSlug: input.targetSlug,
        userId: input.userId,
        userEmail: input.userEmail,
        userDisplayName: input.userDisplayName,
        rating: input.rating,
        comment: input.comment,
        createdAt: now,
        updatedAt: now,
      });
    }

    const ratingCount = items.length;
    const averageRating = Number(
      (items.reduce((sum, entry) => sum + entry.rating, 0) / ratingCount).toFixed(2),
    );
    const current = this.targets.get(input.targetSlug);
    if (!current) {
      throw new Error("missing target");
    }
    const updated = {
      ...current,
      ratingCount,
      averageRating,
      updatedAt: now,
    };
    this.targets.set(input.targetSlug, updated);
    return updated;
  }
}

describe("FeedbackService", () => {
  it("updates a target summary when a user submits feedback", async () => {
    const repository = new InMemoryFeedbackRepository([
      {
        slug: "opening-keynote",
        title: "Opening Keynote",
        description: null,
        category: null,
        team: null,
        maxRating: 5,
        longDescription: null,
        highlights: [],
        isActive: true,
        ratingCount: 0,
        averageRating: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);
    const service = new FeedbackService(repository);

    const first = await service.submitFeedback({
      targetSlug: "opening-keynote",
      userId: "user-1",
      userEmail: "user-1@example.com",
      userDisplayName: "User One",
      rating: 5,
      comment: "Loved it",
    });

    const second = await service.submitFeedback({
      targetSlug: "opening-keynote",
      userId: "user-2",
      userEmail: "user-2@example.com",
      userDisplayName: "User Two",
      rating: 3,
      comment: "Decent",
    });

    expect(first.ratingCount).toBe(1);
    expect(first.averageRating).toBe(5);
    expect(second.ratingCount).toBe(2);
    expect(second.averageRating).toBe(4);
  });

  it("updates an existing user's submission instead of duplicating it", async () => {
    const repository = new InMemoryFeedbackRepository([
      {
        slug: "product-demo",
        title: "Product Demo",
        description: null,
        category: null,
        team: null,
        maxRating: 5,
        longDescription: null,
        highlights: [],
        isActive: true,
        ratingCount: 0,
        averageRating: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);
    const service = new FeedbackService(repository);

    await service.submitFeedback({
      targetSlug: "product-demo",
      userId: "user-1",
      userEmail: "user-1@example.com",
      userDisplayName: "User One",
      rating: 2,
      comment: null,
    });
    const updated = await service.submitFeedback({
      targetSlug: "product-demo",
      userId: "user-1",
      userEmail: "user-1@example.com",
      userDisplayName: "User One",
      rating: 4,
      comment: "Much better after retry",
    });

    expect(updated.ratingCount).toBe(1);
    expect(updated.averageRating).toBe(4);
  });
});
