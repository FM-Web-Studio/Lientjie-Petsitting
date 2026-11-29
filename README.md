# Lientjie's Petsitting

Enquiry and review site for a pet-sitting service in Roodepoort. Services, gallery, about,
reviews and all site wording are editable from `/admin`.

Live at https://lientjie-petsitting.web.app

## One Firebase project, two sites

This site shares the Firebase project `lientjie-project` with the
[`Lientjie-Portfolio`](https://github.com/FM-Web-Studio/Lientjie-Portfolio) site.

- This repo owns `firestore.rules`, `storage.rules` and `firestore.indexes.json` for **both** sites.
  A rule change here can break the portfolio, so check its collections too.
- The Cloud Functions for both sites (`sendMessage`, `postReview`, `likePost` and the email
  notifications) live in the portfolio repo's `functions/` folder. See its `functions/README.md`
  for the spam checks, rate limits and App Check setup.
- Visitors never write to Firestore directly. Enquiries, reviews, comments and likes all go
  through those functions.

## Local development

```bash
cd frontend
npm install
npm run dev      # http://localhost:3000
npm run build    # writes frontend/dist
```

`frontend/.env` holds the Firebase web config and `FIREBASE_APPCHECK_SITE_KEY`. It is gitignored
and mirrored as GitHub Actions secrets. For App Check in local development, see the functions README.

## Deploys

Pushing to `main` builds the site and deploys hosting (`.github/workflows/deploy.yml`). The rules
and indexes are **not** deployed by the workflow; deploy them by hand after the functions and both
sites are live:

```bash
firebase deploy --only firestore:rules,firestore:indexes,storage --project lientjie-project
```

## Going live

### Before the next rules deploy (one time)

The rules now refuse public list queries that do not ask for at most 500 documents. Both sites
already send that limit, but the versions currently live do not. Deploy in this order:

1. Functions (portfolio repo), then this site and the portfolio site.
2. Wait about an hour, so no visitor still has the old pages cached.
3. Then deploy the rules and indexes (command above).

### Owner checklist (Firebase and Google Cloud consoles)

- **Budget alert**: Google Cloud console > Billing > Budgets & alerts. Add a small monthly budget
  for `lientjie-project` with email alerts at 50%, 90% and 100%. A budget only warns, it does not stop spending.
- **TTL policies**: `firestore.indexes.json` declares them for `portfolio_messages`, `petsitting_messages`,
  `postLikes` and `rateLimits` (field `expireAt`). After the indexes deploy, check Firestore > TTL lists all four.
- **App Check**: see the functions README. The functions enforce it in code. Leave Firestore and Storage
  unenforced: the portfolio only starts App Check on its contact page.
- **Business details**: the legal name, legal status, physical address, VAT status, payment and
  cancellation policy have defaults in `src/content/siteCopy.js`. Change them in Admin > Site
  Copy > Business details, and keep the phone and email under Contact details current.

### When the custom domain is ready

1. `frontend/src/content/seo.js`: set `SITE_URL` to the new address. Canonical links, the sitemap,
   robots.txt and link previews all follow from it.
2. Firebase console > Hosting: add the domain and make it the primary one. Set
   `lientjie-petsitting.web.app` and `lientjie-petsitting.firebaseapp.com` to redirect to it.
3. Portfolio repo, `functions/index.js`: add the domain to `CALLABLE.cors`, then redeploy the functions.
4. Google Cloud > Fraud Defense: add the domain to the reCAPTCHA Enterprise key.
5. Firebase console > Authentication > Settings > Authorised domains: add the domain (admin sign-in).
6. If the bucket's CORS rule lists the site origins, add the domain there too.

The Content-Security-Policy in `firebase.json` uses `'self'`, so it needs no change for a new
domain. Its `frame-ancestors` list is where a new address for the francois-portfolio showcase goes.
