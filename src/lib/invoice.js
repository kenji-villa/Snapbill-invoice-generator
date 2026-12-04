import { commitNumber, getSettings, peekNextNumber, saveInvoice } from './storage';

export const newId = () =>
  (crypto.randomUUID ? crypto.randomUUID() : `id-${Date.now()}-${Math.random().toString(16).slice(2)}`);

// Dates are stored as local YYYY-MM-DD strings so "today" never shifts with the time zone.
export const localISO = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const parse = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
};
export const today = () => localISO();
export const addDays = (iso, days) => {
  const d = parse(iso);
  d.setDate(d.getDate() + days);
  return localISO(d);
};
export const daysBetween = (a, b) => Math.round((parse(b) - parse(a)) / 86400000);
export const formatDate = (iso) =>
  iso ? parse(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : '';

export const STATUSES = ['draft', 'sent', 'paid'];

// "Overdue" is derived, never stored: a sent invoice whose due date has passed.
export const isOverdue = (inv) => inv.status === 'sent' && !!inv.dueDate && inv.dueDate < today();
export const displayStatus = (inv) => (isOverdue(inv) ? 'overdue' : inv.status);
export const overdueDays = (inv) => (isOverdue(inv) ? daysBetween(inv.dueDate, today()) : 0);

export const blankItem = () => ({ id: newId(), description: '', price: 0, qty: 1 });

export function createInvoice(settings) {
  return {
    id: newId(),
    number: peekNextNumber(settings),
    template: settings.defaultTemplate,
    status: 'draft',
    issueDate: today(),
    dueDate: addDays(today(), 14),
    from: { ...settings.company },
    client: { name: '', email: '', phone: '', address: '' },
    items: [blankItem()],
    currency: settings.currency,
    taxRate: settings.taxRate,
    discount: 0,
    discountType: 'percent',
    shipping: 0,
    paymentInfo: settings.paymentInfo,
    terms: settings.terms,
    notes: '',
    amountInWords: '',
    createdAt: new Date().toISOString(),
  };
}

// Copy an invoice as a new draft: fresh id and number, dated today, same payment terms.
export function duplicateInvoice(inv) {
  const term = inv.issueDate && inv.dueDate ? daysBetween(inv.issueDate, inv.dueDate) : 14;
  const issueDate = today();
  const copy = {
    ...JSON.parse(JSON.stringify(inv)),
    id: newId(),
    number: peekNextNumber(getSettings()),
    status: 'draft',
    issueDate,
    dueDate: addDays(issueDate, term),
    createdAt: new Date().toISOString(),
    items: inv.items.map((it) => ({ ...it, id: newId() })),
  };
  delete copy.updatedAt;
  const saved = saveInvoice(copy);
  if (!saved) return null;
  commitNumber();
  return saved;
}