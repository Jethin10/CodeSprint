export type FeedbackTargetSummary = {
  slug: string;
  title: string;
  description: string | null;
  category: string | null;
  team: string | null;
  maxRating: number;
  longDescription: string | null;
  highlights: string[];
  isActive: boolean;
  ratingCount: number;
  averageRating: number;
  createdAt: Date;
  updatedAt: Date;
};

export type FeedbackEntryView = {
  id: string;
  targetSlug: string;
  userId: string;
  userEmail: string;
  userDisplayName: string | null;
  rating: number;
  comment: string | null;
  createdAt: Date;
  updatedAt: Date;
};

export type PaginatedFeedbackEntries = {
  items: FeedbackEntryView[];
  nextCursor: string | null;
};

export type FeedbackSubmissionInput = {
  targetSlug: string;
  userId: string;
  userEmail: string;
  userDisplayName: string | null;
  rating: number;
  comment: string | null;
};

export type CreateTargetInput = {
  slug: string;
  title: string;
  description: string | null;
  category: string | null;
  team: string | null;
  maxRating: number;
  longDescription: string | null;
  highlights: string[];
  isActive: boolean;
};

export type FrontendExploreTarget = {
  id: string;
  slug: string;
  title: string;
  desc: string;
  longDesc: string;
  raised: number;
  goal: number;
  days: number;
  category: string;
  backers: number;
  equity: string;
  valuation: string;
  team: string;
  highlights: string[];
};

export type AdminDashboardData = {
  stats: Array<{ label: string; value: string; trend?: string }>;
  recentRatings: Array<{ address: string; amount: string; time: string; tx: string }>;
  targetPerformance: Array<{ title: string; amount: string; status: string; date: string }>;
};

export type UserDashboardData = {
  stats: Array<{ label: string; value: string; trend?: string }>;
  ratings: Array<{ name: string; category: string; invested: string; equity: string; status: string; claimable: string }>;
  activity: Array<{ action: string; amount: string; time: string }>;
};

export interface FeedbackRepository {
  listTargets(): Promise<FeedbackTargetSummary[]>;
  createTarget(input: CreateTargetInput): Promise<FeedbackTargetSummary>;
  getTargetSummary(slug: string): Promise<FeedbackTargetSummary | null>;
  listFeedbackForTarget(slug: string, cursor?: string | null, limit?: number): Promise<PaginatedFeedbackEntries>;
  upsertFeedback(input: FeedbackSubmissionInput): Promise<FeedbackTargetSummary>;
  getFrontendExploreTargets(): Promise<FrontendExploreTarget[]>;
  getAdminDashboard(): Promise<AdminDashboardData>;
  getUserDashboard(userId: string): Promise<UserDashboardData>;
}
