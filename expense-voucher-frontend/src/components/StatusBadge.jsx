export default function StatusBadge({ status }) {
  const label = { pending: 'Pending', approved: 'Approved', rejected: 'Rejected' }[status] || status;
  return <span className={`badge badge-${status}`}>{label}</span>;
}
