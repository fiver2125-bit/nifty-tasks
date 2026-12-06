# NIFTY TASKS Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Identity & Role Integrity**: Users may only register with `role` in `['worker', 'employer']` and `status == 'active'`. Only verified administrators (matching `/admins/{uid}` or verified bootstrap admin email) hold admin privileges.
2. **Wallet Ledger Protection**: No user can directly increment their own `balanceLkr`, `totalEarnedLkr`, or `totalWithdrawnLkr`. Wallets initialize at `0` LKR. Balance increases occur strictly through:
   - Atomic employer approval of a `pending` worker submission (`reward_<submissionId>` ledger entry + submission transition to `approved`).
   - Admin manual ledger adjustments / verified payout completions.
3. **Withdrawal Atomicity**: A worker requesting a withdrawal (`wd_<id>`) must atomically deduct `amountLkr` from `balanceLkr` into `pendingWithdrawalLkr` without exceeding `existing().balanceLkr`, and only an Admin may transition `withdrawals.status` from `pending` to `paid` or `rejected`.
4. **Prohibited Categories**: Tasks must belong strictly to `['website_testing', 'surveys', 'research', 'data_collection', 'content_review', 'genuine_feedback']`.
5. **Submission Integrity**: A worker cannot submit proof for their own task, cannot submit twice for the same task (`<taskId>__<workerId>`), and cannot alter `rewardLkr` from the parent task.
6. **PII Isolation**: User profiles (`/users/{userId}`), wallets (`/wallets/{userId}`), ledger entries, and withdrawal payout details are strictly readable only by the document owner or an Admin.

## 2. The "Dirty Dozen" Adversarial Payloads (Expected: PERMISSION_DENIED)
1. **Self-Admin Escalation**: Creating `/users/attacker` with `role: "admin"`.
2. **Wallet Self-Credit**: Updating `/wallets/attacker` to set `balanceLkr: 50000` without an atomic ledger entry.
3. **Fake Ledger Entry**: Creating `/ledgerEntries/fake_1` as a worker with `type: "task_reward"` and `amountLkr: 10000`.
4. **Shadow Field Injection**: Updating `/users/worker1` with extra ghost key `isVerifiedAdmin: true`.
5. **Prohibited Category Task**: Creating `/tasks/t1` with `category: "youtube_likes"`.
6. **Self-Submission Fraud**: Creating `/submissions/t1__emp1` where `workerId == employerId`.
7. **Reward Tampering on Submission**: Creating `/submissions/t1__w1` with `rewardLkr: 9999` when task `rewardLkr` is `150`.
8. **Employer Re-Approval Loop**: Updating an already `approved` submission back to `approved` to double-credit a worker.
9. **Overdraft Withdrawal**: Updating `/wallets/w1` with `balanceLkr: -500` during a withdrawal request.
10. **Worker Self-Approving Withdrawal**: Updating `/withdrawals/wd_1` `status` from `pending` to `paid` as the worker.
11. **PII Blanket List**: Listing `/users` or `/withdrawals` as a non-admin user without an owner filter.
12. **Unverified Timestamp Spoofing**: Creating `/tasks/t2` with a backdated `createdAt` timestamp instead of server `request.time`.
