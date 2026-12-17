# Campus Earn

Campus Earn is the student task and reward area of CampusOS.

## Student flow

1. Browse published tasks and review the description, reward and deadline.
2. Submit completed work and an optional proof URL.
3. Track the submission while an administrator reviews it.
4. Approved work is credited to the student's NGN wallet.
5. Request a withdrawal by entering a Nigerian bank name, account name, 10-digit account number and amount.
6. Track the withdrawal reference and status. A request can be cancelled while it remains in the requested state.

## Admin flow

- Publish or save draft tasks.
- Review submissions and approve or reject them.
- Approval credits the wallet in the same database transaction as the review.
- Mark withdrawal requests as processing.
- Confirm Paid only after the bank transfer has actually succeeded, or mark Failed to release the reserved funds.

## Financial safeguards

- The wallet is an append-only ledger; students cannot directly insert, update or delete ledger entries.
- Withdrawal requests reserve the amount atomically under a per-user transaction lock.
- Failed and cancelled withdrawals return reserved funds through a compensating ledger credit.
- Students can read only their own wallet, submissions and withdrawal records. Administrators can review operational records.
- Task submissions must be for published, open tasks. Capacity and deadline checks run in the database.
- No minimum withdrawal amount or withdrawal fee is currently imposed.
- Bank details are stored on the withdrawal record and protected by row-level security for the account owner and authorised CampusOS administrators. They are not application-layer encrypted; keep admin access tightly restricted.

## Release limitation

This release records requests and supports administrator-managed manual Nigerian bank transfers. It does not yet connect to Paystack, Flutterwave or another payout provider, and it must never show a request as paid before the actual transfer is confirmed. Automated bank payouts and bank-account name verification require a later payment-provider integration and compliance review.
