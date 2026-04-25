import { describe, expect, it, vi } from "vitest";

import { buildApp } from "../src/app.js";
import type { AuthenticatedUser, TokenVerifier } from "../src/modules/auth/auth-types.js";
import type { FeedbackService } from "../src/modules/feedback/feedback-service.js";

const mockUser: AuthenticatedUser = {
  uid: "firebase-user-1",
  email: "person@example.com",
  displayName: "Person",
  role: "USER",
};

const buildVerifier = (user: AuthenticatedUser | null): TokenVerifier => ({
  verifyIdToken: vi.fn(async (token: string) => {
    if (token !== "good-token" || user === null) {
      throw new Error("invalid token");
    }
    return user;
  }),
});

describe("feedback routes", () => {
  it("returns the authenticated user profile", async () => {
    const app = buildApp({
      tokenVerifier: buildVerifier(mockUser),
      feedbackService: {
        submitFeedback: vi.fn(),
        listTargets: vi.fn(),
        createTarget: vi.fn(),
        getTargetSummary: vi.fn(),
        listFeedbackForTarget: vi.fn(),
        getFrontendExploreTargets: vi.fn(),
        getAdminDashboard: vi.fn(),
        getUserDashboard: vi.fn(),
      } as unknown as FeedbackService,
    });

    const response = await app.inject({
      method: "GET",
      url: "/v1/auth/me",
      headers: {
        authorization: "Bearer good-token",
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      data: mockUser,
    });
    await app.close();
  });

  it("rejects feedback submission without a bearer token", async () => {
    const app = buildApp({
      tokenVerifier: buildVerifier(mockUser),
      feedbackService: {
        submitFeedback: vi.fn(),
        listTargets: vi.fn(),
        createTarget: vi.fn(),
        getTargetSummary: vi.fn(),
        listFeedbackForTarget: vi.fn(),
        getFrontendExploreTargets: vi.fn(),
        getAdminDashboard: vi.fn(),
        getUserDashboard: vi.fn(),
      } as unknown as FeedbackService,
    });

    const response = await app.inject({
      method: "POST",
      url: "/v1/feedback",
      payload: {
        targetSlug: "opening-keynote",
        rating: 5,
      },
    });

    expect(response.statusCode).toBe(401);
    await app.close();
  });

  it("submits feedback for an authenticated user", async () => {
    const feedbackService = {
      submitFeedback: vi.fn(async () => ({
        slug: "opening-keynote",
        title: "Opening Keynote",
        description: null,
        category: null,
        team: null,
        maxRating: 5,
        longDescription: null,
        highlights: [],
        isActive: true,
        ratingCount: 1,
        averageRating: 5,
        createdAt: new Date(),
        updatedAt: new Date(),
      })),
      listTargets: vi.fn(),
      createTarget: vi.fn(),
      getTargetSummary: vi.fn(),
      listFeedbackForTarget: vi.fn(),
      getFrontendExploreTargets: vi.fn(),
      getAdminDashboard: vi.fn(),
      getUserDashboard: vi.fn(),
    } as unknown as FeedbackService;

    const app = buildApp({
      tokenVerifier: buildVerifier(mockUser),
      feedbackService,
    });

    const response = await app.inject({
      method: "POST",
      url: "/v1/feedback",
      headers: {
        authorization: "Bearer good-token",
      },
      payload: {
        targetSlug: "opening-keynote",
        rating: 5,
        comment: "Fantastic",
      },
    });

    expect(response.statusCode).toBe(201);
    expect(feedbackService.submitFeedback).toHaveBeenCalledWith({
      targetSlug: "opening-keynote",
      userId: "firebase-user-1",
      userEmail: "person@example.com",
      userDisplayName: "Person",
      rating: 5,
      comment: "Fantastic",
    });
    expect(response.json()).toMatchObject({
      data: {
        slug: "opening-keynote",
        averageRating: 5,
        ratingCount: 1,
      },
    });
    await app.close();
  });

  it("accepts frontend-style admin target payloads", async () => {
    const adminUser: AuthenticatedUser = {
      ...mockUser,
      role: "ADMIN",
    };

    const feedbackService = {
      submitFeedback: vi.fn(),
      listTargets: vi.fn(),
      createTarget: vi.fn(async (input) => ({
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
      })),
      getTargetSummary: vi.fn(),
      listFeedbackForTarget: vi.fn(),
      getFrontendExploreTargets: vi.fn(),
      getAdminDashboard: vi.fn(),
      getUserDashboard: vi.fn(),
    } as unknown as FeedbackService;

    const app = buildApp({
      tokenVerifier: buildVerifier(adminUser),
      feedbackService,
    });

    const response = await app.inject({
      method: "POST",
      url: "/v1/targets",
      headers: {
        authorization: "Bearer good-token",
      },
      payload: {
        name: "Onboarding Flow",
        tagline: "Rate the new user onboarding experience.",
        category: "UX",
        goal: "onboarding-flow",
        equity: "5",
        team: "Product Team",
      },
    });

    expect(response.statusCode).toBe(201);
    expect(feedbackService.createTarget).toHaveBeenCalledWith({
      slug: "onboarding-flow",
      title: "Onboarding Flow",
      description: "Rate the new user onboarding experience.",
      category: "UX",
      team: "Product Team",
      maxRating: 5,
      longDescription: null,
      highlights: [],
      isActive: true,
    });
    await app.close();
  });
});
