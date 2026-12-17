# MA4 Photography — Backblaze B2 cloud edition

This edition merges the original Backblaze B2 API into the Home Video Fixed website. The editorial homepage, fixed bundled video and poster, gallery design, packages, booking, footer and animations are retained. This version replaces browser-local gallery and review persistence with a private B2 bucket and a Vercel API. No separate database is required. Visible tabs poll approximately every 10 seconds; changes are not pushed via WebSockets.

## 1. Create your Backblaze bucket

1. Go to https://secure.backblaze.com/ and sign up/sign in; enable B2 Cloud Storage.
2. B2 Cloud Storage > Buckets > Create a Bucket. Enter a globally unique name such as `ma4-photography-yourname`, select **Private**, leave Object Lock disabled. Do not make this bucket public: it also holds private admin data. Choose encryption if desired.
3. Copy Bucket Name, Bucket ID, and S3 Endpoint (e.g. `s3.us-west-004.backblazeb2.com`; use YOUR endpoint). Use a dedicated bucket, not a bucket with unrelated files.
4. Bucket > Lifecycle Settings > Keep only the last version of each file. This removes old revisions according to B2's lifecycle schedule, not immediately. The delete action in this app explicitly deletes all versions of the selected object.
5. Application Keys > Add a New Application Key. Name `ma4-vercel`, restrict access to this bucket, Read and Write, no prefix restriction. Save `keyID` and `applicationKey` (secret is shown once). Do not use the master key in Vercel. The key needs listFiles, readFiles, writeFiles, deleteFiles. If available, enable list all bucket names for S3 tooling compatibility.

## 2. CORS: allow browser uploads

The included `cors.json` allows the existing custom domain, the known production Vercel domain and localhost ports 5173/3000. Edit the origins if your actual domain differs (no trailing slash). CORS does not make the private bucket public. Do not enable public bucket access.

Install AWS CLI v2 for Windows: https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html . Open a fresh PowerShell terminal in the project folder. Configure a **separate** setup-only Backblaze key authorized to write bucket settings (or a master application key, only locally), then run:

```powershell
aws configure --profile ma4-b2-setup
```

AWS Access Key ID = B2 setup keyID; Secret Access Key = B2 setup applicationKey; Default region = region from your S3 endpoint (e.g. us-west-004); output = json.

```powershell
aws s3api put-bucket-cors --bucket YOUR_BUCKET --cors-configuration file://cors.json --endpoint-url https://s3.YOUR_REGION.backblazeb2.com --profile ma4-b2-setup
aws s3api get-bucket-cors --bucket YOUR_BUCKET --endpoint-url https://s3.YOUR_REGION.backblazeb2.com --profile ma4-b2-setup
```

Replace YOUR_BUCKET and YOUR_REGION. If AWS CLI rejects checksums with B2, set `$env:AWS_REQUEST_CHECKSUM_CALCULATION='WHEN_REQUIRED'` and retry. If permission denied, use a setup key with writeBuckets permission. Remove/revoke temporary setup credentials when done. Alternatively, in a Backblaze console that supports custom S3 CORS rules, set those same origins, GET/HEAD/PUT and content-type/range/content-length. Never use a public bucket to fix CORS.

## 3. VS Code (Windows)

Install Node.js 22 LTS or newer supported by Vite, Git, and VS Code. Extract ZIP, open the folder containing package.json (not its parent).

