import { Fragment, useEffect, useState } from 'react';
import api, { errorMessage, fmtDate, money } from '../api';
import StatusBadge from '../components/StatusBadge';
import History from '../components/History';

const FILTERS = [
  { key: 'pending', label: 'Pending' },
  { key: 'approved', label: 'Approved' },
  { key: 'rejected', label: 'Rejected' },
  { key: '', label: 'All' },
];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function AdminDashboard() {
  const [filter, setFilter] = useState('pending');
  const [vouchers, setVouchers] = useState([]);
  const [summary, setSummary] = useState(null);
  const [openId, setOpenId] = useState(null);
  const [reviewing, setReviewing] = useState(null); // { id, action }
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');

  const loadVouchers = () =>
    api.get('/vouchers', { params: filter ? { status: filter } : {} }).then((r) => setVouchers(r.data));
  const loadSummary = () => api.get('/reports/summary').then((r) => setSummary(r.data));

  useEffect(() => { loadVouchers(); }, [filter]);
  useEffect(() => { loadSummary(); }, []);

  const confirmReview = async () => {
    setError('');
    try {
      await api.put(`/vouchers/${reviewing.id}/review`, { action: reviewing.action, comment });
      setReviewing(null);
      setComment('');
      loadVouchers();
      loadSummary();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const maxMonth = summary ? Math.max(1, ...summary.byMonth.map((m) => m.total)) : 1;

  return (
    <>
      {summary && (
        <>
          <section className="summary-row">
            <div className="summary"><span>Awaiting approval</span><strong>{summary.status.pending.count}</strong><small>{money(summary.status.pending.total)}</small></div>
            <div className="summary"><span>Approved</span><strong>{summary.status.approved.count}</strong><small>{money(summary.status.approved.total)}</small></div>
            <div className="summary"><span>Rejected</span><strong>{summary.status.rejected.count}</strong><small>{money(summary.status.rejected.total)}</small></div>
          </section>

          <section className="report-grid">
            <div className="panel">
              <h2>Approved spend by category</h2>
              {summary.byCategory.length === 0 ? <p className="muted">No approved expenses yet.</p> : (
                <table>
                  <tbody>
                    {summary.byCategory.map((c) => (
                      <tr key={c.category}><td>{c.category}</td><td className="muted">{c.count} vouchers</td><td className="num">{money(c.total)}</td></tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
            <div className="panel">
              <h2>Approved spend by month</h2>
              {summary.byMonth.length === 0 ? <p className="muted">No approved expenses yet.</p> : (
                <div className="bars">
                  {summary.byMonth.map((m) => (
                    <div className="bar-row" key={`${m.year}-${m.month}`}>
                      <span className="bar-label">{MONTHS[m.month - 1]} {String(m.year).slice(2)}</span>
                      <div className="bar-track"><div className="bar-fill" style={{ width: `${(m.total / maxMonth) * 100}%` }} /></div>
                      <span className="num">{money(m.total)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="panel">
              <h2>Top spenders (approved)</h2>
              {summary.topEmployees.length === 0 ? <p className="muted">No approved expenses yet.</p> : (
                <table>
                  <tbody>
                    {summary.topEmployees.map((e) => (
                      <tr key={e.name}><td>{e.name}</td><td className="muted">{e.count} vouchers</td><td className="num">{money(e.total)}</td></tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </section>
        </>
      )}

      <section className="panel">
        <div className="panel-head">
          <h2>Vouchers</h2>
          <div className="tabs" role="tablist">
            {FILTERS.map((f) => (
              <button key={f.label} role="tab" aria-selected={filter === f.key} className={filter === f.key ? 'tab active' : 'tab'} onClick={() => setFilter(f.key)}>
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {vouchers.length === 0 ? (
          <p className="muted">{filter === 'pending' ? 'Nothing waiting for review.' : 'No vouchers match this filter.'}</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Date</th><th>Employee</th><th>Title</th><th>Category</th><th className="num">Amount</th><th>Status</th><th></th></tr>
              </thead>
              <tbody>
                {vouchers.map((v) => (
                  <Fragment key={v._id}>
                    <tr>
                      <td>{fmtDate(v.expenseDate)}</td>
                      <td>{v.employee?.name || 'Deleted user'}</td>
                      <td>{v.title}</td>
                      <td>{v.category}</td>
                      <td className="num">{money(v.amount)}</td>
                      <td><StatusBadge status={v.status} /></td>
                      <td className="row-actions">
                        <button className="link" onClick={() => setOpenId(openId === v._id ? null : v._id)}>
                          {openId === v._id ? 'Hide' : 'Details'}
                        </button>
                        {v.status === 'pending' && (
                          <>
                            <button className="link ok" onClick={() => { setReviewing({ id: v._id, action: 'approve' }); setComment(''); setError(''); }}>Approve</button>
                            <button className="link danger" onClick={() => { setReviewing({ id: v._id, action: 'reject' }); setComment(''); setError(''); }}>Reject</button>
                          </>
                        )}
                      </td>
                    </tr>
                    {reviewing?.id === v._id && (
                      <tr className="detail-row">
                        <td colSpan="7">
                          <label>
                            {reviewing.action === 'approve' ? 'Note (optional)' : 'Reason for rejecting (required)'}
                            <input value={comment} onChange={(e) => setComment(e.target.value)} autoFocus />
                          </label>
                          {error && <p className="error">{error}</p>}
                          <div className="actions">
                            <button className={reviewing.action === 'approve' ? 'btn' : 'btn btn-danger'} onClick={confirmReview}>
                              {reviewing.action === 'approve' ? 'Approve voucher' : 'Reject voucher'}
                            </button>
                            <button className="btn btn-quiet" onClick={() => setReviewing(null)}>Cancel</button>
                          </div>
                        </td>
                      </tr>
                    )}
                    {openId === v._id && (
                      <tr className="detail-row">
                        <td colSpan="7">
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
