
import { useState } from 'react';
import { apiRequest } from './utils/api';

function Checkout({ onClose, onSuccess }) {
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const scriptLoaded = await loadRazorpayScript();

      if (!scriptLoaded) {
        throw new Error('Unable to load Razorpay. Check your internet connection.');
      }

      const data = await apiRequest('/orders/razorpay/create', {
        method: 'POST',
        body: JSON.stringify({
          shippingAddress: formData,
        }),
      });

      const options = {
        key: data.key,
        amount: data.razorpayOrder.amount,
        currency: data.razorpayOrder.currency,
        name: 'LUMOS',
        description: 'Lumos Shopping Order',
        order_id: data.razorpayOrder.id,

        prefill: {
          name: formData.fullName,
          contact: formData.phone,
        },

        theme: {
          color: '#212529',
        },

        handler: async (response) => {
          try {
            setLoading(true);

            await apiRequest('/orders/razorpay/verify', {
              method: 'POST',
              body: JSON.stringify({
                orderId: data.orderId,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });

            alert('Payment successful! Your order is confirmed.');
            onSuccess();
          } catch (err) {
            setError(err.message);
            setLoading(false);
          }
        },

        modal: {
          ondismiss: () => {
            setLoading(false);
          },
        },
      };

      const razorpay = new window.Razorpay(options);

      razorpay.on('payment.failed', (response) => {
        setError(
          response.error?.description || 'Payment failed. Please try again.'
        );
        setLoading(false);
      });

      razorpay.open();
      setLoading(false);

    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="modal show d-block" tabIndex="-1">
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">

          <div className="modal-header">
            <h5 className="modal-title fw-bold">
              Shipping Details
            </h5>
            <button
              className="btn-close"
              onClick={onClose}
            ></button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="modal-body">

              {error && (
                <div className="alert alert-danger">
                  {error}
                </div>
              )}

              {[
                ['fullName', 'Full Name'],
                ['phone', 'Phone Number'],
                ['address', 'Full Address'],
                ['city', 'City'],
                ['state', 'State'],
                ['postalCode', 'Postal Code'],
                ['country', 'Country'],
              ].map(([name, label]) => (
                <div className="mb-3" key={name}>
                  <label className="form-label">{label}</label>
                  <input
                    type="text"
                    className="form-control"
                    name={name}
                    value={formData[name]}
                    onChange={handleChange}
                    required
                  />
                </div>
              ))}

            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={onClose}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="btn btn-dark"
                disabled={loading}
              >
                {loading ? 'Processing...' : 'Pay with Razorpay'}
              </button>
            </div>
          </form>

        </div>
      </div>
    </div>
  );
}

export default Checkout;