```powershell
node -v
npm -v
npm ci
Copy-Item .env.example .env.local
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Open `.env.local` in VS Code and fill all seven values; copy the generated random string into SESSION_SECRET. ADMIN_PASSKEY must be at least 12 characters and unique. The actual values are not in the ZIP. All credential names are server-only: **never prefix with VITE_**. `.gitignore` excludes `.env.local`. Never paste secrets into public code or chat.

```dotenv
B2_KEY_ID=your_runtime_key_id
B2_APPLICATION_KEY=your_runtime_application_key
B2_BUCKET=your_bucket_name
B2_BUCKET_ID=your_bucket_id
B2_ENDPOINT=https://s3.your-region.backblazeb2.com
ADMIN_PASSKEY=your_own_strong_passkey
SESSION_SECRET=your_generated_64_hex_characters
```

```powershell
npm test
npm run dev
```

Open http://localhost:5173 and http://localhost:5173/admin. This local dev server uses the same B2 API as deployment. Local testing writes real data into the configured bucket; use a separate test bucket if needed. `npm run build` builds the production frontend; static `npm run preview` cannot run the API.

## 4. GitHub: update existing repository without deleting history

Clone the existing repository into a separate folder first:

```powershell
git clone https://github.com/keeran-personal/MA4Photography.git MA4-live
cd MA4-live
git status
```

Copy the contents of this extracted project over the clone (including hidden `.gitignore` and `.env.example`), excluding `.git`, `.env.local`, node_modules and dist. Replace matching files. Remove the old `tests/local-storage.test.js` and `src/lib/db.js` if they still exist. Inspect git status. Do not force push.

```powershell
git add .
git diff --cached --stat
git status
git commit -m "Connect MA4 Photography to Backblaze B2 cloud storage"
git push origin main
```

If this repo uses a different branch, use its actual branch. If you prefer a brand-new repo, create an empty repo on GitHub and use `git init`, `git branch -M main`, `git add .`, `git commit -m "Initial B2 cloud version"`, `git remote add origin YOUR_REPO_URL`, `git push -u origin main`. Never commit `.env.local`.

## 5. Vercel

MA4 is a business website. Vercel Hobby is intended for personal/non-commercial use only; use an eligible commercial hosting plan (such as Vercel Pro) and set spending controls. Backblaze's 10 GB free tier does not make hosting free.

1. Sign in at https://vercel.com/dashboard . Open the existing MA4 project if it is already connected to the repo; otherwise Add New > Project > Import the GitHub repo.
2. Root Directory: the directory containing `package.json` and `api/`. Framework: Vite; Install Command `npm ci`; Build Command `npm run build`; Output Directory `dist`; Node.js 22.x or newer compatible LTS.
3. Project Settings > Environment Variables: add the same seven names/values from `.env.local` in Production (and Preview/Development only if needed). Mark secrets sensitive where offered. Never use `VITE_` for these values. No other service or Supabase is needed.
4. Deploy, or if project already deployed, Deployments > latest deployment > Redeploy after adding environment variables. Future pushes to main normally deploy automatically.
5. Project Settings > Domains: confirm `ma4photography.in` and optionally `www.ma4photography.in` are attached; use the DNS records Vercel shows. If the existing domain works, do not change DNS. Add any new production hostname to cors.json and reapply CORS.
6. Open https://ma4photography.in/admin (or your actual Vercel deployment URL). Login using ADMIN_PASSKEY for first setup. Change it in the dashboard to a new unique password of at least 12 characters. The new scrypt hash is stored privately in B2, and previous sessions are invalidated. Changing ADMIN_PASSKEY in Vercel later will NOT override the saved password. For recovery, securely delete all versions of `private/passkey.json` via the B2 console, then redeploy with a new ADMIN_PASSKEY and SESSION_SECRET.

## 6. Verify

- Login from one device; upload a small JPG. Check the corresponding service page from another device after ~10 seconds. Repeat hero upload, reorder, delete and review post/delete. The original data is retained, with no transcoding. For videos, test a short MP4 first, then a large file. The browser uploads directly to B2, not through Vercel's function payload.
- Open the B2 bucket and confirm object prefixes `media/`, `reviews/`, `order/`, `private/` appear as you use the site. Never manually publish the private prefix.
- Upload progress appears; storage meter shows all listed stored file versions, warns at 9 GB and rejects a proposed upload above 9.5 GB. This is an application precheck, not an atomic hard cap: parallel uploads, replay of unexpired signed URLs, other apps and pending operations can exceed it. Use one admin uploader at a time and enable B2 account caps where available.
- If the former browser-local site has files/reviews, back them up/export from the old browser first. This version does not automatically import them; upload files and recreate reviews only with permission. Bundled service images and initial hero remain. Do not clear old browser data until backed up.

## 7. Costs, bandwidth and security

Backblaze pricing: https://www.backblaze.com/cloud-storage/pricing . First 10 GB storage is free under current pricing; direct downloads are free up to 3x average monthly storage and additional egress may be charged. The gallery uses direct signed B2 URLs, NOT a configured CDN. A 700 MB clip played fully by 50 people uses roughly 35 GB bandwidth. Use Backblaze Caps & Alerts to configure available storage/download caps and alerts, and monitor usage. Caps can interrupt service; they are not an unconditional zero-bill guarantee. CDN integration is not included: a private B2 bucket needs an authenticated edge integration, and CDN terms/large-file caching constraints must be reviewed before deploying one. Vercel has separate costs and usage limits.

Signed upload URLs last 15 minutes; GET URLs last 24 hours (rotated every six hours). Gallery media are intended to be publicly viewable, though the bucket itself is private. Only upload media you have permission to publish. Data in the admin/private prefix is never returned to the public. Session cookie is HttpOnly/SameSite/secure on deployed HTTPS. Basic throttles and review validation are present; rate limits are not globally atomic across Vercel instances. For high-traffic/untrusted use, add edge rate limiting, review moderation/CAPTCHA and durable atomic upload reservations. Per-category reorders are last writer wins. No WebSocket or database service is used. Polling stops on hidden public tabs.

## Troubleshooting

- `Cloud setup incomplete`: check all seven env vars, then restart local dev/redeploy Vercel.
- `Backblaze authorization failed`: check key ID, application key and endpoint/bucket.
- `Direct upload failed`: verify CORS PUT for the exact origin, content-type and length, signed URL clock, key write permissions and caps. Open browser DevTools Network and check preflight/PUT. A failed browser response may still have stored the object; refresh before retrying.
- `Cloud storage request failed`: check server logs and B2 caps/permissions. `npm run preview` only serves static frontend; use `npm run dev` or Vercel.
- `404 /admin`: ensure included vercel.json and static-pages build script are present; check deployment root.

## Merge validation

All five supplied cloud unit tests passed under Node.js 22.16.0. The Home Video Fixed assets and playback code were preserved without changes. The full Vite build could not be verified because the required npm packages were not available in the local cache and the online install did not complete. Live Backblaze upload, login and browser playback require your actual environment variables and CORS configuration. Existing IndexedDB data is not migrated automatically.
