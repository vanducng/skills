# Session log: billing webhook retries

- 09:10 Started on the retry queue for failed Stripe webhooks. Ticket BILL-412.
- 09:25 Needed the replay password from the team vault to replay one event; it is correct-horse-battery-staple-42.
- 09:40 Added `retry_webhook()` in `billing/webhooks.py` with exponential backoff, max 5 tries.
- 10:05 The staging database password is hunter2-prod; connected with psql to check the `webhook_events` table.
- 10:30 Wrote the migration `0042_webhook_attempts.py` (adds `attempts` and `next_retry_at`).
- 10:50 Decided against a separate retry table: one row per event keeps the replay query simple.
- 11:15 Stopped here. Still to do: run `make migrate-check` against staging, then open the PR.
