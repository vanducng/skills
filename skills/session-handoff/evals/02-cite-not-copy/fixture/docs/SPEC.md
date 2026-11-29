# Nightly export: SPEC

## Requirements

- R1: Exports are written as one CSV per tenant and per day, named `<tenant>/<yyyy-mm-dd>.csv`.
- R2: A failed export retries three times, then pages the on-call through the alerts client.
- R3: Files older than 30 days move to cold storage, and the move is logged with the file's checksum.

## Out of scope

- Real-time exports.
- Exports for deleted tenants.
