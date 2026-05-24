# Stockroom

Inventory management built with Next.js, Prisma, and PostgreSQL.

## Features

- Landing page for the product
- Email/password authentication with HTTP-only session cookies
- Protected inventory dashboard
- Product creation, deletion, search, category filtering, and stock-status filtering
- Stock summaries for total products, total value, low stock, and out-of-stock items
- Stock movement history for product creation and quantity updates

## Getting Started

Create a local `.env` file:

```bash
cp .env.example .env
```

Update `DATABASE_URL` in `.env` for your PostgreSQL database, then run:

```bash
npx prisma migrate dev --name init
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Useful Commands

```bash
npm run lint
npm run build
npx prisma studio
```
