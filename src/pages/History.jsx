import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { deleteInvoice, getInvoices, saveInvoice } from '../lib/storage';
import { calcInvoice, formatMoney } from '../lib/calc';
import { STATUSES, displayStatus, duplicateInvoice, formatDate, overdueDays } from '../lib/invoice';

const FILTERS = ['all', 'draft', 'sent', 'overdue', 'paid'];
const label = (s) => s[0].toUpperCase() + s.slice(1);
// "Sent" includes overdue invoices, since an overdue invoice is a sent one past its due date.
const matches = (inv, f) => f === 'all' || (f === 'overdue' ? displayStatus(inv) === 'overdue' : inv.status === f);

export default function History() {
  const navigate = useNavigate();
  const [list, setList] = useState(getInvoices);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');

  const counts = useMemo(() => {
    const c = { all: list.length };
    FILTERS.slice(1).forEach((f) => (c[f] = list.filter((i) => matches(i, f)).length));
    return c;
  }, [list]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return list.filter(
      (i) =>
        matches(i, filter) &&
        (!q || i.number.toLowerCase().includes(q) || (i.client.name || '').toLowerCase().includes(q))
    );
  }, [list, query, filter]);

  const remove = (id) => {
    if (!confirm('Delete this invoice? This cannot be undone.')) return;
    deleteInvoice(id);
    setList(getInvoices());
  };
  const duplicate = (inv) => {
    const copy = duplicateInvoice(inv);
    if (!copy) return alert('Could not duplicate. Browser storage is full.');
    navigate(`/edit/${copy.id}`, { state: { saved: true } });
  };
  const setStatus = (inv, status) => {
    saveInvoice({ ...inv, status });
    setList(getInvoices());
  };

  return (
    <section className="page wide">
      <h1>History</h1>
      {list.length === 0 ? (
        <p className="lead">No saved invoices yet. <Link to="/new">Create one</Link>.</p>
      ) : (
        <>
          <div className="toolbar">
            <input
              type="search"
              placeholder="Search by number or client"
              aria-label="Search invoices"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <div className="chips" role="group" aria-label="Filter by status">
              {FILTERS.map((f) => (
                <button key={f} className={`chip ${filter === f ? 'on' : ''}`} aria-pressed={filter === f} onClick={() => setFilter(f)}>
                  {label(f)} <span>{counts[f]}</span>
                </button>
              ))}
            </div>
          </div>

          {shown.length === 0 ? (
            <p className="lead">No invoices match. Try a different search or filter.</p>
          ) : (
            <table className="list">
              <thead><tr><th>Number</th><th>Client</th><th>Issued</th><th>Due</th><th>Status</th><th>Total</th><th /></tr></thead>
              <tbody>
                {shown.map((inv) => {
                  const ds = displayStatus(inv);
                  const late = overdueDays(inv);
                  return (
                    <tr key={inv.id} className={ds === 'overdue' ? 'row-overdue' : ''}>
                      <td><Link to={`/edit/${inv.id}`}>{inv.number}</Link></td>
                      <td>{inv.client.name || 'No client'}</td>
                      <td>{formatDate(inv.issueDate)}</td>
                      <td>
                        {formatDate(inv.dueDate)}
                        {late > 0 && <small className="late">{late} {late === 1 ? 'day' : 'days'} late</small>}
                      </td>
                      <td>
                        <select className={`badge-select ${ds}`} aria-label={`Status of ${inv.number}`} value={inv.status} onChange={(e) => setStatus(inv, e.target.value)}>
                          {STATUSES.map((s) => <option key={s} value={s}>{label(s)}</option>)}
                        </select>
                        {ds === 'overdue' && <span className="badge overdue">Overdue</span>}
                      </td>
                      <td>{formatMoney(calcInvoice(inv).total, inv.currency)}</td>
                      <td className="actions-cell">
                        <button className="btn" onClick={() => duplicate(inv)}>Duplicate</button>
                        <button className="btn" onClick={() => remove(inv.id)}>Delete</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </>
      )}
    </section>
  );
}
