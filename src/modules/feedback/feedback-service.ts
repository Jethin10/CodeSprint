import type {
  CreateTargetInput,
  FeedbackRepository,
  FeedbackSubmissionInput,
} from "./feedback-types.js";

export class FeedbackService {
  private onSummaryUpdated?: (summary: Awaited<ReturnType<FeedbackRepository["upsertFeedback"]>>) => void;

  constructor(
    private readonly repository: FeedbackRepository,
    onSummaryUpdated?: (summary: Awaited<ReturnType<FeedbackRepository["upsertFeedback"]>>) => void,
  ) {
    this.onSummaryUpdated = onSummaryUpdated;
  }

  setSummaryUpdatedHandler(handler: (summary: Awaited<ReturnType<FeedbackRepository["upsertFeedback"]>>) => void) {
    this.onSummaryUpdated = handler;
  }

  async listTargets() {
    return this.repository.listTargets();
  }

  async createTarget(input: CreateTargetInput) {
    return this.repository.createTarget(input);
  }

  async getTargetSummary(slug: string) {
    return this.repository.getTargetSummary(slug);
  }

  async listFeedbackForTarget(slug: string, cursor?: string | null, limit?: number) {
    return this.repository.listFeedbackForTarget(slug, cursor, limit);
  }

  async getFrontendExploreTargets() {
    return this.repository.getFrontendExploreTargets();
  }

  async getAdminDashboard() {
    return this.repository.getAdminDashboard();
  }

  async getUserDashboard(userId: string) {
    return this.repository.getUserDashboard(userId);
  }

  async submitFeedback(input: FeedbackSubmissionInput) {
    const summary = await this.repository.upsertFeedback(input);
    this.onSummaryUpdated?.(summary);
    return summary;
  }
}
