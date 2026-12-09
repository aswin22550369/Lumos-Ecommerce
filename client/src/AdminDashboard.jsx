
import { useEffect, useState } from "react";
import { apiRequest } from "./utils/api";

function AdminDashboard({ onClose }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadStats = async () => {
      try {
        const data = await apiRequest("/admin/stats");
        setStats(data.stats);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, []);

  const cards = stats
    ? [
        { title: "Total Orders", value: stats.totalOrders, icon: "bi-bag-check" },
        {
          title: "Total Revenue",
          value: `₹${stats.totalRevenue.toLocaleString("en-IN")}`,
          icon: "bi-currency-rupee",
        },
        { title: "Total Customers", value: stats.totalCustomers, icon: "bi-people" },
        { title: "Pending Orders", value: stats.pendingOrders, icon: "bi-clock-history" },
        { title: "Delivered Orders", value: stats.deliveredOrders, icon: "bi-truck" },
      ]
    : [];

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3 className="fw-bold">Admin Sales Dashboard</h3>
        <button className="btn btn-outline-secondary" onClick={onClose}>
          Close
        </button>
      </div>

      {loading && <p>Loading dashboard statistics...</p>}

      {error && <div className="alert alert-danger">{error}</div>}

      {stats && (
        <div className="row g-3">
          {cards.map((card) => (
            <div className="col-12 col-sm-6 col-lg-4" key={card.title}>
              <div className="card shadow-sm h-100">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <p className="text-muted mb-2">{card.title}</p>
                      <h3 className="fw-bold mb-0">{card.value}</h3>
                    </div>
                    <i className={`bi ${card.icon} fs-1 text-primary`}></i>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;
