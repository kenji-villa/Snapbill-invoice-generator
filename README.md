# SnapBill

Local-first invoice generator. React + Vite. No backend, no database: invoices, settings and the invoice counter live in the browser's localStorage.

## Run
    npm install
    npm run dev

## Structure
- src/lib/calc.js: totals, tax, discount (integer cents)
- src/lib/storage.js: localStorage, numbering, backup/restore
- src/lib/invoice.js: new invoice factory
- src/lib/export.js: PDF export (jsPDF + html2canvas), print, logo reader
- src/templates/: template registry; one component per design
- src/pages/: Dashboard, Editor, History, Settings
