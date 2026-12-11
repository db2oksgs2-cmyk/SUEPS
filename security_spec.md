# Security Specification — Painel Nacional SENAI

## 1. Data Invariants
1. **PII Isolation**: `/users/{userId}` contains `email`. Only the document owner (`request.auth.uid == userId`) or a verified administrator can `get` it. Users can never self-assign `role: "admin"` on create or elevate `role` on update.
2. **Ownership & Scope**: `/committee_lists/{listId}` and `/company_evidences/{evidenceId}` require verified authentication, bind `ownerId`/`authorId == request.auth.uid` on create, keep ownership immutable on update, and enforce `resource.data` checks on `list`.
3. **Terminal State Locking**: Once a `CommitteeList` reaches `status == "Arquivada"`, non-admin updates are blocked; admins retain override access.
4. **Admin Governance**: Only verified administrators (`isAdmin()`) can create/update/delete `/senai_courses`, `/data_sources`, `/import_batches`, and `/comites_2027_versions`, enforcing that CBO validation status (`Validado`) and institutional loads cannot be forged by regular users.
5. **Temporal & Volumetric Integrity**: All `createdAt`/`updatedAt` timestamps must match `request.time`. All strings enforce strict `.size()` limits, all arrays enforce strict `.size()` bounds, and all document IDs enforce `isValidId()`.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Self-Privilege Escalation (User Create)**: Non-admin creates `/users/attacker` with `role: "admin"`.
2. **Role Tampering (User Update)**: Non-admin updates `/users/u1` changing `role` from `"analista"` to `"admin"`.
3. **PII Cross-Read**: User `u1` attempts `get` on `/users/u2`.
4. **Identity Spoofing (Committee List)**: User `u1` creates `/committee_lists/l1` with `ownerId: "u2"`.
5. **Shadow Field Injection**: User `u1` creates `/committee_lists/l1` including extra field `isOfficial: true`.
6. **Unverified Email Admin Spoof**: Attacker token has admin email string with `email_verified: false`.
7. **ID Poisoning**: User attempts to write `/committee_lists/invalid id with spaces and $$$`.
8. **Array Overflow / Denial of Wallet**: User submits `companies` array with > 100 items or `name` > 120 chars.
9. **Client Timestamp Forgery**: User submits a client-fabricated `createdAt` not equal to `request.time`.
10. **Non-Admin Course Validation Bypass**: Non-admin attempts to update `/senai_courses/c1` to mark a CBO as `Validado`.
11. **Terminal State Mutation**: Non-admin attempts to edit a `CommitteeList` whose existing `status` is `"Arquivada"`.
12. **Unscoped List Scraping**: Non-admin queries `/committee_lists` without scoping to `ownerId == request.auth.uid`.
