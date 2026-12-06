// Everything is stored in the browser's localStorage. No server, no database.
const KEYS = {
  invoices: 'snapbill:invoices',
  settings: 'snapbill:settings',
  counter: 'snapbill:counter',
  clients: 'snapbill:clients',
  catalog: 'snapbill:catalog',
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
  taxRate: 15,
  numberPrefix: 'INV-',
  numberPadding: 4,
  defaultTemplate: 'beat',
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

// Saved clients: pick one instead of retyping name and address on every invoice.
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : `c-${Date.now()}-${Math.random().toString(16).slice(2)}`);
const sameName = (a, b) => (a || '').trim().toLowerCase() === (b || '').trim().toLowerCase();

export const getClients = () =>
  read(KEYS.clients, []).sort((a, b) => (a.name || '').localeCompare(b.name || ''));

// Updates by id, or by matching name; otherwise adds a new client.
export function saveClient(client) {
  const all = read(KEYS.clients, []);
  let i = client.id ? all.findIndex((c) => c.id === client.id) : -1;
  if (i < 0) i = all.findIndex((c) => sameName(c.name, client.name));
  const rec = {
    id: i >= 0 ? all[i].id : uid(),
    name: (client.name || '').trim(),
    email: client.email || '',
    phone: client.phone || '',
    address: client.address || '',
  };
  if (i >= 0) all[i] = rec;
  else all.push(rec);
  return write(KEYS.clients, all) ? { ...rec, updated: i >= 0 } : null;
}

export const deleteClient = (id) => write(KEYS.clients, read(KEYS.clients, []).filter((c) => c.id !== id));

// Items catalog: services/products you bill often, so you pick them instead of retyping.
export const getCatalog = () =>
  read(KEYS.catalog, []).sort((a, b) => (a.description || '').localeCompare(b.description || ''));

// Updates by id, or by matching description; otherwise adds a new item.
export function saveCatalogItem(item) {
  const all = read(KEYS.catalog, []);
  let i = item.id ? all.findIndex((c) => c.id === item.id) : -1;
  if (i < 0) i = all.findIndex((c) => sameName(c.description, item.description));
  const rec = {
    id: i >= 0 ? all[i].id : uid(),
    description: (item.description || '').trim(),
    price: Number(item.price) || 0,
  };
  if (i >= 0) all[i] = rec;
  else all.push(rec);
  return write(KEYS.catalog, all) ? { ...rec, updated: i >= 0 } : null;
}

export const deleteCatalogItem = (id) => write(KEYS.catalog, read(KEYS.catalog, []).filter((c) => c.id !== id));

export function exportBackup() {
  return JSON.stringify(
    { version: 1, invoices: getInvoices(), settings: getSettings(), clients: read(KEYS.clients, []), catalog: read(KEYS.catalog, []), counter: read(KEYS.counter, 0) },
    null,
    2
  );
}

export function importBackup(text) {
  const data = JSON.parse(text);
  if (!Array.isArray(data.invoices)) throw new Error('This file is not a SnapBill backup.');
  write(KEYS.invoices, data.invoices);
  if (data.settings) write(KEYS.settings, data.settings);
  if (Array.isArray(data.clients)) write(KEYS.clients, data.clients);
  if (Array.isArray(data.catalog)) write(KEYS.catalog, data.catalog);
  if (typeof data.counter === 'number') write(KEYS.counter, data.counter);
}