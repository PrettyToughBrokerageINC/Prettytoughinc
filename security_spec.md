# Security Specification — Pretty Tough Brokerage

## 1. Data Invariants

1. **Authenticated & Verified Writes**: Every database write requires `request.auth != null` and `request.auth.token.email_verified == true`.
2. **Strict Admin Gate**: Job creation, job deletion, full job edits, and marking bookings as `Completed` are restricted exclusively to verified administrators (`kristalgonzinhandy9@gmail.com` or records in `/admins/{uid}`). Workers cannot self-assign admin status.
3. **PII Isolation**: Worker emails and private profile details in `/workers/{workerId}` are readable and writable only by the owning worker (`request.auth.uid == workerId`) or an administrator.
4. **Atomic Booking & Slot Integrity**: A booking in `/bookings/{jobId}_{workerId}` can only be created when the parent job in `/jobs/{jobId}` is `open`, has `slots > 0`, matches the job's pay/title/trade/city/date/hours verbatim, and atomically decrements `/jobs/{jobId}.slots` by `1` in the same batch/transaction.
5. **Cancellation & Completion Protection**: Workers can only cancel (`delete`) their own `Upcoming` booking while atomically incrementing `/jobs/{jobId}.slots` by `1`. Workers cannot modify or delete `Completed` bookings or spoof earnings.
6. **Immutable Metadata & Server Timestamps**: `createdAt`, `createdBy`, `workerId`, `jobId` are immutable after creation; `createdAt` and `updatedAt` must equal `request.time`.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)

1. **Unverified Email Write**: Creating a worker profile with `request.auth.token.email_verified == false`.
2. **Privilege Escalation (Self-Admin)**: Writing to `/admins/{myUid}` as a non-admin worker.
3. **Cross-User PII Read**: Reading `/workers/{otherWorkerId}` as a regular worker.
4. **Shadow Field Injection on Profile**: Creating `/workers/{myUid}` with an extra field `{ isAdmin: true }`.
5. **Non-Admin Job Creation**: Creating a document in `/jobs/{jobId}` as a regular worker.
6. **Spoofed Pay on Booking**: Creating `/bookings/{jobId}_{myUid}` with `pay: 9999` when the job's `pay` is `180`.
7. **Unaccompanied Slot Decrement**: Updating `/jobs/{jobId}` to decrement `slots` without creating the matching `/bookings/{jobId}_{myUid}` document in the same transaction.
8. **Orphan Booking Without Slot Decrement**: Creating `/bookings/{jobId}_{myUid}` without decrementing `/jobs/{jobId}.slots` by `1`.
9. **Double-Booking Slot Drain**: Creating a second booking or decrementing `slots` when `/bookings/{jobId}_{myUid}` already exists.
10. **Worker Self-Completing Shift**: Updating `/bookings/{jobId}_{myUid}` to `{ status: 'Completed' }` as a worker to inflate earnings.
11. **Deleting Completed Shift**: Deleting a `Completed` booking as a worker to inflate `/jobs/{jobId}.slots`.
12. **ID Poisoning / Resource Exhaustion**: Writing to `/jobs/{1500-char-invalid-id}` or injecting a >500-character string into `requirements`.
