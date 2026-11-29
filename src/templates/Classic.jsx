import { calcInvoice, formatMoney, lineTotal } from '../lib/calc';

// Temporary base template so the editor has something to render.
// The uploaded designs will replace/extend this.
export default function Classic({ invoice }) {
  const t = calcInvoice(invoice);
  const money = (n) => formatMoney(n, invoice.currency);
  return (
    <div className="paper tpl-classic">
      <div className="tpl-head">
        <div>
          {invoice.from.logo && <img src={invoice.from.logo} alt="" className="tpl-logo" />}
          <strong>{invoice.from.name}</strong>
        </div>
        <div className="tpl-title">
          <h1>Invoice</h1>
          <p>{invoice.number}</p>
        </div>
      </div>
      <div className="tpl-meta">
        <div>
          <h4>Bill to</h4>
          <p>{invoice.client.name}</p>
          <p>{invoice.client.address}</p>
        </div>
        <div>
          <p>Issued {invoice.issueDate}</p>
          <p>Due {invoice.dueDate}</p>
        </div>
      </div>
      <table>
        <thead>
          <tr><th>Description</th><th>Price</th><th>Qty</th><th>Total</th></tr>
        </thead>
        <tbody>
          {invoice.items.map((it) => (
            <tr key={it.id}>
              <td>{it.description}</td>
              <td>{money(Number(it.price) || 0)}</td>
              <td>{it.qty}</td>
              <td>{money(lineTotal(it))}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <dl className="tpl-totals">
        <dt>Subtotal</dt><dd>{money(t.subtotal)}</dd>
        {t.discount > 0 && (<><dt>Discount</dt><dd>-{money(t.discount)}</dd></>)}
        <dt>Tax ({invoice.taxRate}%)</dt><dd>{money(t.tax)}</dd>
        {t.shipping > 0 && (<><dt>Shipping</dt><dd>{money(t.shipping)}</dd></>)}
        <dt className="grand">Total</dt><dd className="grand">{money(t.total)}</dd>
      </dl>
      {invoice.paymentInfo && (<><h4>Payment</h4><p>{invoice.paymentInfo}</p></>)}
      {invoice.terms && (<><h4>Terms</h4><p>{invoice.terms}</p></>)}
    </div>
  );
}
