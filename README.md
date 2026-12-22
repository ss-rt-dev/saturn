# Saturn

A modern X (Twitter) clone built with Next.js, Tailwind CSS, Prisma and NextAuth.

## Features

- Authentication – Register & Login with email/password (NextAuth + Credentials)
- Posts – Create posts (up to 280 characters)
- Home Feed – Timeline of all posts
- X-like UI – Dark mode, left sidebar, right trends panel, compose box
- Database – SQLite (dev) / easy switch to Postgres for production
- Vercel ready

## Tech Stack

- Framework: Next.js 15 (App Router)
- Styling: Tailwind CSS
- Database: Prisma + SQLite (or PostgreSQL)
- Auth: NextAuth.js
- Icons: Lucide React

## Getting Started

### 1. Clone

```bash
git clone https://github.com/ss-rt-dev/saturn.git
cd saturn
```

### 2. Install

```bash
npm install
```

### 3. Environment

```bash
cp .env.example .env
```

Default uses SQLite:

```
DATABASE_URL="file:./dev.db"
NEXTAUTH_SECRET="saturn-super-secret-key-change-in-production-2026"
NEXTAUTH_URL="http://localhost:3000"
```

### 4. Database

```bash
npx prisma db push
```

### 5. Run

```bash
npm run dev
```

Open http://localhost:3000

## Deploy on Vercel

1. Import the GitHub repo on vercel.com
2. Set env vars:
   - DATABASE_URL (Postgres recommended for production)
   - NEXTAUTH_SECRET
   - NEXTAUTH_URL
3. If using Postgres, change provider in prisma/schema.prisma to "postgresql"
4. Deploy

## License

MIT
