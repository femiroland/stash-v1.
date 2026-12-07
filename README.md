# STASH — Money, with intention.

STASH is a minimalist personal finance and investment dashboard concept. **All figures are simulated demo data.** It is not connected to any bank or brokerage account and offers no financial advice.

**Front end only:** STASH is a static site with no backend, accounts, APIs or bank connections. A landing page at `/` states the purpose and opens the dashboard.

## Features
- Overview: net worth, 1W–ALL interactive chart, income/expense stats, allocation, activity summary, recent transactions
- Portfolio: simulated stocks, ETFs, crypto and cash with search, sorting and filtering
- Analytics: income vs expenses, spending trend and categories, net worth progression, holding returns, allocation
- Transactions: search, type and date filters; add, edit, delete
- Watchlist: add and remove simulated assets
- Budget: create, edit and delete categories with progress bars
- Settings: profile name, currency (USD, EUR, GBP, NGN at fixed demo rates), theme, reset demo data
- Responsive layout with sidebar on desktop and bottom navigation on mobile

## Technologies
HTML5, CSS3, vanilla JavaScript, Chart.js 4.4.1 (cdnjs), Inter (Google Fonts), LocalStorage.

## Structure
```
index.html        markup and dialog
css/styles.css    design tokens and styles
js/config.js      currencies, categories, simulated holdings and market data
js/app.js         state, views, charts, events
vercel.json       static hosting config
```

## Run locally
Open `index.html` in a browser, or serve the folder: `npx serve .` (an internet connection is needed for Chart.js and the font).

## Deploy to Vercel
Push the folder to a Git repo and import it in Vercel with the "Other" framework preset, no build command and no output directory. Or run `npx vercel --prod` in this folder.

## Demo-data disclaimer
Balances, holdings, prices and transactions are generated locally for demonstration. Use Settings → Reset demo data to restore the defaults.
