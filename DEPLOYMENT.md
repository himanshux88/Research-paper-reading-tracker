# Deployment Guide: Research Paper Tracker

This guide explains how to deploy your Next.js application with a production-ready database.

## Prerequisites
1.  **GitHub Account**: To host your code.
2.  **Vercel Account**: For automated deployment and hosting.
3.  **Supabase or Neon Account**: For a hosted PostgreSQL database (Prisma requires a hosted DB for production).

---

## Step 1: Push to GitHub

1.  Initialize a git repository if you haven't already:
    ```bash
    git init
    git add .
    git commit -m "initial commit"
    ```
2.  Create a new repository on GitHub.
3.  Link and push your code:
    ```bash
    git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
    git branch -M main
    git push -u origin main
    ```

---

## Step 2: Set Up a Hosted Database

Since you are using `npx prisma dev` locally, you need a live database for production.

### Option A: Supabase (Recommended)
1.  Create a project on [Supabase.com](https://supabase.com).
2.  Go to **Project Settings > Database**.
3.  Copy the **Connection String (Transaction Pooler Mode - Port 6543)**. It should look like: `postgres://[user].[project-ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres?pgbouncer=true`

> [!IMPORTANT]
> **Password Encoding**: If your password contains special characters like `@`, `#`, or `$`, you **must** URL-encode them in the connection string (e.g., `@` becomes `%40`).
>
> **Pooling**: For Vercel (Serverless), always use the **Transaction Pooler (Port 6543)** instead of the direct port (5432) to prevent "Can't reach database" errors.

### Option B: Neon
1.  Create a project on [Neon.tech](https://neon.tech).
2.  Copy the **Connection String** from the dashboard.

---

## Step 3: Deploy to Vercel

1.  Log in to [Vercel](https://vercel.com) and click **"New Project"**.
2.  Import your GitHub repository.
3.  In the **Environment Variables** section, add the following:
    - `DATABASE_URL`: Paste your connection string from Step 2.
    - `DIRECT_URL`: (Recommended for Supabase) Paste the direct connection string (port 5432).
4.  Expand **Build and Output Settings** and ensure the Install Command is `npm install` and the Build Command is:
    ```bash
    npx prisma generate && next build
    ```
5.  Click **Deploy**.

---

## Step 4: Sync Your Database

Once Vercel finishes the build, you need to push your table structure to the new live database.

1.  In your local terminal, temporarily point your `.env` to the new production database URL.
2.  Run:
    ```bash
    npx prisma db push
    ```

**Your app is now live!** Vercel will automatically redeploy whenever you push changes to your GitHub main branch.
