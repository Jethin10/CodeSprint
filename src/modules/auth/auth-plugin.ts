import fp from "fastify-plugin";
import type { FastifyReply, FastifyRequest } from "fastify";

import type { AuthenticatedUser, TokenVerifier } from "./auth-types.js";

declare module "fastify" {
  interface FastifyRequest {
    user: AuthenticatedUser | null;
  }

  interface FastifyInstance {
    authenticate: (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
    requireAdmin: (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
  }
}

type AuthPluginOptions = {
  tokenVerifier: TokenVerifier;
};

const extractBearerToken = (authorizationHeader?: string): string | null => {
  if (!authorizationHeader) {
    return null;
  }

  const [scheme, token] = authorizationHeader.split(" ");
  if (scheme !== "Bearer" || !token) {
    return null;
  }
  return token;
};

export const authPlugin = fp<AuthPluginOptions>(async (app, options) => {
  app.decorateRequest("user", null);

  app.decorate("authenticate", async (request, reply) => {
    const token = extractBearerToken(request.headers.authorization);
    if (!token) {
      reply.code(401).send({
        error: "Unauthorized",
        message: "A Firebase bearer token is required",
      });
      return;
    }

    try {
      request.user = await options.tokenVerifier.verifyIdToken(token);
    } catch {
      reply.code(401).send({
        error: "Unauthorized",
        message: "The Firebase bearer token is invalid",
      });
    }
  });

  app.decorate("requireAdmin", async (request, reply) => {
    await app.authenticate(request, reply);
    if (reply.sent) {
      return;
    }

    if (request.user?.role !== "ADMIN") {
      reply.code(403).send({
        error: "Forbidden",
        message: "Administrator privileges are required",
      });
    }
  });
});
