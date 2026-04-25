import type { FastifyInstance } from "fastify";
import { z } from "zod";

import type { FeedbackService } from "./feedback-service.js";
import { FeedbackError } from "./feedback-errors.js";

const feedbackSubmissionSchema = z.object({
  targetSlug: z.string().min(2).max(120),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().max(2000).optional().nullable(),
});

const createTargetSchema = z.object({
  slug: z
    .string()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/),
  title: z.string().min(2).max(200),
  description: z.string().max(1000).optional().nullable(),
  category: z.string().max(120).optional().nullable(),
  team: z.string().max(200).optional().nullable(),
  maxRating: z.number().int().min(1).max(10).default(5),
  longDescription: z.string().max(4000).optional().nullable(),
  highlights: z.array(z.string().min(1).max(160)).max(8).default([]),
  isActive: z.boolean().default(true),
});

const createTargetFrontendSchema = z.object({
  name: z.string().min(2).max(200),
  tagline: z.string().min(2).max(1000),
  category: z.string().min(2).max(120),
  goal: z
    .string()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/),
  equity: z.string().min(1).max(3),
  team: z.string().min(2).max(200),
});

export const registerFeedbackRoutes = async (
  app: FastifyInstance,
  feedbackService: FeedbackService,
) => {
  app.get("/health", async () => ({
    status: "ok",
    timestamp: new Date().toISOString(),
  }));

  app.get("/v1/auth/me", { preHandler: app.authenticate }, async (request, reply) => {
    if (!request.user) {
      reply.code(401).send({
        error: "Unauthorized",
        message: "Authentication is required",
      });
      return;
    }

    return { data: request.user };
  });

  app.get("/v1/targets", async () => ({
    data: await feedbackService.listTargets(),
  }));

  app.get("/v1/frontend/explore", async () => ({
    data: await feedbackService.getFrontendExploreTargets(),
  }));

  app.get("/v1/frontend/admin-dashboard", { preHandler: app.requireAdmin }, async () => ({
    data: await feedbackService.getAdminDashboard(),
  }));

  app.get("/v1/frontend/my-dashboard", { preHandler: app.authenticate }, async (request, reply) => {
    if (!request.user) {
      reply.code(401).send({
        error: "Unauthorized",
        message: "Authentication is required",
      });
      return;
    }

    return {
      data: await feedbackService.getUserDashboard(request.user.uid),
    };
  });

  app.post("/v1/targets", { preHandler: app.requireAdmin }, async (request, reply) => {
    const nativePayload = createTargetSchema.safeParse(request.body);
    const payload = nativePayload.success ? nativePayload.data : createTargetFrontendSchema.parse(request.body);

    const normalizedInput =
      "name" in payload
        ? {
            slug: payload.goal,
            title: payload.name,
            description: payload.tagline,
            category: payload.category,
            team: payload.team,
            maxRating: Number(payload.equity),
            longDescription: null,
            highlights: [],
            isActive: true,
          }
        : {
            slug: payload.slug,
            title: payload.title,
            description: payload.description ?? null,
            category: payload.category ?? null,
            team: payload.team ?? null,
            maxRating: payload.maxRating,
            longDescription: payload.longDescription ?? null,
            highlights: payload.highlights,
            isActive: payload.isActive,
          };

    try {
      const target = await feedbackService.createTarget(normalizedInput);
      reply.code(201).send({ data: target });
    } catch (error) {
      if (error instanceof FeedbackError) {
        reply.code(error.statusCode).send({
          error: error.name,
          message: error.message,
        });
        return;
      }
      throw error;
    }
  });

  app.get("/v1/targets/:slug/summary", async (request, reply) => {
    const params = z.object({ slug: z.string() }).parse(request.params);
    const target = await feedbackService.getTargetSummary(params.slug);
    if (!target) {
      reply.code(404).send({
        error: "Not Found",
        message: "Feedback target was not found",
      });
      return;
    }
    return { data: target };
  });

  app.get("/v1/targets/:slug/feedback", async (request) => {
    const params = z.object({ slug: z.string() }).parse(request.params);
    const query = z
      .object({
        cursor: z.string().optional(),
        limit: z.coerce.number().int().positive().max(100).optional(),
      })
      .parse(request.query);

    return {
      data: await feedbackService.listFeedbackForTarget(params.slug, query.cursor ?? null, query.limit),
    };
  });

  app.post("/v1/feedback", { preHandler: app.authenticate }, async (request, reply) => {
    const payload = feedbackSubmissionSchema.parse(request.body);
    const user = request.user;
    if (!user) {
      reply.code(401).send({
        error: "Unauthorized",
        message: "Authentication is required",
      });
      return;
    }

    try {
      const summary = await feedbackService.submitFeedback({
        targetSlug: payload.targetSlug,
        userId: user.uid,
        userEmail: user.email,
        userDisplayName: user.displayName,
        rating: payload.rating,
        comment: payload.comment ?? null,
      });

      reply.code(201).send({ data: summary });
    } catch (error) {
      if (error instanceof FeedbackError) {
        reply.code(error.statusCode).send({
          error: error.name,
          message: error.message,
        });
        return;
      }
      throw error;
    }
  });
};
