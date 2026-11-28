# SpendWise

A Bangla-first expense tracker for Bangladesh taka (BDT). Built from scratch as a static portfolio project with HTML, CSS, and plain JavaScript. No account, backend, API key, build step, or package install.

## Live demo

https://mirazahmadsazim.github.io/spendwise-expense-dashboard/

## What it does

- Add, edit, and delete expenses with a date and a spending category.
- Enter amounts in Bangla or English digits. Amounts are stored as integer poisha to avoid rounding errors.
- See a monthly total, transaction count, top category, and category breakdown.
- Search and filter the monthly list, then export those visible transactions as a UTF-8 CSV.
- Try synthetic data via **নমুনা দেখুন**. Changes made in demo mode do not affect your own records.

## Data and limitations

Real expense data stays in the current browser profile and site origin using localStorage. It is not embedded in the source code, sent to a server, or synced across devices. A local preview and a live deployment have separate storage. Clearing site data or using a temporary browser session can remove records. Export CSV before clearing data; this version has no CSV import. Don't upload your own exports to a public repo.

## Development

`ledger.js` holds testable data and CSV functions; `app.js` handles the interface and browser storage. Run the data tests with Node.js 18 or newer:

```sh
node --test tests/ledger.test.cjs
```
