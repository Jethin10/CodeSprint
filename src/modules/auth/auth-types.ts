export type UserRole = "USER" | "ADMIN";

export type AuthenticatedUser = {
  uid: string;
  email: string;
  displayName: string | null;
  role: UserRole;
};

export type TokenVerifier = {
  verifyIdToken: (token: string) => Promise<AuthenticatedUser>;
};
