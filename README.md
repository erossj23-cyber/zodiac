# Destiny Code

A dark, mystical birth-profile website built with React, TypeScript, Vite and Supabase.

## Current MVP
- Birth profile form (name, date, optional time, birthplace)
- Western Sun sign, Life Path, Birthday Number, Personal Year and symbolic Major Arcana archetype
- Overview, Numbers, Cycles, and Reflection report sections
- Local browser saves for demo use
- Supabase email/password authentication and per-user private reading inserts
- Supabase Row Level Security schema in `supabase/schema.sql`

## Run locally
1. Install Node.js 20 or newer.
2. Clone this repository.
3. Run `npm install`.
4. Copy `.env.example` to `.env.local`.
5. Run `npm run dev`.

## Enable private accounts and cloud saves
1. Create a Supabase project.
2. In Supabase SQL Editor, run the contents of `supabase/schema.sql`.
3. Copy the Project URL and anon/publishable key into `.env.local` as `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
4. Restart the Vite dev server.

Never put a Supabase service-role key in a browser app or commit secrets to GitHub. The anon/publishable key is intended for client use when Row Level Security is correctly configured.

## Important accuracy note
This is an early symbolic-reading MVP, not a complete astrological chart engine. It currently calculates only a basic Sun-sign estimate and date-based numerology. It does **not** calculate Moon sign, Ascendant, houses, aspects, planetary positions, Chinese astrology or BaZi. Accurate chart calculations require birth time, location coordinates, time-zone handling and a reliable ephemeris. The text is for reflection and entertainment, not scientific prediction or professional advice.

## Next milestones
- Add saved-reading retrieval and delete controls
- Add full chart engine (Moon, Rising, houses, aspects) with timezone-aware birth data
- Expand report sections and interpretation library
- Add account settings, password reset and privacy/export controls
- Add tests for date boundaries and numerology calculations

## Deploy with your existing Cloudflare account

This project is a Vite static site and is compatible with **Cloudflare Pages**.

1. Sign in to your existing Cloudflare dashboard.
2. Open **Workers & Pages** → **Create application** → **Pages** → **Connect to Git**.
3. Select the GitHub repository `erossj23-cyber/zodiac`.
4. Use these build settings:
   - Production branch: `main`
   - Framework preset: `Vite`
   - Build command: `npm run build`
   - Build output directory: `dist`
5. Select **Save and Deploy**. Cloudflare Pages will build and publish the site, then automatically redeploy when new commits are pushed to `main`.

No Cloudflare API token or secret is needed in this repository for the Git-connected Pages setup. Add the Supabase client values later under the Pages project's **Settings → Variables and Secrets** (names: `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`), then trigger a new deployment. Do not add service-role keys to Pages build variables or browser code.
