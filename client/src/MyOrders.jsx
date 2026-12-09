
import { useEffect, useState } from 'react';
import { apiRequest } from './utils/api';

function MyOrders({ onClose }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadOrders = async () => {
      try {
        const data = await apiRequest('/orders/my-orders');
        setOrders(data.orders || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, []);

  return (
    <div className="modal show d-block" tabIndex="-1">
      <div className="modal-dialog modal-dialog-centered modal-lg">
        <div className="modal-content">

          <div className="modal-header">
            <h5 className="fw-bold">My Orders</h5>
            <button className="btn-close" onClick={onClose}></button>
          </div>

          <div className="modal-body">

            {loading ? (
              <div className="text-center py-4">
                <div className="spinner-border"></div>
                <p className="mt-2">Loading orders...</p>
              </div>
            ) : error ? (
              <div className="alert alert-danger">{error}</div>
            ) : orders.length === 0 ? (
              <div className="text-center py-4">
                <i className="bi bi-box-seam fs-1"></i>
                <h5 className="mt-3">No orders yet</h5>
              </div>
            ) : (
              orders.map((order) => (
                <div className="border rounded p-3 mb-3" key={order._id}>

                  <div className="d-flex justify-content-between flex-wrap">
                    <strong>Order #{order._id.slice(-8)}</strong>
                    <span className="badge bg-success">
                      {order.orderStatus}
                    </span>
                  </div>

                  <small className="text-secondary">
                    {new Date(order.createdAt).toLocaleDateString('en-IN')}
                  </small>

                  <hr />

                  {order.items.map((item, index) => (
                    <div key={index} className="d-flex justify-content-between mb-2">
                      <span>{item.name} × {item.quantity}</span>
                      <span>
                        ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                      </span>
                    </div>
                  ))}

                  <hr />

                  <div className="d-flex justify-content-between">
                    <strong>Total</strong>
                    <strong>
                      ₹{order.totalAmount.toLocaleString('en-IN')}
                    </strong>
                  </div>

                  <small className="text-success">
                    Payment: {order.paymentStatus}
                  </small>

                </div>
              ))
            )}

          </div>

          <div className="modal-footer">
            <button className="btn btn-dark" onClick={onClose}>
              Close
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}

export default MyOrders;
