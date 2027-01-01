# FORM — your iPhone fitness & nutrition app

You only need this one project. It contains a working web app, a Supabase database setup script, and the Vercel configuration. No coding, package installation or paid food database is required to get started.

## 1. Download, unzip and upload to GitHub

1. Download the ZIP from ChatGPT.
2. On your Mac, double-click it in Finder to extract the contents.
3. Go to https://github.com/new. Create a private repository named `form-fitness` if you do not already have one. If GitHub asks whether to initialize a README, you can choose yes.
4. Open your repository. Choose **Add file → Upload files** (or GitHub's link to upload existing files in an empty repository).
5. Open the extracted folder. Drag the contents inside it (including the entire `public` folder, the `supabase` folder, `vercel.json`, and `START-HERE.md`) into the GitHub uploader. Do not upload the ZIP itself. Keep the folders intact.
6. Choose **Commit changes**. At the top level of the repository, you should see:

       public/
         index.html
         app.js
         core.js
         style.css
         manifest.webmanifest
         sw.js
         icons/
       supabase/
         setup.sql
       vercel.json
       START-HERE.md
       package.json
       tests/

If you upload an extra outer folder accidentally, either move its contents to the repository root or choose that outer folder as the Vercel Root Directory.

## 2. Publish with Vercel (you can do this before Supabase)

1. Sign in at https://vercel.com/ with your GitHub account.
2. Choose **Add New → Project** and import `form-fitness`. Grant Vercel access to the private repository if prompted.
3. Use the **Other** framework preset (this is a plain static web app). Root Directory: the repository root containing `vercel.json`.
4. The included `vercel.json` specifies the `public` output directory. Leave settings as configured by the file. If Vercel asks for build settings manually, use Build Command `echo "Static FORM app"` and Output Directory `public`. No environment variables or dependencies are needed.
5. Click **Deploy**. Once it finishes, open the assigned `https://…vercel.app` URL.

You can already use the app! It saves entries in the browser on that device. Without the optional cloud setup, deleting website data removes those entries. A private GitHub repository does not automatically make a Vercel website private. The source is safe to serve publicly because this package has no personal records or secret credentials embedded. Your actual cloud data is only accessible through your authenticated Supabase account. Avoid using a shared phone/browser.

## 3. Create the Supabase database and your personal account

1. Sign in to https://supabase.com/dashboard and create a new project. Pick a project name (e.g. FORM), region, and strong database password. Save the database password privately; you will not enter it in FORM.
2. In the project, open **SQL Editor → New query**.
3. On your Mac, open the file `supabase/setup.sql` in TextEdit or a code editor. Copy the entire SQL code into the editor and click **Run**.
4. Open **Authentication → Users**, then add/create a user with your own email and a strong password. Confirm the email in the dashboard if offered. Make sure email/password sign-in is enabled. For a personal app, disable public sign-ups in Authentication settings if you don't want other people creating accounts. This app does not expose a signup form.
5. Find your project's **Project URL** and **publishable key** in the Connect dialog or project API settings. You'll see a key beginning with `sb_publishable_`. A legacy anon public key also works if still available. Never copy a service-role key, secret key, or database password into the app.
6. Open your Vercel site. Go to **Settings → Private cloud backup**, paste the project URL and publishable key, then click **Save connection**.
7. Sign in with the email/password for the user that you created in step 4. Click **Back up to cloud** to upload this device's records. On a second device, enter the same project URL and key, sign in, and select **Restore from cloud**.

Supabase uses a per-user row-level security policy in the supplied SQL. The publishable key is intended for the browser, but the policies and authentication are essential. The Cloud Backup feature uses a revision number to detect conflicts; it asks before replacing an existing snapshot. It is a manual snapshot backup, not a continuously synced multi-device database. Always restore/check the newest backup before logging on another device; export JSON if you need to preserve both copies. Sign-in is kept in memory and expires on refresh or after the session expires; sign in again when needed. Local records remain on a device after signing out. Use one trusted device and keep a backup.

## 4. Add FORM to your iPhone home screen

1. On your iPhone, open the deployed Vercel URL in Safari.
2. Use the Share button, then choose **Add to Home Screen** (you may need to scroll the share sheet).
3. Use **Open as Web App** if offered, and tap Add.
4. Open FORM from its new icon and test entering a set. Depending on iOS, browser and installed web-app storage might be separate, so set up cloud backup from the installed app if needed and restore your data there.

## 5. Using FORM

- **Today:** date selector, weekly training schedule, manual steps and sleep debt, nutrition totals.
- **Training:** Monday glutes + legs, Tuesday arms, Thursday back + triceps, Friday glutes + hamstrings. Five exercises per day; three sets each. Mark the workout complete after logging. Previous sets and a sensible progression prompt appear when logging on a later date. Log a zero weight for bodyweight exercises. Be consistent about logging per-dumbbell weight. Set lb or kg under Settings (existing workouts retain their recorded unit).
- **Nutrition:** enter individual foods by amount eaten in grams and nutrition per 100 g (use packaging or a reliable food database). Blank macro values are treated as zero, so fill the values you know. Save recurring foods for later. The diary displays kcal, protein, carbs, fat and fiber, and weekly averages across days with entries. No calorie restriction or fat-loss target is enforced.
- **Recipes:** paste an Instagram or website link, manually enter the ingredients, grams and nutrition per 100 g, add the recipe's serving count, and optionally paste directions/notes. FORM calculates total recipe nutrition and per-serving macros; log a fractional or multiple serving into a selected meal. Automatic ingredient extraction, screenshot OCR and food database search are not included.
- **Progress:** choose any exercise and compare the most recent six sessions, including working weights and reps. Use the Settings page to set the Monday of your six-week block. Optional body weight can be entered in the activity dialog; there is no automatic weight-loss prediction or deficit-to-fat-loss conversion.
- **Connections:** WHOOP steps and sleep debt are manual in this version. MyFitnessPal and WHOOP are not connected. Automated provider integrations need authorized API access and a secure backend; do not paste API secrets in this frontend. The app does not collect recovery or adjust training automatically.
- **Backup:** Settings has Export JSON and Import JSON for manual backups, plus optional authenticated Supabase backup/restore. Export JSON before switching devices or clearing local data.

## For someone comfortable with a terminal

From the extracted project directory, run:

    python3 -m http.server 8000 --directory public

Then visit http://localhost:8000. Use a local HTTP server rather than opening index.html directly, because the app uses JavaScript modules. Node core tests can be run with `npm test` (no installation required; Node 18+).

The site has no build dependencies. On Vercel it serves only the public folder. The SQL and documentation are not part of the deployed app. The app uses native web technologies, with a home-screen manifest and offline shell cache after a successful HTTPS visit. Internet is required for cloud operations. Browser storage is not durable archival storage.

## Official setup references

- Supabase public versus secret API keys: https://supabase.com/docs/guides/getting-started/api-keys
- Supabase securing data: https://supabase.com/docs/guides/database/secure-data
- Vercel Git deployment: https://vercel.com/docs/git
- Vercel build settings: https://vercel.com/docs/builds/configure-a-build

## Version 1 scope

This is an independent, deployable starter app customized for your requested training and nutrition workflow. It has a local-first journal, not fully managed cloud sync. Food calculations reflect the ingredient data you enter and are estimates, not laboratory measurements. It is not a medical or nutrition treatment tool. This package contains no real user data, secrets, paid-service access, or simulated provider data. Live Supabase and Vercel setup must be completed with your own accounts.
