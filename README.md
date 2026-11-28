# SpendWise

A Bangla-first expense tracker for Bangladesh taka (BDT). Built from scratch as a static portfolio project with HTML, CSS, and plain JavaScript. No account, backend, API key, build step, or package install.

## What it does

- Add, edit, and delete expenses with a date and a spending category.
- Enter amounts in Bangla or English digits. Amounts are stored as integer poisha to avoid rounding errors.
- See a monthly total, transaction count, top category, and category breakdown.
- Search and filter the monthly list, then export those visible transactions as a UTF-8 CSV.
- Try synthetic data via **নমুনা দেখুন**. Changes made in demo mode do not affect your own records.

## Try it on Windows

Extract the ZIP. For a quick preview, open `index.html` in an up-to-date browser. Some browsers restrict or handle storage differently for local files. For reliable local persistence, open a terminal in the extracted folder and run this command if Python is installed:

```powershell
py -m http.server 8000 --bind 127.0.0.1
```

Open [http://127.0.0.1:8000](http://127.0.0.1:8000) in your browser. Press Ctrl+C in the terminal to stop the server. The deployed copy does not need Python.

## Publish with GitHub Pages

1. Create a GitHub repository such as `spendwise-expense-tracker`. Use a public repo if your GitHub plan only supports Pages from public repos.
2. Choose **Add file → Upload files** and upload the extracted contents, not the ZIP. Confirm `index.html` is in the repository root, then commit.
3. In **Settings → Pages**, choose **Deploy from a branch**, select your default branch (usually `main`) and **/(root)**, then save. Open the live URL shown in Pages after it deploys. See [GitHub's Pages documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).
4. Add the live URL to the repository's **About** section so visitors can find the demo.

## Data and limitations

Real expense data stays in the current browser profile and site origin using localStorage. It is not embedded in the source code, sent to a server, or synced across devices. A local preview and a live deployment have separate storage. Clearing site data or using a temporary browser session can remove records. Export CSV before clearing data; this version has no CSV import. Don't upload your own exports to a public repo.

## Development

`ledger.js` holds testable data and CSV functions; `app.js` handles the interface and browser storage. Run the data tests with Node.js 18 or newer:

```sh
node --test tests/ledger.test.cjs
```
