import { fmtDate } from '../api';

const verb = { submitted: 'Submitted', edited: 'Edited', approved: 'Approved', rejected: 'Rejected' };

export default function History({ items }) {
  return (
    <ul className="history">
      {items.map((h, i) => (
        <li key={i}>
          <strong>{verb[h.action]}</strong> by {h.byName} on {fmtDate(h.at)}
          {h.comment && <div className="history-note">“{h.comment}”</div>}
        </li>
      ))}
    </ul>
  );
}
