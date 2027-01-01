# form-fitness
Personal weight loss and fitness app
# FORM Fitness — nutrition MVP

This is the first runnable React/Vite build for FORM. It includes a mobile-first nutrition diary, individual food entry, a saved food list, recipe builder, per-serving calculations, and weekly logging summaries.

## Run locally
1. Install Node.js (LTS).
2. In this folder run `npm install`.
3. Run `npm run dev`.
4. Open the local URL shown by Vite.

## Current limitations
- Data is stored in this browser's local storage. It is not yet synced across devices or protected by user accounts.
- Recipe URLs are saved as references. Automatic Instagram/website extraction is not connected; users can manually enter ingredient nutrition. A later server-side importer can parse accessible pages and provide a manual fallback for blocked content.
- Starter food values are reference estimates. Check package labels and actual portions.
- This nutrition MVP does not include the workout log, weight trend, WHOOP, MyFitnessPal, or Apple Health connections yet.

## Next production steps
1. Connect Supabase Auth and persist foods, recipes, recipe ingredients, and diary entries in Postgres.
2. Add server-side recipe import with URL validation, page metadata/schema.org extraction, and pasted-caption fallback. Do not scrape login-protected Instagram content.
3. Add serving/portion editing and custom food nutrient-per-100g support.
4. Deploy to Vercel and configure the PWA manifest/service worker for Add to Home Screen.
5. Add privacy/security review before storing personal nutrition data.

The app intentionally does not enforce a calorie target.
