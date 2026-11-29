import { useState } from 'react';
import { Link } from 'react-router-dom';
import { deleteInvoice, getInvoices } from '../lib/storage';
import { calcInvoice, formatMoney } from '../lib/calc';

export default function History() {
  const [list, setList] = useState(getInvoices);
  const remove = (id) => {
    if (!confirm('Delete this invoice? This cannot be undone.')) return;
    deleteInvoice(id);
    setList(getInvoices());
  };
  return (
    <section className="page">
      <h1>History</h1>
      {list.length === 0 ? (
        <p className="lead">No saved invoices yet. <Link to="/new">Create one</Link>.</p>
      ) : (
        <table className="list">
          <thead><tr><th>Number</th><th>Client</th><th>Date</th><th>Status</th><th>Total</th><th /></tr></thead>
          <tbody>
            {list.map((inv) => (
              <tr key={inv.id}>
                <td><Link to={`/edit/${inv.id}`}>{inv.number}</Link></td>
                <td>{inv.client.name || 'No client'}</td>
                <td>{inv.issueDate}</td>
                <td>{inv.status}</td>
                <td>{formatMoney(calcInvoice(inv).total, inv.currency)}</td>
                <td><button className="btn" onClick={() => remove(inv.id)}>Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
