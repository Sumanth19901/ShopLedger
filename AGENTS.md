# Repository Guidelines

## Project Structure & Module Organization

ShopLedger is a Node.js/Express POS, Khata ledger, inventory, and GST invoicing app. `server.js` starts the app and mounts API routers from `routes/`. Business logic lives in `lib/` (orders, inventory, pricing, tax, ledger, invoices, reports, coupons, dates, and persistence). `public/` contains the browser UI (`index.html`, `js/app.js`, `css/style.css`). `config.js` holds shop and tax settings; `data/db.json` is the local JSON store. `docs/architecture.svg` diagrams the main components and order flow. There is no test directory currently.

## Build, Test, and Development Commands

- `npm start` — run the Express server at the configured port (default `3000`).
- `npm test` — currently a placeholder that exits with “no test specified”; it does not run tests.
- `npm install` — install dependencies declared in `package.json` and locked in `package-lock.json`.

There is no build or lint script. Do not describe the placeholder test command as a passing test suite.

## Coding Style & Naming Conventions

Follow the existing CommonJS JavaScript style: two-space indentation, semicolons, single-quoted strings, and `var` declarations. Use lower camel case for functions and variables, and descriptive file names such as `inventory.js` or `gst-reconciliation`. Keep route handling in `routes/` and reusable business rules in `lib/`; avoid duplicating calculations across routes and helpers. No formatter or linter is configured.

## Testing Guidelines

No test framework or coverage requirement is configured. For behavior changes, add focused tests when introducing a test setup; cover order validation, stock deduction/release, Khata reversals, and pricing/tax calculations. Until then, document any manual verification steps in the pull request.

## Commit & Pull Request Guidelines

Recent commits use short, lowercase descriptive subjects (for example, `customer khata credit ledger and order cancellation`); no strict prefix convention is evident. Keep commits focused. Pull requests should explain the behavior change, list verification performed, link related work when available, and include UI screenshots for visible changes.

## Security & Data Handling

Do not commit real credentials or customer data. `config.js` contains an admin key and shop details; use safe local values when developing. Treat `data/db.json` as operational data and avoid overwriting it while testing. Persistence is a local JSON file, so changes to its structure should preserve existing records or include a clear migration plan.
