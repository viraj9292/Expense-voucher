import { Fragment, useEffect, useState } from 'react';
import api, { errorMessage, fmtDate, money } from '../api';
import StatusBadge from '../components/StatusBadge';
import History from '../components/History';

const today = () => new Date().toISOString().slice(0, 10);
const empty = { title: '', category: 'Travel', amount: '', expenseDate: today(), description: '' };

export default function EmployeeDashboard() {
  const [categories, setCategories] = useState([]);
  const [vouchers, setVouchers] = useState([]);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState(null);
  const [openId, setOpenId] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = () => api.get('/vouchers/mine').then((r) => setVouchers(r.data));

  useEffect(() => {
    api.get('/categories').then((r) => setCategories(r.data));
    load();
  }, []);

  const totals = vouchers.reduce(
    (acc, v) => ({ ...acc, [v.status]: acc[v.status] + v.amount }),
    { pending: 0, approved: 0, rejected: 0 }
  );

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    try {
      if (editingId) {
        await api.put(`/vouchers/${editingId}`, form);
        setNotice('Voucher updated.');
      } else {
        await api.post('/vouchers', form);
        setNotice('Voucher submitted for approval.');
      }
      setForm(empty);
      setEditingId(null);
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const startEdit = (v) => {
    setEditingId(v._id);
    setForm({
      title: v.title,
      category: v.category,
      amount: v.amount,
      expenseDate: v.expenseDate.slice(0, 10),
      description: v.description,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const withdraw = async (id) => {
    if (!window.confirm('Withdraw this voucher? This cannot be undone.')) return;
    try {
      await api.delete(`/vouchers/${id}`);
      setNotice('Voucher withdrawn.');
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <>
      <section className="summary-row">
        <div className="summary"><span>Awaiting approval</span><strong>{money(totals.pending)}</strong></div>
        <div className="summary"><span>Approved</span><strong>{money(totals.approved)}</strong></div>
        <div className="summary"><span>Rejected</span><strong>{money(totals.rejected)}</strong></div>
      </section>

      <section className="panel">
        <h2>{editingId ? 'Edit voucher' : 'Submit a voucher'}</h2>
        <form className="grid-form" onSubmit={submit}>
          <label className="span-2">Title
            <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Client visit — Mumbai" />
          </label>
          <label>Category
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {categories.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          <label>Amount (₹)
            <input type="number" min="1" required value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
          </label>
          <label>Expense date
            <input type="date" required max={today()} value={form.expenseDate} onChange={(e) => setForm({ ...form, expenseDate: e.target.value })} />
          </label>
          <label className="span-2">Details
            <textarea rows="2" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="What was this for?" />
          </label>
          <div className="span-2 actions">
            <button className="btn">{editingId ? 'Save changes' : 'Submit voucher'}</button>
            {editingId && (
              <button type="button" className="btn btn-quiet" onClick={() => { setEditingId(null); setForm(empty); }}>
                Cancel
              </button>
            )}
          </div>
        </form>
        {error && <p className="error">{error}</p>}
        {notice && <p className="success">{notice}</p>}
      </section>

      <section className="panel">
        <h2>My vouchers</h2>
        {vouchers.length === 0 ? (
          <p className="muted">No vouchers yet. Submit your first expense above.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Date</th><th>Title</th><th>Category</th><th className="num">Amount</th><th>Status</th><th></th></tr>
              </thead>
              <tbody>
                {vouchers.map((v) => (
                  <Fragment key={v._id}>
                    <tr>
                      <td>{fmtDate(v.expenseDate)}</td>
                      <td>{v.title}</td>
                      <td>{v.category}</td>
                      <td className="num">{money(v.amount)}</td>
                      <td><StatusBadge status={v.status} /></td>
                      <td className="row-actions">
                        <button className="link" onClick={() => setOpenId(openId === v._id ? null : v._id)}>
                          {openId === v._id ? 'Hide history' : 'History'}
                        </button>
                        {v.status === 'pending' && (
                          <>
                            <button className="link" onClick={() => startEdit(v)}>Edit</button>
                            <button className="link danger" onClick={() => withdraw(v._id)}>Withdraw</button>
                          </>
                        )}
                      </td>
                    </tr>
                    {openId === v._id && (
                      <tr className="detail-row">
                        <td colSpan="6">
                          {v.description && <p className="muted">{v.description}</p>}
                          <History items={v.history} />
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
