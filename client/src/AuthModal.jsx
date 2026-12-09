
import { useState } from 'react';
import { apiRequest } from './utils/api';

function AuthModal({ onClose, onLogin, role = 'user' }) {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const portalDetails = {
    admin: {
      title: 'Admin Portal',
      subtitle: 'Sign in to manage Lumos',
      icon: 'bi-shield-lock-fill',
    },
    salesperson: {
      title: 'Salesperson Portal',
      subtitle: 'Sign in to manage your products and orders',
      icon: 'bi-briefcase-fill',
    },
    user: {
      title: 'Customer Login',
      subtitle: 'Welcome back to Lumos',
      icon: 'bi-person-circle',
    },
  };

  const portal = portalDetails[role] || portalDetails.user;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const endpoint = isLogin ? '/auth/login' : '/auth/register';

      const body = isLogin
        ? { email, password }
        : { name, email, password };

      const data = await apiRequest(endpoint, {
        method: 'POST',
        body: JSON.stringify(body),
      });

      if (data.user.role !== role) {
        throw new Error(
          `Access denied. This account is not registered as ${role}.`
        );
      }

      localStorage.setItem('lumosToken', data.token);
      onLogin(data.user);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal show d-block" tabIndex="-1">
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">

          <div className="modal-header">
            <h5 className="modal-title fw-bold">
              <i className={`bi ${portal.icon} me-2`}></i>
              {portal.title}
            </h5>
            <button className="btn-close" onClick={onClose}></button>
          </div>

          <div className="modal-body p-4">

            <p className="text-secondary text-center mb-4">
              {portal.subtitle}
            </p>

            <form onSubmit={handleSubmit}>

              {!isLogin && role === 'user' && (
                <div className="mb-3">
                  <label className="form-label">Full Name</label>
                  <input
                    type="text"
                    className="form-control"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
              )}

              <div className="mb-3">
                <label className="form-label">Email Address</label>
                <input
                  type="email"
                  className="form-control"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Password</label>
                <input
                  type="password"
                  className="form-control"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={6}
                  required
                />
              </div>

              {error && (
                <div className="alert alert-danger">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="btn btn-dark w-100"
                disabled={loading}
              >
                {loading
                  ? 'Please wait...'
                  : isLogin
                    ? 'Sign In'
                    : 'Create Account'}
              </button>

            </form>

            {role === 'user' && (
              <p className="text-center mt-3 mb-0">
                {isLogin
                  ? "Don't have an account?"
                  : 'Already have an account?'}{' '}

                <button
                  className="btn btn-link p-0"
                  onClick={() => {
                    setIsLogin(!isLogin);
                    setError('');
                  }}
                >
                  {isLogin ? 'Register' : 'Login'}
                </button>
              </p>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}

export default AuthModal;
