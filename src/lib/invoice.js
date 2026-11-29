import { peekNextNumber } from './storage';

export const newId = () =>
  (crypto.randomUUID ? crypto.randomUUID() : `id-${Date.now()}-${Math.random().toString(16).slice(2)}`);

export const today = () => new Date().toISOString().slice(0, 10);

export const addDays = (iso, days) => {
  const d = new Date(iso);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
};

export const blankItem = () => ({ id: newId(), description: '', price: 0, qty: 1 });

export function createInvoice(settings) {
  return {
    id: newId(),
    number: peekNextNumber(settings),
    template: settings.defaultTemplate,
    status: 'draft', // draft | sent | paid
    issueDate: today(),
    dueDate: addDays(today(), 14),
    from: { ...settings.company },
    client: { name: '', email: '', address: '' },
    items: [blankItem()],
    currency: settings.currency,
    taxRate: settings.taxRate,
    discount: 0,
    discountType: 'percent',
    shipping: 0,
    paymentInfo: settings.paymentInfo,
    terms: settings.terms,
    notes: '',
    createdAt: new Date().toISOString(),
  };
}
