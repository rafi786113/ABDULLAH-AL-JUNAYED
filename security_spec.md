# Security Specification & Payload-First TDD (`security_spec.md`)

## 1. Data Invariants
1. **Owner Isolation & Identity Integrity**: Every document under `/users/{userId}` and its subcollections (`private`, `history`, `bookmarks`, `notes`) can only be read or written by the authenticated, email-verified user whose `request.auth.uid == userId` (or a verified admin). Any embedded `uid` / `userId` field must match `request.auth.uid`.
2. **PII Separation**: Verified Gmail addresses (`email`) are isolated inside `/users/{userId}/private/info`, never placed in `/ratings/{ratingId}` or public collections, preventing public enumeration of user emails.
3. **Strict Single-Rating Enforcement**: Users can create at most one rating document in `/ratings/{ratingId}` where `ratingId == request.auth.uid` and `!exists(/databases/$(database)/documents/ratings/$(request.auth.uid))`. Normal users cannot update or delete ratings after creation.
4. **Immutable Ownership & Temporal Integrity**: `createdAt` and `userId`/`uid` cannot be mutated on updates. All timestamps must equal `request.time` (server timestamps).
5. **Bounded Payloads & Key Allowlists**: Every document creation strictly validates both `hasAll` and `hasOnly` allowed keys, string lengths, integer ranges, and valid IDs matching `^[a-zA-Z0-9_-]+$`.

## 2. Adversarial "Dirty Dozen" Payloads (Expected: `PERMISSION_DENIED`)
1. **Cross-User Profile Spoof**: Authenticated User A attempts `setDoc(/users/USER_B, { uid: "USER_A", ... })`.
2. **Unverified Email Write**: User with `email_verified: false` attempts to create `/ratings/{uid}` or `/users/{uid}`.
3. **Multi-Rating Bypass (Wrong Document ID)**: User A attempts `setDoc(/ratings/custom_id_2, { userId: "USER_A", ... })` after already rating under `/ratings/USER_A`.
4. **Duplicate Rating Overwrite**: User A attempts `updateDoc(/ratings/USER_A, { rating: 1 })` to alter/re-submit a rating.
5. **Rating Range Injection**: User A submits `{ rating: 99 }` or `{ rating: 0 }` or `{ rating: "5" }`.
6. **Shadow Admin / Ghost Field Injection**: User A creates `/users/USER_A` with extra ghost field `{ isAdmin: true, role: "superadmin" }`.
7. **PII Cross-Read**: Authenticated User A attempts `getDoc(/users/USER_B/private/info)` to read User B's Gmail address.
8. **Blanket User List Scraping**: User A queries `getDocs(collection(db, "users"))` to enumerate all accounts.
9. **Spoofed Admin Claim**: Non-admin sets token claim/email without `email_verified: true` and attempts to delete `/ratings/{otherUid}`.
10. **Denial-of-Wallet Oversized String**: User submits a 10,000-char `comment` or 2KB `noteId` (`> 128` chars) to `/users/USER_A/notes/{hugeId}`.
11. **Timestamp Backdating**: Client submits `{ createdAt: new Date(0) }` or backdated `updatedAt` instead of `serverTimestamp()` (`request.time`).
12. **Immutable Owner Tampering**: User A updates `/users/USER_A/notes/{noteId}` attempting to change `userId` or `createdAt`.

