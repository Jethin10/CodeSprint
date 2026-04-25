import { getApps, initializeApp, cert } from "firebase-admin/app";
import { getAuth, type Auth } from "firebase-admin/auth";

import { env } from "../../config/env.js";
import type { AuthenticatedUser, TokenVerifier, UserRole } from "./auth-types.js";

let firebaseAuth: Auth | null = null;

const getFirebaseAuth = () => {
  if (firebaseAuth) {
    return firebaseAuth;
  }

  const app =
    getApps()[0] ??
    initializeApp({
      credential: cert({
        projectId: env.FIREBASE_PROJECT_ID,
        clientEmail: env.FIREBASE_CLIENT_EMAIL,
        privateKey: env.firebasePrivateKey,
      }),
    });
  firebaseAuth = getAuth(app);
  return firebaseAuth;
};

const resolveRole = (email: string): UserRole =>
  env.adminEmails.includes(email.toLowerCase()) ? "ADMIN" : "USER";

export const firebaseTokenVerifier: TokenVerifier = {
  async verifyIdToken(token: string): Promise<AuthenticatedUser> {
    const decoded = await getFirebaseAuth().verifyIdToken(token);
    if (!decoded.email) {
      throw new Error("Verified Firebase token did not include an email address");
    }
    return {
      uid: decoded.uid,
      email: decoded.email,
      displayName: decoded.name ?? null,
      role: resolveRole(decoded.email),
    };
  },
};
