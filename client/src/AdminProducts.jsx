
import { useEffect, useState } from 'react';
import { apiRequest } from './utils/api';

function AdminProducts({ onClose, onProductsChanged, user }) {
  const emptyForm = {
    name: '',
    description: '',
    price: '',
    category: 'Electronics',
    stock: '',
  };

  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [image, setImage] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

 const loadProducts = async () => {
  try {
    const data = await apiRequest('/products?limit=50');
    const allProducts = data.products || [];

    if (user?.role === 'salesperson') {
      const myProducts = allProducts.filter((product) => {
        const creatorId =
          typeof product.createdBy === 'object'
            ? product.createdBy?._id
            : product.createdBy;

        return creatorId?.toString() === (user?._id || user?.id)?.toString();
      });

      setProducts(myProducts);
    } else {
      setProducts(allProducts);
    }
  } catch (err) {
    setError(err.message);
  }
};

  useEffect(() => {
    loadProducts();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleEdit = (product) => {
    setEditingId(product._id);
    setForm({
      name: product.name,
      description: product.description,
      price: product.price,
      category: product.category,
      stock: product.stock,
    });
    setImage(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      let images = [];

      if (editingId) {
        const existing = products.find(p => p._id === editingId);
        images = existing?.images || [];
      }

      if (image) {
        const formData = new FormData();
        formData.append('image', image);

        const uploadData = await apiRequest('/products/upload-image', {
          method: 'POST',
          body: formData,
        });

        images = [...images, uploadData.image];
      }

      const productData = {
        ...form,
        price: Number(form.price),
        stock: Number(form.stock),
        images,
      };

      if (editingId) {
        await apiRequest(`/products/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(productData),
        });
        alert('Product updated successfully!');
      } else {
        await apiRequest('/products', {
          method: 'POST',
          body: JSON.stringify(productData),
        });
        alert('Product created successfully!');
      }

      setForm(emptyForm);
      setImage(null);
      setEditingId(null);
      await loadProducts();
      onProductsChanged?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) {
      return;
    }

    try {
      await apiRequest(`/products/${id}`, {
        method: 'DELETE',
      });

      await loadProducts();
      onProductsChanged?.();
      alert('Product deleted successfully!');
    } catch (err) {
      setError(err.message);
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
    setImage(null);
  };

  return (
    <div className="modal show d-block" tabIndex="-1">
      <div className="modal-dialog modal-dialog-centered modal-xl modal-dialog-scrollable">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="fw-bold">
  {user?.role === 'salesperson'
    ? 'Salesperson - My Products'
    : 'Admin - Manage All Products'}
</h5>
            <button className="btn-close" onClick={onClose}></button>
          </div>

          <div className="modal-body">
            {error && (
              <div className="alert alert-danger">{error}</div>
            )}

            <form onSubmit={handleSubmit} className="border rounded p-3 mb-4">
              <h6 className="fw-bold mb-3">
                {editingId ? 'Edit Product' : 'Add New Product'}
              </h6>

              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label">Product Name</label>
                  <input
                    className="form-control"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Category</label>
                  <select
                    className="form-select"
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                  >
                    <option>Electronics</option>
                    <option>Fashion</option>
                    <option>Home</option>
                    <option>Accessories</option>
                    <option>Sports</option>
                    <option>Other</option>
                  </select>
                </div>

                <div className="col-md-6">
                  <label className="form-label">Price (₹)</label>
                  <input
                    className="form-control"
                    type="number"
                    min="0"
                    step="0.01"
                    name="price"
                    value={form.price}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">Stock</label>
                  <input
                    className="form-control"
                    type="number"
                    min="0"
                    name="stock"
                    value={form.stock}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-12">
                  <label className="form-label">Description</label>
                  <textarea
                    className="form-control"
                    rows="3"
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="col-12">
                  <label className="form-label">Product Image</label>
                  <input
                    className="form-control"
                    type="file"
                    accept="image/*"
                    onChange={(e) => setImage(e.target.files[0] || null)}
                  />
                  <small className="text-muted">
                    Image uploads are handled by Cloudinary.
                  </small>
                </div>
              </div>

              <div className="d-flex gap-2 mt-3">
                <button
                  className="btn btn-dark"
                  type="submit"
                  disabled={loading}
                >
                  {loading
                    ? 'Saving...'
                    : editingId
                    ? 'Update Product'
                    : 'Add Product'}
                </button>

                {editingId && (
                  <button
                    className="btn btn-secondary"
                    type="button"
                    onClick={cancelEdit}
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>

            <h6 className="fw-bold mb-3">Existing Products</h6>

            {products.map(product => (
              <div
                key={product._id}
                className="border rounded p-3 mb-2 d-flex align-items-center gap-3"
              >
                <img
                  src={
                    product.images?.[0]?.url ||
                    'https://placehold.co/100x100?text=Lumos'
                  }
                  alt={product.name}
                  style={{
                    width: 75,
                    height: 75,
                    objectFit: 'cover',
                  }}
                />

                <div className="flex-grow-1">
                  <strong>{product.name}</strong>
                  <div className="text-muted small">
                    {product.category} · ₹{product.price} · Stock: {product.stock}
                  </div>
                </div>

                <button
                  className="btn btn-outline-primary btn-sm"
                  onClick={() => handleEdit(product)}
                >
                  Edit
                </button>

                <button
                  className="btn btn-outline-danger btn-sm"
                  onClick={() => handleDelete(product._id)}
                >
                  Delete
                </button>
              </div>
            ))}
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

export default AdminProducts;
