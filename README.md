# SpendWise - Student Expense Tracker

A small web app that helps students record income and expenses, see where their money goes, and stay inside a monthly budget. Built for the Software Construction and Development (SCD) course.

No backend, no build step, no dependencies. Data is stored in the browser (`localStorage`).

## Features
- Add and delete income / expense transactions (with validation)
- Filter by month
- Summary: income, expenses, balance
- Spending breakdown by category
- Monthly budget with ok / warning (80%) / over-budget status

## Run locally
ES modules need an HTTP server (opening `index.html` directly will not work):

```bash
npm start        # runs: npx serve .
```

## Run the tests
Requires Node 20+. No packages to install.

```bash
npm test
```

## Deploy
**Vercel:** push to GitHub -> Vercel -> *Add New Project* -> import the repo -> Framework Preset **Other**, leave Build Command empty and Output Directory as the root -> Deploy.

**GitHub Pages (alternative):** repo *Settings -> Pages -> Deploy from branch -> main / root*.

GitHub Actions (`.github/workflows/ci.yml`) runs the tests on every push.

## Project structure
```
index.html              page markup
css/style.css           styles
js/
  main.js               composition root: wires classes together, handles events
  config/constants.js   currency, categories, limits
  models/Transaction.js entity + validation rules
  repositories/         read/write localStorage (no business logic)
  services/             business logic (transactions, reports, budget)
  ui/render.js          DOM rendering only
  utils/money.js        rounding + currency formatting
tests/                  unit tests (node:test)
docs/REPORT.md          project report with diagrams
docs/NOTES.md           short study notes
```

## Change the currency
Edit `CURRENCY` and `LOCALE` in `js/config/constants.js`.
