import { calcInvoice, formatMoney, lineTotal } from "../lib/calc";
import { formatDate } from "../lib/invoice";
import "./horizon.css";

function Swoosh() {
  return (
    <svg
      className="hz-swoosh"
      viewBox="0 0 794 150"
      width="794"
      height="150"
      aria-hidden="true"
    >
      <path
        d="M0 150 V34 C180 58 300 132 410 112 L520 90 C610 72 700 92 794 60 V150 Z"
        fill="#101340"
      />
      <path
        d="M0 24 C180 48 300 122 410 102 L520 80 C610 62 700 82 794 50"
        fill="none"
        stroke="#f2a285"
        strokeWidth="9"
      />
    </svg>
  );
}

export default function Horizon({ invoice }) {
  const t = calcInvoice(invoice);
  const money = (n) => formatMoney(n, invoice.currency);
  const { from, client } = invoice;

  return (
    <div className="hz">
      <div className="hz-body">
        <header className="hz-brand">
          {from.logo && <img src={from.logo} alt="" className="hz-logo" />}
          {from.name && <span className="hz-company">{from.name}</span>}
        </header>

        <section className="hz-top">
          <div className="hz-to">
            <h2 className="hz-small">Invoice to</h2>
            {client.name && <p className="hz-client">{client.name}</p>}
            {client.address && <p className="hz-pre">{client.address}</p>}
            {client.phone && <p>{client.phone}</p>}
            {client.email && <p>{client.email}</p>}
          </div>
          <div className="hz-meta">
            <h1 className="hz-title">INVOICE</h1>
            <dl>
              <dt>Invoice number</dt>
              <dd>{invoice.number}</dd>
              <dt>Invoice date</dt>
              <dd>{formatDate(invoice.issueDate)}</dd>
              <dt>Due date</dt>
              <dd>{formatDate(invoice.dueDate)}</dd>
            </dl>
            {invoice.status === "paid" && <span className="hz-paid">PAID</span>}
          </div>
        </section>

        <table className="hz-table">
          <colgroup>
            <col style={{ width: 46 }} />
            <col />
            <col style={{ width: 110 }} />
            <col style={{ width: 64 }} />
            <col style={{ width: 120 }} />
          </colgroup>
          <thead>
            <tr>
              <th>SL</th>
              <th>Item description</th>
              <th>Unit price</th>
              <th>Qty</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {invoice.items.map((it, i) => (
              <tr key={it.id}>
                <td>{String(i + 1).padStart(2, "0")}</td>
                <td className="hz-pre">{it.description}</td>
                <td>{money(Number(it.price) || 0)}</td>
                <td>{it.qty}</td>
                <td>{money(lineTotal(it))}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <section className="hz-lower">
          <div className="hz-info">
            {invoice.paymentInfo && (
              <>
                <h2 className="hz-small">Payment information</h2>
                <p className="hz-pre">{invoice.paymentInfo}</p>
              </>
            )}
            {invoice.terms && (
              <>
                <h2 className="hz-small hz-gap">Terms and conditions</h2>
                <p className="hz-pre">{invoice.terms}</p>
              </>
            )}
            {invoice.amountInWords && (
              <>
                <h2 className="hz-small hz-gap">Amount in words</h2>
                <p className="hz-pre">{invoice.amountInWords}</p>
              </>
            )}
            {invoice.notes && (
              <>
                <h2 className="hz-small hz-gap">Notes</h2>
                <p className="hz-pre">{invoice.notes}</p>
              </>
            )}
          </div>
          <div className="hz-right">
            <dl className="hz-totals">
              <dt>Subtotal</dt>
              <dd>{money(t.subtotal)}</dd>
              {t.discount > 0 && (
                <>
                  <dt>Discount</dt>
                  <dd>-{money(t.discount)}</dd>
                </>
              )}
              <dt>VAT ({Number(invoice.taxRate) || 0}%)</dt>
              <dd>{money(t.tax)}</dd>
              {t.shipping > 0 && (
                <>
                  <dt>Shipping</dt>
                  <dd>{money(t.shipping)}</dd>
                </>
              )}
            </dl>
            <div className="hz-grand">
              <span>Grand Total</span>
              <span>{money(t.total)}</span>
            </div>
            <div className="hz-sign">
              <div className="hz-line" />
              <strong>Authorized signature</strong>
              {from.name && <span>{from.name}</span>}
            </div>
          </div>
        </section>
      </div>

      <p className="hz-thanks">Thank you for your business!</p>
      <Swoosh />
    </div>
  );
}
