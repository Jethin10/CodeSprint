import Fastify from "fastify";
import cors from "@fastify/cors";
import sensible from "@fastify/sensible";
import { ZodError } from "zod";

import { authPlugin } from "./modules/auth/auth-plugin.js";
import { firebaseTokenVerifier } from "./modules/auth/firebase-token-verifier.js";
import type { TokenVerifier } from "./modules/auth/auth-types.js";
import { FeedbackService } from "./modules/feedback/feedback-service.js";
import { registerFeedbackRoutes } from "./modules/feedback/feedback-routes.js";
import { env } from "./config/env.js";
import { database } from "./lib/database.js";
import { SqliteFeedbackRepository } from "./modules/feedback/sqlite-feedback-repository.js";

type BuildAppOptions = {
  tokenVerifier?: TokenVerifier;
  feedbackService?: FeedbackService;
};

export const buildApp = (options: BuildAppOptions = {}) => {
  const app = Fastify({
    logger: true,
  });

  const feedbackService =
    options.feedbackService ?? new FeedbackService(new SqliteFeedbackRepository(database));

  app.register(sensible);
  app.register(cors, {
    origin: env.CORS_ORIGIN,
    credentials: true,
  });
  app.register(authPlugin, {
    tokenVerifier: options.tokenVerifier ?? firebaseTokenVerifier,
  });
  app.register(async (instance) => {
    await registerFeedbackRoutes(instance, feedbackService);
  });
  app.setErrorHandler((error, _request, reply) => {
    if (error instanceof ZodError) {
      reply.code(400).send({
        error: "Bad Request",
        message: "The request payload is invalid",
        details: error.flatten(),
      });
      return;
    }

    reply.code(500).send({
      error: "Internal Server Error",
      message: "An unexpected error occurred",
    });
  });

  return app;
};
