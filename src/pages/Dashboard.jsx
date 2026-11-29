import { Link } from 'react-router-dom';
import { getInvoices } from '../lib/storage';
import { calcInvoice, formatMoney } from '../lib/calc';
import { displayStatus } from '../lib/invoice';

export default function Dashboard() {
  const invoices = getInvoices();
  const open = invoices.filter((i) => ['sent', 'overdue'].includes(displayStatus(i)));
  const overdue = invoices.filter((i) => displayStatus(i) === 'overdue');
  const sum = open.reduce((s, i) => s + calcInvoice(i).total, 0);
  return (
    <section className="page">
      <h1>Invoices, without the setup.</h1>
      <p className="lead">Everything stays in this browser. No account, no server.</p>
      <div className="stats">
        <div><b>{invoices.length}</b><span>saved</span></div>
        <div><b>{formatMoney(sum, invoices[0]?.currency || 'USD')}</b><span>waiting to be paid</span></div>
        <div className={overdue.length ? 'warn' : ''}><b>{overdue.length}</b><span>overdue</span></div>
      </div>
      <Link to="/new" className="btn btn-primary">{invoices.length ? 'New invoice' : 'Create your first invoice'}</Link>
    </section>
  );
}
