# Expense Tracker

A client-side personal finance dashboard built with HTML, CSS, vanilla JavaScript, and Chart.js for tracking transactions, setting category budgets, and visualizing spending trends in the browser.

**Live Demo:** [https://rishav-raj-genx.github.io/Expense-Tracker/](https://rishav-raj-genx.github.io/Expense-Tracker/)

## Features

- **Category Budgets:** Create custom spending categories with optional budget limits, live progress bars, and `On Track` / `Over Budget` indicators. Deleting a custom category reassigns existing transactions to `Uncategorized`.
- **Expense CRUD:** Add, edit, and delete transactions with descriptions, dollar amounts, local calendar dates, and category assignments.
- **Search & Category Filtering:** Filter the transaction table live by description text or category.
- **Monthly Summary Metrics:** Displays current-month total spent, transaction count, average expense amount, and remaining combined budget.
- **Chart.js Visualizations:** Renders a current-month spending breakdown doughnut chart and a trailing 6-month spending bar chart.
- **Browser Persistence:** Stores categories and expenses locally in `localStorage`.

## Tech Stack

- HTML5, CSS3 (responsive grid & scrollable transaction table)
- Vanilla JavaScript (`ES6+`, `localStorage`, DOM APIs)
- [Chart.js](https://www.chartjs.org/) (loaded via jsDelivr CDN)

## Project Structure

```text
Expense-Tracker/
├── index.html   # Layout, forms, summary grid, and chart canvases
├── styles.css   # Dark theme, responsive grid, and table wrapper styles
├── script.js    # State management, localStorage persistence, DOM rendering, and charts
└── LICENSE      # MIT License
```

## Running Locally

No build step or backend server is required. Serve the repository directory over HTTP to test locally:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080` in your browser.

## Limitations

- Data is stored per browser in `localStorage` without backend sync, multi-currency conversion, or CSV import/export.
- Charts require internet access to load Chart.js from the jsDelivr CDN; transaction management still functions offline if Chart.js is unavailable.
- No automated test suite is configured; functionality is verified manually in the browser.

## License

Licensed under the [MIT License](LICENSE).
