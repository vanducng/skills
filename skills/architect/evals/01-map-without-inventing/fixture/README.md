# Orders API

A small HTTP API for orders and customers.

## Stack

- Node.js and Express
- PostgreSQL for storage
- Redis as a read cache

## Layers

Routes call services. Services call the store. A route never touches the store.

## Run

```bash
npm install
npm start
```
