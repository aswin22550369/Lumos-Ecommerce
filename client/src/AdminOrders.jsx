
import { useEffect, useState } from 'react';
import { apiRequest } from './utils/api';

function AdminOrders({ onClose, user }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadOrders = async () => {
    try {
      const data = await apiRequest('/orders');
      setOrders(data.orders || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const updateStatus = async (orderId, status) => {
    try {
      await apiRequest(`/orders/${orderId}/status`, {
        method: 'PUT',
        body: JSON.stringify({ orderStatus: status }),
      });

      await loadOrders();
      alert('Order status updated successfully!');
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="modal show d-block" tabIndex="-1">
      <div className="modal-dialog modal-dialog-centered modal-xl">
        <div className="modal-content">

          <div className="modal-header">
            <h5 className="fw-bold">
  {user?.role === 'salesperson'
    ? 'Salesperson - Manage My Product Orders'
    : 'Admin - Manage All Orders'}
</h5>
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
                No customer orders found.
              </div>
            ) : (
              orders.map((order) => (
                <div className="border rounded p-3 mb-3" key={order._id}>

                  <div className="d-flex justify-content-between flex-wrap">
                    <strong>Order #{order._id.slice(-8)}</strong>
                    <strong>
                      ₹{order.totalAmount.toLocaleString('en-IN')}
                    </strong>
                  </div>

                  <small className="text-secondary">
                    {new Date(order.createdAt).toLocaleString('en-IN')}
                  </small>

                  <hr />

                  <p className="mb-1">
                    <strong>Customer:</strong>{' '}
                    {order.shippingAddress.fullName}
                  </p>

                  <p className="mb-1">
                    <strong>Phone:</strong>{' '}
                    {order.shippingAddress.phone}
                  </p>

                  <p className="mb-1">
                    <strong>Address:</strong>{' '}
                    {order.shippingAddress.address},{' '}
                    {order.shippingAddress.city},{' '}
                    {order.shippingAddress.state} -{' '}
                    {order.shippingAddress.postalCode}
                  </p>

                  <p className="mb-1">
                    <strong>Payment:</strong> {order.paymentStatus}
                  </p>

                  <p className="mb-2">
                    <strong>Items:</strong>{' '}
                    {order.items.map((item) =>
                      `${item.name} × ${item.quantity}`
                    ).join(', ')}
                  </p>

                  <div className="d-flex align-items-center gap-2 flex-wrap">
                    <strong>Order Status:</strong>

                    <select
                      className="form-select"
                      style={{ maxWidth: '220px' }}
                      value={order.orderStatus}
                      onChange={(e) =>
                        updateStatus(order._id, e.target.value)
                      }
                    >
                      {[
                        'pending',
                        'confirmed',
                        'processing',
                        'shipped',
                        'delivered',
                        'cancelled',
                      ].map((status) => (
                        <option key={status} value={status}>
                          {status.charAt(0).toUpperCase() + status.slice(1)}
                        </option>
                      ))}
                    </select>
                  </div>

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

export default AdminOrders;
