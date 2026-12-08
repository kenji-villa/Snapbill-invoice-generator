import { useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import {
  CURRENCIES,
  calcInvoice,
  currencyOptions,
  formatMoney,
} from "../lib/calc";
import {
  STATUSES,
  blankItem,
  createInvoice,
  displayStatus,
  duplicateInvoice,
  overdueDays,
} from "../lib/invoice";
import {
  commitNumber,
  getCatalog,
  getClients,
  getInvoice,
  getSettings,
  saveCatalogItem,
  saveClient,
  saveInvoice,
} from "../lib/storage";
import { exportPdf, printInvoice, readLogo } from "../lib/export";
import { getTemplate, templates } from "../templates";
import InvoicePreview from "../components/InvoicePreview.jsx";

// Keyed by route so switching between invoices always starts from a clean state.
export default function EditorPage() {
  const { id } = useParams();
  return <Editor key={id || "new"} id={id} />;
}

function Editor({ id }) {
  const navigate = useNavigate();
  const location = useLocation();
  const paperRef = useRef(null);
  const [invoice, setInvoice] = useState(
    () => (id && getInvoice(id)) || createInvoice(getSettings()),
  );
  const [clients, setClients] = useState(getClients);
  const [catalog, setCatalog] = useState(getCatalog);
  const [msg, setMsg] = useState(location.state?.saved ? "Invoice saved" : "");

  const set = (patch) => setInvoice((v) => ({ ...v, ...patch }));
  const setItem = (itemId, patch) =>
    set({
      items: invoice.items.map((it) =>
        it.id === itemId ? { ...it, ...patch } : it,
      ),
    });

  const totals = calcInvoice(invoice);
  const template = getTemplate(invoice.template);
  const Template = template.component;
  const isNew = !getInvoice(invoice.id);
  const late = overdueDays(invoice);

  const save = () => {
    const ok = saveInvoice(invoice);
    if (!ok)
      return setMsg(
        "Could not save. Browser storage is full. Try a smaller logo.",
      );
    if (isNew) {
      commitNumber();
      navigate(`/edit/${invoice.id}`, {
        replace: true,
        state: { saved: true },
      });
    } else {
      setMsg("Invoice saved");
    }
  };

  const onLogo = async (ev) => {
    const f = ev.target.files?.[0];
    ev.target.value = "";
    if (!f) return;
    try {
      set({ from: { ...invoice.from, logo: await readLogo(f) } });
    } catch (err) {
      setMsg(err.message);
    }
  };

  const setClient = (patch) => set({ client: { ...invoice.client, ...patch } });
  const pickClient = (clientId) => {
    const c = clients.find((x) => x.id === clientId);
    if (c)
      set({
        client: {
          name: c.name,
          email: c.email,
          phone: c.phone,
          address: c.address,
        },
      });
  };
  const rememberClient = () => {
    const r = saveClient(invoice.client);
    if (!r)
      return setMsg("Could not save the client. Browser storage is full.");
    setClients(getClients());
    setMsg(r.updated ? "Client updated" : "Client saved");
  };

  const addFromCatalog = (catalogId) => {
    const c = catalog.find((x) => x.id === catalogId);
    if (!c) return;
    const item = { ...blankItem(), description: c.description, price: c.price };
    const onlyBlank =
      invoice.items.length === 1 &&
      !invoice.items[0].description.trim() &&
      !Number(invoice.items[0].price);
    set({ items: onlyBlank ? [item] : [...invoice.items, item] });
  };
  const rememberItem = (it) => {
    const r = saveCatalogItem({ description: it.description, price: it.price });
    if (!r)
      return setMsg("Could not save to the catalog. Browser storage is full.");
    setCatalog(getCatalog());
    setMsg(r.updated ? "Catalog item updated" : "Saved to catalog");
  };

  const duplicate = () => {
    const copy = duplicateInvoice(invoice);
    if (!copy) return setMsg("Could not duplicate. Browser storage is full.");
    navigate(`/edit/${copy.id}`, { state: { saved: true } });
  };

  return (
    <section className="editor">
      <div className="panel no-print">
        <div className="row">
          <label>
            Number
            <input
              value={invoice.number}
              onChange={(e) => set({ number: e.target.value })}
            />
          </label>
          <label>
            Template
            <select
              value={template.id}
              onChange={(e) => set({ template: e.target.value })}
            >
              {templates.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="row">
          <label>
            Status
            <select
              value={invoice.status}
              onChange={(e) => set({ status: e.target.value })}
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s[0].toUpperCase() + s.slice(1)}
                </option>
              ))}
            </select>
          </label>
          <label>
            Currency
            <select
              value={invoice.currency}
              onChange={(ev) => set({ currency: ev.target.value })}
            >
              {currencyOptions(invoice.currency).map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
          </label>
          <span className={`badge ${displayStatus(invoice)}`}>
            {late
              ? `Overdue by ${late} ${late === 1 ? "day" : "days"}`
              : displayStatus(invoice)}
          </span>
        </div>
        <div className="row">
          <label>
            Issue date
            <input
              type="date"
              value={invoice.issueDate}
              onChange={(e) => set({ issueDate: e.target.value })}
            />
          </label>
          <label>
            Due date
            <input
              type="date"
              value={invoice.dueDate}
              onChange={(e) => set({ dueDate: e.target.value })}
            />
          </label>
        </div>
        <label>
          Logo (optional)
          <input type="file" accept="image/*" onChange={onLogo} />
        </label>
        {invoice.from.logo && (
          <div className="logo-row">
            <img src={invoice.from.logo} alt="Logo" height="40" />
            <button
              className="btn"
              onClick={() => set({ from: { ...invoice.from, logo: null } })}
            >
              Remove logo
            </button>
          </div>
        )}
        {clients.length > 0 && (
          <label>
            Saved clients
            <select value="" onChange={(ev) => pickClient(ev.target.value)}>
              <option value="">Choose a saved client</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
        )}
        <label>
          Client name
          <input
            value={invoice.client.name}
            onChange={(ev) => setClient({ name: ev.target.value })}
          />
        </label>
        <div className="row">
          <label>
            Client email
            <input
              type="email"
              value={invoice.client.email || ""}
              onChange={(ev) => setClient({ email: ev.target.value })}
            />
          </label>
          <label>
            Client phone
            <input
              value={invoice.client.phone || ""}
              onChange={(ev) => setClient({ phone: ev.target.value })}
            />
          </label>
        </div>
        <label>
          Client address
          <textarea
            value={invoice.client.address}
            onChange={(ev) => setClient({ address: ev.target.value })}
          />
        </label>
        {invoice.client.name.trim() && (
          <button className="btn" onClick={rememberClient}>
            Save to clients
          </button>
        )}

        <h3>Items</h3>
        {invoice.items.map((it) => (
          <div className="item" key={it.id}>
            <input
              className="item-desc"
              placeholder="Description"
              aria-label="Description"
              value={it.description}
              onChange={(e) => setItem(it.id, { description: e.target.value })}
            />
            <input
              type="number"
              min="0"
              step="0.01"
              placeholder="Price"
              aria-label="Price"
              value={it.price}
              onChange={(e) => setItem(it.id, { price: e.target.value })}
            />
            <input
              type="number"
              min="0"
              placeholder="Qty"
              aria-label="Quantity"
              value={it.qty}
              onChange={(e) => setItem(it.id, { qty: e.target.value })}
            />
            <button
              className="btn"
              onClick={() =>
                set({ items: invoice.items.filter((x) => x.id !== it.id) })
              }
              disabled={invoice.items.length === 1}
            >
              Remove
            </button>
            {it.description.trim() && (
              <button className="link-btn" onClick={() => rememberItem(it)}>
                Save to catalog
              </button>
            )}
          </div>
        ))}
        <button
          className="btn"
          onClick={() => set({ items: [...invoice.items, blankItem()] })}
        >
          Add item
        </button>
        {catalog.length > 0 && (
          <label>
            Add from catalog
            <select value="" onChange={(ev) => addFromCatalog(ev.target.value)}>
              <option value="">Choose a saved item</option>
              {catalog.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.description} ({formatMoney(c.price, invoice.currency)})
                </option>
              ))}
            </select>
          </label>
        )}

        <div className="row">
          <label>
            VAT (%)
            <input
              type="number"
              min="0"
              value={invoice.taxRate}
              onChange={(e) => set({ taxRate: e.target.value })}
            />
          </label>
          <label>
            Discount
            <input
              type="number"
              min="0"
              value={invoice.discount}
              onChange={(e) => set({ discount: e.target.value })}
            />
          </label>
          <label>
            Type
            <select
              value={invoice.discountType}
              onChange={(e) => set({ discountType: e.target.value })}
            >
              <option value="percent">%</option>
              <option value="fixed">Fixed</option>
            </select>
          </label>
        </div>
        <label>
          Amount in words
          <textarea
            placeholder={`e.g. One thousand two hundred ${CURRENCIES.find((c) => c.code === invoice.currency)?.words || ""}`.trim()}
            value={invoice.amountInWords || ""}
            onChange={(ev) => set({ amountInWords: ev.target.value })}
          />
        </label>
        <p className="total-line">
          Grand total <b>{formatMoney(totals.total, invoice.currency)}</b>
        </p>

        <div className="row actions">
          <button className="btn btn-primary" onClick={save}>
            Save invoice
          </button>
          <button className="btn" onClick={printInvoice}>
            Print
          </button>
          <button
            className="btn"
            onClick={() => exportPdf(paperRef.current, invoice.number)}
          >
            Export PDF
          </button>
          {!isNew && (
            <button className="btn" onClick={duplicate}>
              Duplicate
            </button>
          )}
        </div>
        {msg && <p role="status">{msg}</p>}
      </div>

      <div className="preview">
        <InvoicePreview paperRef={paperRef}>
          <Template invoice={invoice} />
        </InvoicePreview>
      </div>
    </section>
  );
}
