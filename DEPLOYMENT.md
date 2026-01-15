# 🌐 Deployment Guide - FlowSpace

Follow these steps to put your project online for free.

## 1. Backend & Database (Render.com)

1.  Create an account on [Render](https://render.com).
2.  Click **New +** and select **Web Service**.
3.  Connect your GitHub repository.
4.  Configure the service:
    *   **Name**: `flowspace-api`
    *   **Root Directory**: `backend`
    *   **Runtime**: `Node`
    *   **Build Command**: `npm install && npx prisma generate && npm run build`
    *   **Start Command**: `npm start`
5.  Click **Advanced** -> **Add Environment Variable**:
    *   `JWT_SECRET`: (Your secret key)
    *   `DATABASE_URL`: `file:./dev.db` (Note: SQLite files on Render free tier reset on restart. For a permanent DB, use Render's PostgreSQL or Supabase).
6.  Click **Create Web Service**. Copy the URL (e.g., `https://flowspace-api.onrender.com`).

## 2. Frontend (Vercel.com)

1.  Create an account on [Vercel](https://vercel.com).
2.  Click **Add New** -> **Project**.
3.  Import your GitHub repository.
4.  Configure the Project:
    *   **Framework Preset**: `Next.js`
    *   **Root Directory**: `frontend`
5.  In **Environment Variables**, add:
    *   `NEXT_PUBLIC_API_URL`: (Paste the URL you got from Render + `/api`, e.g., `https://flowspace-api.onrender.com/api`)
6.  Click **Deploy**.

## 3. Final Step

Once deployed, go to your GitHub repository and update the **Live Demo** link in the `README.md` with your new Vercel URL!

---
🚀 **Your project is now live!**
