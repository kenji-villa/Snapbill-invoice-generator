<div align="center">

<img src="docs/logo.png" alt="SnapBill logo" width="120" />

# SnapBill

**Create, print and export professional invoices straight from your browser.**
No account. No server. No database. Your data never leaves your device.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Deployed on Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-000000?logo=vercel&logoColor=white)
![Storage](https://img.shields.io/badge/Storage-localStorage-22123f)

[Live demo](https://snapbill-one.vercel.app/) · [Report a bug](../../issues) · [Request a feature](../../issues)

<img src="docs/screenshots/editor.png" alt="SnapBill invoice editor with live preview" width="880" />

</div>

---

## Overview

SnapBill is a front-end only invoice generator built with React and Vite. Fill in the form on the left, watch the invoice update live on the right, then print it or export it as a PDF. Everything (invoices, clients, catalog and settings) is stored locally in the browser, so it works without a backend and can be hosted on any static host.

## Features

**Invoicing**
- Automatic calculations: line totals, subtotal, discount (percent or fixed), VAT and grand total, computed in integer cents to avoid rounding errors
- Automatic invoice numbering with a configurable prefix (`INV-0001`, `INV-0002`, ...)
- Optional company logo (upload per invoice or save it once in Settings); nothing is shown if you don't upload one
- Amount in words, payment details, terms and notes
- USD and ETB (Ethiopian Birr) currency switch on every invoice
- Invoice status: draft, sent or paid, with overdue detection and highlighting

**Output**
- Three professionally designed A4 templates, switchable at any time
- Print with a dedicated print stylesheet
- One-click PDF export (multi-page when an invoice is long)

**Workflow**
- Save invoices and browse them in a searchable, filterable history
- Duplicate any invoice as a new draft with the next number
- Saved clients: pick a client instead of retyping their details
- Items catalog: save the services you bill often and add them in one click
- Backup and restore everything as a single JSON file

## Templates

| Beat | Horizon | Delta |
| :---: | :---: | :---: |
| <img src="docs/screenshots/beat.png" alt="Beat template" width="260" /> | <img src="docs/screenshots/horizon.png" alt="Horizon template" width="260" /> | <img src="docs/screenshots/delta.png" alt="Delta template" width="260" /> |
| Bold outlined title, navy and pink | Clean corporate layout with a navy table and swoosh footer | Soft green gradients with a sidebar layout |

## Tech stack

| Area | Choice |
| --- | --- |
| UI | React 19 |
| Build tool | Vite |
| Routing | React Router (hash routing, so it works on any static host) |
| PDF export | jsPDF + html2canvas |
| Storage | Browser `localStorage` |
| Fonts | Bricolage Grotesque and Figtree (bundled with Fontsource, works offline) |
| Linting | oxlint |
| Hosting | Vercel |

## Getting started

**Requirements:** Node.js `20.19+` or `22.12+` and npm.

```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/snapbill.git
cd snapbill

# 2. Install dependencies
npm install

# 3. Start the dev server
npm run dev
```

Then open the URL printed in the terminal (usually `http://localhost:5173`).

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server with hot reload |
| `npm run build` | Create an optimized production build in `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Lint the source with oxlint |

## How to use

1. Open **Settings** and enter your company details, default VAT rate, currency, payment details and terms. Optionally upload a logo.
2. Click **New invoice**, pick a template, choose a client (or type one) and add items.
3. Set the status, dates and currency, and optionally type the amount in words.
4. **Save invoice**, then **Print** or **Export PDF**.
5. Find old invoices under **History**, where you can search, filter by status, change status, duplicate or delete them.

## Your data and privacy

SnapBill has no backend. All data lives in your browser's `localStorage` under keys that start with `snapbill:`.

- Data is stored **per browser and per web address**. Invoices created on `localhost` will not appear on your deployed site, and vice versa.
- Clearing your browser's site data deletes your invoices. Use **Settings > Download backup** regularly, and **Restore backup** to move your data to another browser or device.

## Project structure

```
snapbill/
├── docs/                     # README assets (logo, screenshots)
├── public/                   # Favicon and touch icon
├── src/
│   ├── components/
│   │   └── InvoicePreview.jsx   # Scales the A4 page to fit the screen
│   ├── lib/
│   │   ├── calc.js              # Totals, VAT, discounts, currency formatting
│   │   ├── export.js            # PDF export, print, logo reader
│   │   ├── invoice.js           # Invoice factory, dates, status, duplicate
│   │   └── storage.js           # localStorage, numbering, clients, catalog, backup
│   ├── pages/                   # Dashboard, Editor, History, Clients, Catalog, Settings
│   ├── templates/               # One component and stylesheet per invoice design
│   │   └── index.js             # Template registry
│   ├── App.jsx                  # Layout and routes
│   ├── main.jsx                 # Entry point
│   └── index.css                # App-wide styles and print rules
├── index.html
├── vercel.json
└── vite.config.js
```

## Adding a template

Templates are plain React components that render a fixed-width A4 page (794 px wide).

1. Create `src/templates/MyTemplate.jsx` and `src/templates/mytemplate.css`. The component receives an `invoice` prop; use `calcInvoice(invoice)` and `formatMoney()` from `src/lib/calc.js` for the numbers.
2. Register it in `src/templates/index.js`:

   ```js
   import MyTemplate from './MyTemplate.jsx';

   export const templates = [
     // ...existing templates
     { id: 'mytemplate', name: 'My Template', component: MyTemplate },
   ];
   ```

3. It now appears in the editor's Template dropdown, and works with print and PDF export.

Tips for PDF-safe designs: avoid CSS `filter`, `-webkit-text-stroke` and `backdrop-filter`, because html2canvas can't render them. Inline SVG, gradients and text-shadow all export correctly.

## Deployment

SnapBill is a static site, so it deploys to Vercel with no configuration beyond the included `vercel.json`.

**Option 1: Git integration (recommended)**

1. Push the project to a GitHub repository.
2. In [Vercel](https://vercel.com/new), click **Add New > Project** and import the repository.
3. Vercel detects Vite automatically (build command `npm run build`, output directory `dist`). Click **Deploy**.
4. Every push to the main branch redeploys the site, and every pull request gets its own preview URL.

**Option 2: Vercel CLI**

```bash
npm install -g vercel
vercel          # first deploy (preview)
vercel --prod   # deploy to production
```

Because the app uses hash-based routing, no rewrite rules are needed. If you later switch to `BrowserRouter`, add a rewrite that sends all paths to `/index.html`.

## Known limitations

- Data is local to one browser; there is no sync between devices (use backup and restore).
- PDF export renders the invoice as an image, so text in the exported PDF is not selectable. For a text-based PDF, use **Print** and choose **Save as PDF**.
- Currencies are limited to USD and ETB, and switching currency changes the label only; amounts are not converted.
- The "amount in words" field is typed manually.

## Roadmap ideas

- Generate the amount in words automatically
- More currencies and an optional exchange rate
- Per-template accent colors
- Import clients and catalog from CSV

## Contributing

Issues and pull requests are welcome. For larger changes, please open an issue first to discuss what you would like to change.
