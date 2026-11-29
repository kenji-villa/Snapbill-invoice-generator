import { useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { calcInvoice, formatMoney } from '../lib/calc';
import { blankItem, createInvoice } from '../lib/invoice';
import { commitNumber, getInvoice, getSettings, saveInvoice } from '../lib/storage';
import { exportPdf, printInvoice } from '../lib/export';
import { getTemplate, templates } from '../templates';

export default function Editor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const paperRef = useRef(null);
  const [invoice, setInvoice] = useState(() => (id && getInvoice(id)) || createInvoice(getSettings()));
  const [msg, setMsg] = useState('');

  const set = (patch) => setInvoice((v) => ({ ...v, ...patch }));
  const setItem = (itemId, patch) =>
    set({ items: invoice.items.map((it) => (it.id === itemId ? { ...it, ...patch } : it)) });

  const totals = calcInvoice(invoice);
  const Template = getTemplate(invoice.template).component;
  const isNew = !getInvoice(invoice.id);

  const save = () => {
    const ok = saveInvoice(invoice);
    if (!ok) return setMsg('Could not save. Browser storage is full. Try a smaller logo.');
    if (isNew) commitNumber();
    setMsg('Invoice saved');
    if (!id) navigate(`/edit/${invoice.id}`, { replace: true });
  };

  return (
    <section className="editor">
      <div className="panel no-print">
        <div className="row">
          <label>Number<input value={invoice.number} onChange={(e) => set({ number: e.target.value })} /></label>
          <label>Template
            <select value={invoice.template} onChange={(e) => set({ template: e.target.value })}>
              {templates.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </label>
        </div>
        <div className="row">
          <label>Issue date<input type="date" value={invoice.issueDate} onChange={(e) => set({ issueDate: e.target.value })} /></label>
          <label>Due date<input type="date" value={invoice.dueDate} onChange={(e) => set({ dueDate: e.target.value })} /></label>
        </div>
        <label>Client name<input value={invoice.client.name} onChange={(e) => set({ client: { ...invoice.client, name: e.target.value } })} /></label>
        <label>Client address<textarea value={invoice.client.address} onChange={(e) => set({ client: { ...invoice.client, address: e.target.value } })} /></label>

        <h3>Items</h3>
        {invoice.items.map((it) => (
          <div className="item" key={it.id}>
            <input placeholder="Description" value={it.description} onChange={(e) => setItem(it.id, { description: e.target.value })} />
            <input type="number" min="0" step="0.01" aria-label="Price" value={it.price} onChange={(e) => setItem(it.id, { price: e.target.value })} />
            <input type="number" min="0" aria-label="Quantity" value={it.qty} onChange={(e) => setItem(it.id, { qty: e.target.value })} />
            <button className="btn" onClick={() => set({ items: invoice.items.filter((x) => x.id !== it.id) })} disabled={invoice.items.length === 1}>Remove</button>
          </div>
        ))}
        <button className="btn" onClick={() => set({ items: [...invoice.items, blankItem()] })}>Add item</button>

        <div className="row">
          <label>Tax (%)<input type="number" min="0" value={invoice.taxRate} onChange={(e) => set({ taxRate: e.target.value })} /></label>
          <label>Discount<input type="number" min="0" value={invoice.discount} onChange={(e) => set({ discount: e.target.value })} /></label>
          <label>Type
            <select value={invoice.discountType} onChange={(e) => set({ discountType: e.target.value })}>
              <option value="percent">%</option>
              <option value="fixed">Fixed</option>
            </select>
          </label>
        </div>
        <p className="total-line">Total <b>{formatMoney(totals.total, invoice.currency)}</b></p>

        <div className="row">
          <button className="btn btn-primary" onClick={save}>Save invoice</button>
          <button className="btn" onClick={printInvoice}>Print</button>
          <button className="btn" onClick={() => exportPdf(paperRef.current, invoice.number)}>Export PDF</button>
        </div>
        {msg && <p role="status">{msg}</p>}
      </div>

      <div className="preview" ref={paperRef}>
        <Template invoice={invoice} />
      </div>
    </section>
  );
}
