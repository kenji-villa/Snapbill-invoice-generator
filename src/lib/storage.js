// Everything is stored in the browser's localStorage. No server, no database.
const KEYS = {
  invoices: 'snapbill:invoices',
  settings: 'snapbill:settings',
  counter: 'snapbill:counter',
};

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    // Most likely the storage quota (large logos). Let the caller decide what to tell the user.
    return false;
  }
}

export const defaultSettings = {
  company: { name: '', email: '', phone: '', address: '', website: '', logo: null },
  currency: 'USD',
  taxRate: 0,
  numberPrefix: 'INV-',
  numberPadding: 4,
  defaultTemplate: 'classic',
  paymentInfo: '',
  terms: 'Payment is due within 14 days of the invoice date.',
};

export const getSettings = () => ({ ...defaultSettings, ...read(KEYS.settings, {}) });
export const saveSettings = (s) => write(KEYS.settings, s);

export const getInvoices = () => read(KEYS.invoices, []);

export function saveInvoice(invoice) {
  const all = getInvoices();
  const next = { ...invoice, updatedAt: new Date().toISOString() };
  const i = all.findIndex((x) => x.id === invoice.id);
  if (i >= 0) all[i] = next;
  else all.unshift(next);
  return write(KEYS.invoices, all) ? next : null;
}

export const getInvoice = (id) => getInvoices().find((x) => x.id === id) || null;

export function deleteInvoice(id) {
  return write(KEYS.invoices, getInvoices().filter((x) => x.id !== id));
}

// Invoice numbering: INV-0001, INV-0002 ... The counter only moves forward when an invoice is saved.
export function peekNextNumber(settings = getSettings()) {
  const n = read(KEYS.counter, 0) + 1;
  return `${settings.numberPrefix}${String(n).padStart(settings.numberPadding, '0')}`;
}

export function commitNumber() {
  write(KEYS.counter, read(KEYS.counter, 0) + 1);
}

export function exportBackup() {
  return JSON.stringify(
    { version: 1, invoices: getInvoices(), settings: getSettings(), counter: read(KEYS.counter, 0) },
    null,
    2
  );
}

export function importBackup(text) {
  const data = JSON.parse(text);
  if (!Array.isArray(data.invoices)) throw new Error('This file is not a SnapBill backup.');
  write(KEYS.invoices, data.invoices);
  if (data.settings) write(KEYS.settings, data.settings);
  if (typeof data.counter === 'number') write(KEYS.counter, data.counter);
}
