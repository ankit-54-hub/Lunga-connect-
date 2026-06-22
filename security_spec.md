# Security Specifications for LinguaConnect Firestore

## 1. Data Invariants
1. A user's statistics document at `/users/{userId}` can only be read or written by the user themselves (`request.auth.uid == userId`).
2. The user's role/mode cannot be spoofed; administrative field boundaries are strictly guarded.
3. System timestamps (`updatedAt`) must strictly match the transaction time `request.time`.
4. Properties must match correct types, e.g., `hearts` must be an integer between 0 and 5, and `totalXP` must be a positive integer.
5. Path variable validation is enforced on `userId` to safeguard from ID poisoning.

## 2. The "Dirty Dozen" Payloads
These payloads violate identity, integrity, or structure constraints and must yield `PERMISSION_DENIED`.

1. **Spoofed Owner Write**: Non-owner tries to update Anita's profile.
2. **Missing Requred fields**: Writing a profile without `languages` field.
3. **Invalid Level Type**: Setting `currentLevel` to string.
4. **Invalid Hearts Value**: Setting `hearts` to 10 (exceeds limit 5).
5. **Junk character ID poisoning**: `userId` with 1KB invalid characters.
6. **Spoofed Email**: Creating a record where mail does not match authorized ID.
7. **Negative XP value**: Setting `totalXP` to negative number.
8. **Client altered timestamp**: Providing a back-dated or future `updatedAt` instead of `request.time`.
9. **Rogue Admin status**: Modifying `isAdminMode` without administrator lookup documents.
10. **Array size overflow**: Appending 500 badges to `unlockedBadgeIds`.
11. **Altered Email verification check**: Skipping verification status.
12. **System key pollution**: Adding custom undocumented keys to root model.

## 3. Test Cases Draft
All dirty inputs will be securely caught by the isValidUserStat helper and path rules.
