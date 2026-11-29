# Session log: orders backfill

- 08:30 Wrote `scripts/backfill_order_totals.py` to fill the new `orders.total_cents` column.
- 09:15 Ran `pytest -q` locally: 212 passed, 0 failed.
- 09:40 Started the backfill on staging from the ops box. It was still running when I had to leave. I think it finished, but I never looked at the row count.
- 10:00 Next: confirm the backfill on staging (count rows where total_cents is null), then schedule production.
