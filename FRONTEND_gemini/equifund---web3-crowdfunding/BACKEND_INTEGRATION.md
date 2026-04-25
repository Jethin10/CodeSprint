# Backend Integration Map

Backend base URL: `http://127.0.0.1:4000`

## Auth

- `GET /v1/auth/me`
  - Header: `Authorization: Bearer <firebase-id-token>`
  - Response:

```json
{
  "data": {
    "uid": "firebase-user-id",
    "email": "user@example.com",
    "displayName": "User",
    "role": "USER"
  }
}
```

Use this to replace the current demo `AuthContext` state with real Firebase session state.

## Explore Page

- `GET /v1/frontend/explore`
  - No auth required
  - Returns the exact card shape closest to the current hardcoded `projects` array:

```json
{
  "data": [
    {
      "id": "1",
      "slug": "onboarding-flow",
      "title": "Onboarding Flow",
      "desc": "Rate the new user onboarding experience.",
      "longDesc": "Long description...",
      "raised": 4.3,
      "goal": 5,
      "days": 847,
      "category": "UX",
      "backers": 847,
      "equity": "4.3",
      "valuation": "847",
      "team": "Product Team",
      "highlights": ["One", "Two", "Three"]
    }
  ]
}
```

Map this directly into the current `projects` UI.

## Submit Rating

- `POST /v1/feedback`
  - Header: `Authorization: Bearer <firebase-id-token>`
  - Body:

```json
{
  "targetSlug": "onboarding-flow",
  "rating": 5,
  "comment": "Fantastic flow"
}
```

The response returns the updated summary for that target.

## Create Page

- `POST /v1/targets`
  - Header: `Authorization: Bearer <firebase-id-token>`
  - The backend accepts both the native backend payload and the current frontend form shape.
  - Current frontend payload shape supported directly:

```json
{
  "name": "Onboarding Flow",
  "tagline": "Rate the new user onboarding experience.",
  "category": "UX",
  "goal": "onboarding-flow",
  "equity": "5",
  "team": "Product Team"
}
```

So `CreatePage` can submit almost exactly what it already collects.

## Founder Dashboard

- `GET /v1/frontend/admin-dashboard`
  - Header: `Authorization: Bearer <firebase-id-token>`
  - Requires backend role `ADMIN`
  - Returns:
    - `stats`
    - `recentRatings`
    - `targetPerformance`

These map directly to the current `FounderDashboard` sections.

## Investor Dashboard

- `GET /v1/frontend/my-dashboard`
  - Header: `Authorization: Bearer <firebase-id-token>`
  - Returns:
    - `stats`
    - `ratings`
    - `activity`

These map directly to the current `InvestorDashboard`.

## Realtime

Socket.IO server: `http://127.0.0.1:4000`

Client events:
- emit `join-target` with the target slug
- emit `leave-target` with the target slug

Server events:
- `summary.updated`
- `target.summary.updated`

Use `target.summary.updated` to update the currently open target modal without polling.
