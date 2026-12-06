import { calcInvoice, formatMoney, lineTotal } from "../lib/calc";
import { formatDate } from "../lib/invoice";
import "./delta.css";

// Soft green blobs drawn as radial gradients (no CSS blur filter, so PDF export matches the screen).
function Blob({ id, color, stops = [0.95, 0] }) {
  return (
    <radialGradient id={id}>
      <stop offset="0" stopColor={color} stopOpacity={stops[0]} />
      <stop offset="1" stopColor={color} stopOpacity={stops[1]} />
    </radialGradient>
  );
}

function TopBlobs() {
  return (
    <div className="dl-blobs dl-blobs-top">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="360"
        height="260"
        viewBox="0 0 360 260"
        aria-hidden="true"
      >
        <defs>
          <Blob id="dl-a" color="#2fe04b" />
          <Blob id="dl-b" color="#0a8a14" />
        </defs>
        <ellipse cx="190" cy="80" rx="150" ry="85" fill="url(#dl-a)" />
        <ellipse cx="345" cy="50" rx="52" ry="120" fill="url(#dl-b)" />
      </svg>
    </div>
  );
}

function BottomBlobs() {
  return (
    <div className="dl-blobs dl-blobs-bottom">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="794"
        height="340"
        viewBox="0 0 794 340"
        aria-hidden="true"
      >
        <defs>
          <Blob id="dl-c" color="#0fbf1f" />
          <Blob id="dl-d" color="#38e052" stops={[0.8, 0]} />
          <Blob id="dl-e" color="#6f8f6f" stops={[0.35, 0]} />
        </defs>
        <ellipse cx="730" cy="250" rx="140" ry="200" fill="url(#dl-c)" />
        <ellipse cx="90" cy="320" rx="130" ry="70" fill="url(#dl-d)" />
        <ellipse cx="400" cy="340" rx="110" ry="50" fill="url(#dl-e)" />
      </svg>
    </div>
  );
}

export default function Delta({ invoice }) {
  const t = calcInvoice(invoice);
  const money = (n) => formatMoney(n, invoice.currency);
  const { from, client } = invoice;

  return (
    <div className="dl">
      <TopBlobs />
      <BottomBlobs />

      <div className="dl-body">
        <header className="dl-head">
          <div className="dl-brand">
            {from.logo && <img src={from.logo} alt="" className="dl-logo" />}
            {from.name && <span className="dl-company">{from.name}</span>}
          </div>
          <div className="dl-title-wrap">
            <h1 className="dl-title">INVOICE</h1>
            <p className="dl-no">No: {invoice.number}</p>
            {invoice.status === "paid" && <span className="dl-paid">PAID</span>}
          </div>
        </header>

        <div className="dl-cols">
          <aside className="dl-side">
            <h2>From</h2>
            {from.name && <p className="dl-strong">{from.name}</p>}
            {from.address && <p className="dl-pre">{from.address}</p>}
            {from.phone && <p>{from.phone}</p>}
            {from.email && <p>{from.email}</p>}
            {from.website && <p>{from.website}</p>}

            <h2 className="dl-gap">Bill to</h2>
            {client.name && <p className="dl-strong">{client.name}</p>}
            {client.address && <p className="dl-pre">{client.address}</p>}
            {client.phone && <p>{client.phone}</p>}
            {client.email && <p>{client.email}</p>}

            {invoice.terms && (
              <>
                <h2 className="dl-gap">Terms &amp; conditions</h2>
                <p className="dl-pre">{invoice.terms}</p>
              </>
            )}
            {invoice.notes && (
              <>
                <h2 className="dl-gap">Notes</h2>
                <p className="dl-pre">{invoice.notes}</p>
              </>
            )}
          </aside>

          <main className="dl-main">
            <dl className="dl-dates">
              <dt>Issued</dt>
              <dd>{formatDate(invoice.issueDate)}</dd>
              <dt>Due</dt>
              <dd>{formatDate(invoice.dueDate)}</dd>
            </dl>

            <table className="dl-table">
              <colgroup>
                <col />
                <col style={{ width: 46 }} />
                <col style={{ width: 104 }} />
                <col style={{ width: 112 }} />
              </colgroup>
              <thead>
                <tr>
                  <th>Service</th>
                  <th>Qty</th>
                  <th>Price</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {invoice.items.map((it) => (
                  <tr key={it.id}>
                    <td className="dl-pre">{it.description}</td>
                    <td>{it.qty}</td>
                    <td>{money(Number(it.price) || 0)}</td>
                    <td>{money(lineTotal(it))}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="dl-lower">
              <div className="dl-pay">
                {invoice.paymentInfo && (
                  <>
                    <h2>Payment method</h2>
                    <p className="dl-pre">{invoice.paymentInfo}</p>
                  </>
                )}
                {invoice.amountInWords && (
                  <>
                    <h2 className="dl-gap">Amount in words</h2>
                    <p className="dl-pre">{invoice.amountInWords}</p>
                  </>
                )}
              </div>
              <dl className="dl-totals">
                <dt>Sub Total</dt>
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
                <dt className="dl-grand">Grand Total</dt>
                <dd className="dl-grand">{money(t.total)}</dd>
              </dl>
            </div>

            <div className="dl-sign">
              <div className="dl-line" />
              <strong>Authorized signature</strong>
              {from.name && <span>{from.name}</span>}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
