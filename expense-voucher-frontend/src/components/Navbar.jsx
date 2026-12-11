import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="topbar">
      <Link to="/" className="brand">Expense Vouchers</Link>
      {user && (
        <div className="topbar-right">
          <span className="who">
            {user.name} <em>{user.role === 'admin' ? 'Manager' : 'Employee'}</em>
          </span>
          <button
            className="btn btn-quiet"
            onClick={() => {
              logout();
              navigate('/login');
            }}
          >
            Log out
          </button>
        </div>
      )}
    </header>
  );
}
