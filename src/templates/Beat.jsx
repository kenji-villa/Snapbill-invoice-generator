import { calcInvoice, formatMoney, lineTotal } from "../lib/calc";
import { formatDate } from "../lib/invoice";
import "./beat.css";

const outline = (color, r = 1.6) =>
  Array.from({ length: 16 }, (_, i) => {
    const a = (i * Math.PI) / 8;
    return `${(Math.cos(a) * r).toFixed(2)}px ${(Math.sin(a) * r).toFixed(2)}px 0 ${color}`;
  }).join(",");

function Hatch({ width, height, slant }) {
  const lines = [];
  for (let y = 0; y < height + width; y += 12) {
    lines.push(
      slant === "up" ? (
        <line key={y} x1="0" y1={y} x2={width} y2={y - width} />
      ) : (
        <line key={y} x1="0" y1={y - width} x2={width} y2={y} />
      ),
    );
  }
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
      stroke="#22123f"
      strokeWidth="1.2"
    >
      {lines}
    </svg>
  );
}

export default function Beat({ invoice }) {
  const t = calcInvoice(invoice);
  const money = (n) => formatMoney(n, invoice.currency);
  const { from, client } = invoice;

  return (
    <div className="beat">
      <div className="beat-hatch beat-hatch-right">
        <Hatch width={26} height={520} slant="up" />
      </div>
      <div className="beat-hatch beat-hatch-left">
        <Hatch width={26} height={470} slant="down" />
      </div>

      <div className="beat-body">
        <header className="beat-head">
          <div>
            <h1
              className="beat-title"
              style={{ textShadow: outline("#22123f") }}
            >
              INVOICE
            </h1>
            <p className="beat-number">#{invoice.number}</p>
          </div>
          <div className="beat-brand">
            {from.logo && <img src={from.logo} alt="" className="beat-logo" />}
            {from.name && <span className="beat-company">{from.name}</span>}
          </div>
        </header>

        {invoice.status === "paid" && <div className="beat-stamp">PAID</div>}

        <section className="beat-parties">
          <div>
            <h2 className="beat-label">Bill to</h2>
            {client.name && <p className="beat-strong">{client.name}</p>}
            {client.address && <p className="beat-pre">{client.address}</p>}
            {client.phone && <p>{client.phone}</p>}
            {client.email && <p>{client.email}</p>}
          </div>
          <div className="beat-from">
            <h2 className="beat-label">From</h2>
            {from.name && <p>{from.name}</p>}
            {from.phone && <p>{from.phone}</p>}
            <h2 className="beat-label beat-gap">Date</h2>
            <p>{formatDate(invoice.issueDate)}</p>
            <h2 className="beat-label beat-gap">Due</h2>
            <p>{formatDate(invoice.dueDate)}</p>
          </div>
        </section>

        <table className="beat-table">
          <colgroup>
            <col />
            <col style={{ width: 120 }} />
            <col style={{ width: 60 }} />
            <col style={{ width: 130 }} />
          </colgroup>
          <thead>
            <tr>
              <th>Description</th>
              <th>Price</th>
              <th>Qty</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {invoice.items.map((it) => (
              <tr key={it.id}>
                <td className="beat-pre">{it.description}</td>
                <td>{money(Number(it.price) || 0)}</td>
                <td>{it.qty}</td>
                <td>{money(lineTotal(it))}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <section className="beat-lower">
          <div className="beat-notes">
            {invoice.paymentInfo && (
              <>
                <h2 className="beat-label">Payment method</h2>
                <p className="beat-pre">{invoice.paymentInfo}</p>
              </>
            )}
            {invoice.terms && (
              <>
                <h2 className="beat-label beat-gap">Terms &amp; conditions</h2>
                <p className="beat-pre">{invoice.terms}</p>
              </>
            )}
            {invoice.amountInWords && (
              <>
                <h2 className="beat-label beat-gap">Amount in words</h2>
                <p className="beat-pre">{invoice.amountInWords}</p>
              </>
            )}
            {invoice.notes && (
              <>
                <h2 className="beat-label beat-gap">Notes</h2>
                <p className="beat-pre">{invoice.notes}</p>
              </>
            )}
          </div>
          <dl className="beat-totals">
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
            <dt className="beat-grand">Grand Total</dt>
            <dd className="beat-grand">{money(t.total)}</dd>
          </dl>
        </section>
      </div>

      <footer className="beat-footer">
        <span>{from.email}</span>
        <span>{from.website}</span>
      </footer>
    </div>
  );
}
