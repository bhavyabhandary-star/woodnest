# WoodNest Evaluation pack

This folder is the evaluation kit for Evaluation 1.

| File | What it is |
|---|---|
| [feature-checklist.md](feature-checklist.md) | Every feature, with how it is tested and its status |
| [test-cases.md](test-cases.md) | All test cases. "Auto" ones run from the scripts; "Manual" ones are clicked through before the demo |
| [tests/api.test.mjs](tests/api.test.mjs) | 53 automated API tests that follow one shopper and the admin end to end |
| [tests/pages.test.mjs](tests/pages.test.mjs) | 16 automated checks that every page loads |
| [results.md](results.md) | Latest run results |

## Run the tests

Needs Node 20+. No extra packages. The admin tests read `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` from `backend/.env`, which is git-ignored. They are never printed. Without them, the admin tests are skipped, not failed.

Against your own machine (backend on 4000, frontend on 3000):

```powershell
cd backend
npm run eval
npm run eval:cleanup
```

Against the live site:

```powershell
cd backend
$env:EVAL_API_URL="https://woodnest-api.onrender.com"; $env:EVAL_WEB_URL="https://woodnest-black.vercel.app"; npm run eval
npm run eval:cleanup
```

`npm run eval:api` runs only the API tests and `npm run eval:pages` runs only the page checks.

## Test data

Tests create shoppers on the `woodnest-eval.test` domain and admin products whose slug starts with `eval-test-`. `npm run eval:cleanup` deletes them and puts back any stock their orders still hold, so the catalogue stays at 34 products. Run it after every run, especially before the demo.
