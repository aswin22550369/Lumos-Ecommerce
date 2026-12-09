
import { useEffect, useState } from "react";
import { apiRequest } from "./utils/api";

function Wishlist({ onClose, onAddToCart }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadWishlist = async () => {
    try {
      const data = await apiRequest("/wishlist");
      setProducts(data.products || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWishlist();
  }, []);

  const removeProduct = async (productId) => {
    try {
      await apiRequest(`/wishlist/remove/${productId}`, {
        method: "DELETE",
      });
      setProducts((current) =>
        current.filter((product) => product._id !== productId)
      );
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3 className="fw-bold">My Wishlist ❤️</h3>
        <button className="btn btn-outline-secondary" onClick={onClose}>
          Close
        </button>
      </div>

      {loading && <p>Loading your wishlist...</p>}

      {error && <div className="alert alert-danger">{error}</div>}

      {!loading && products.length === 0 && (
        <div className="text-center py-5">
          <h5>Your wishlist is empty</h5>
          <p className="text-muted">Save products you love to find them here.</p>
        </div>
      )}

      <div className="row g-3">
        {products.map((product) => (
          <div className="col-12 col-sm-6 col-lg-4" key={product._id}>
            <div className="card h-100 shadow-sm">
              {product.images?.[0]?.url && (
                <img
                  src={product.images[0].url}
                  className="card-img-top"
                  alt={product.name}
                  style={{ height: "200px", objectFit: "contain" }}
                />
              )}

              <div className="card-body">
                <h5 className="card-title">{product.name}</h5>
                <p className="fw-bold">₹{product.price}</p>

                <div className="d-flex gap-2">
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => onAddToCart(product)}
                  >
                    Add to Cart
                  </button>

                  <button
                    className="btn btn-outline-danger btn-sm"
                    onClick={() => removeProduct(product._id)}
                  >
                    Remove ❤️
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Wishlist;
