import { env } from "./config/env.js";
import { buildApp } from "./app.js";
import { database } from "./lib/database.js";
import { FeedbackService } from "./modules/feedback/feedback-service.js";
import { SqliteFeedbackRepository } from "./modules/feedback/sqlite-feedback-repository.js";
import { RealtimeGateway } from "./realtime/realtime-gateway.js";

const feedbackService = new FeedbackService(new SqliteFeedbackRepository(database));
const app = buildApp({
  feedbackService,
});

const start = async () => {
  await app.ready();
  const realtimeGateway = new RealtimeGateway(app.server, env.CORS_ORIGIN);
  feedbackService.setSummaryUpdatedHandler((summary) => {
    realtimeGateway.broadcastSummary(summary);
  });

  await app.listen({
    port: env.PORT,
    host: env.HOST,
  });
};

start().catch(async (error) => {
  app.log.error(error);
  process.exit(1);
});
