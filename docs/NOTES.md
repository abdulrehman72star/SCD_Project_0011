# SpendWise - Quick Notes

## What is it?
A student expense tracker. Add income and expenses, see totals and a category breakdown, and set a monthly budget that warns you when you are close to or over it.

## Why this project?
Students often run out of money before the month ends because they do not track spending. A simple tracker makes the problem visible.

## Tech
HTML + CSS + JavaScript (ES modules). Data in `localStorage`. Tests with Node's built-in `node:test`. Hosted as a static site (Vercel / GitHub Pages). No backend, so there is nothing to configure.

## The 3 layers (most important idea)
| Layer | Folder | Job | Must NOT |
|---|---|---|---|
| UI | `js/ui`, `main.js` | Show data, read user input | contain business rules |
| Service | `js/services` | Business logic (rules, totals, budget status) | touch the DOM or localStorage |
| Repository | `js/repositories` | Save and load data | contain business rules |

The model (`js/models/Transaction.js`) holds the entity and its validation.

## How data flows when you add a transaction
Form -> `main.js` -> `TransactionService.add()` -> `createTransaction()` validates -> `TransactionRepository.add()` saves -> screen refreshes.

## Design ideas used (be ready to explain)
- **Separation of concerns** - each folder has one job.
- **Dependency injection** - services receive their repository in the constructor; `main.js` is the only place that creates real objects. That is why tests can pass a fake in-memory storage.
- **Single Responsibility** - one class/module, one reason to change.
- **Immutability** - a validated Transaction is frozen.
- **Fail safe** - corrupted saved data is treated as empty instead of crashing.
- **Security** - UI text is set with `textContent`, so user input cannot inject HTML.
- **No magic numbers** - categories, warning ratio (80%), limits live in `constants.js`.

## Business rules
- Amount must be a number > 0 (rounded to 2 decimals)
- Category must match the type (income vs expense)
- Date must be a real calendar date
- Description max 80 characters
- Budget warning at 80% of the limit, "over" above 100%

## Diagrams (all in docs/REPORT.md)
Use case, class, activity, sequence, DFD (level 0 and 1), ERD.

## Likely viva questions
1. *Why a repository?* To separate storage from logic; storage can change (e.g. to a database) without touching services.
2. *How did you test without a browser?* Services and repositories do not use the DOM; tests inject an in-memory storage.
3. *Why no backend?* Keeps the project simple and deployable on static hosting; trade-off is data lives only in one browser.
4. *Future work?* Cloud sync, login, CSV export, charts, edit transaction.

## Commands
- `npm start` - run locally
- `npm test` - run 16 unit tests
