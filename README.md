# AniAfrik Groceries

A Vite + React + TypeScript storefront for an African online grocery shop focused on fresh ingredients and pantry staples.

## Stack
- Vite + React + TypeScript
- Tailwind CSS + shadcn/ui
- Supabase (products, orders, auth)

## Run locally
- npm install
- npm run dev

## Environment variables
Create a `.env` file (not committed) with:
- VITE_SUPABASE_URL
- VITE_SUPABASE_PUBLISHABLE_KEY

## Build
- npm run build
- npm run preview

## Deploy to Vercel
- Framework: Vite
- Build Command: npm run build
- Output Directory: dist
- Add the environment variables above in Vercel Project Settings.

This repo includes a `vercel.json` that enables SPA routing for react-router.
