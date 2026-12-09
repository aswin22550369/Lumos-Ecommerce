
import { useState, useEffect } from 'react';
import { apiRequest } from './utils/api';
import AuthModal from './AuthModal';
import Checkout from './Checkout';
import MyOrders from './MyOrders';
import AdminOrders from './AdminOrders';
import AdminProducts from './AdminProducts';
import AdminUsers from './AdminUsers';
import AdminDashboard from './AdminDashboard';
import Wishlist from './Wishlist';
import './App.css';

function App() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
 const [cartItems, setCartItems] = useState([]);
const [products, setProducts] = useState([]);
const [loadingProducts, setLoadingProducts] = useState(true);
const [productError, setProductError] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showCart, setShowCart] = useState(false);
  const [user, setUser] = useState(null);
const [showAuth, setShowAuth] = useState(false);
const [authRole, setAuthRole] = useState('user');
const [showCheckout, setShowCheckout] = useState(false);
const [showOrders, setShowOrders] = useState(false);
const [showAdminOrders, setShowAdminOrders] = useState(false);
const [showAdminProducts, setShowAdminProducts] = useState(false);
const [showAdminUsers, setShowAdminUsers] = useState(false);
const [showAdminDashboard, setShowAdminDashboard] = useState(false);
const [showWishlist, setShowWishlist] = useState(false);
const [wishlistIds, setWishlistIds] = useState([]);
const [minPrice, setMinPrice] = useState('');
const [maxPrice, setMaxPrice] = useState('');
useEffect(() => {
  const restoreUser = async () => {
    const token = localStorage.getItem('lumosToken');

    if (!token) return;

    try {
      const data = await apiRequest('/auth/me');
setUser(data.user);
await loadCart();
    } catch (error) {
      localStorage.removeItem('lumosToken');
      setUser(null);
    }
  };

  restoreUser();
}, []);
const loadCart = async () => {
  try {
    const data = await apiRequest('/cart');

    setCartItems(
      (data.items || []).map((item) => ({
        ...item,
        product: {
          ...item.product,
          id: item.product._id,
          image:
            item.product.images?.[0]?.url ||
            'https://placehold.co/500x500?text=Lumos+Product',
        },
      }))
    );
  } catch (error) {
    console.error('Unable to load cart:', error.message);
  }
};

 // Load products from MongoDB
useEffect(() => {
  const loadProducts = async () => {
    try {
      setLoadingProducts(true);
      const data = await apiRequest('/products');
      setProducts(
  (data.products || []).map((product) => ({
    ...product,
    id: product._id,
    image:
      product.images?.[0]?.url ||
      'https://placehold.co/500x500?text=Lumos+Product',
  }))
);
      setProductError('');
    } catch (error) {
      setProductError(error.message);
    } finally {
      setLoadingProducts(false);
    }
  };

  loadProducts();
}, []);
  const categories = [
    { icon: 'bi-grid', name: 'All' },
    { icon: 'bi-phone', name: 'Electronics' },
    { icon: 'bi-watch', name: 'Accessories' },
    { icon: 'bi-bag', name: 'Fashion' },
    { icon: 'bi-house', name: 'Home & Living' }
  ];
// Load customer's saved wishlist
useEffect(() => {
  const loadWishlist = async () => {
    if (user?.role !== 'user') {
      setWishlistIds([]);
      return;
    }

    try {
      const data = await apiRequest('/wishlist');
      setWishlistIds(
        (data.products || []).map((product) => product._id)
      );
    } catch (error) {
      console.error('Wishlist loading failed:', error.message);
    }
  };

  loadWishlist();
}, [user]);
  // Search and category filtering
  // Search, category, and price filtering
const filteredProducts = products.filter(product => {
  const matchesSearch =
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.category.toLowerCase().includes(searchTerm.toLowerCase());

  const matchesCategory =
    selectedCategory === 'All' ||
    product.category === selectedCategory;

  const matchesMinPrice =
    minPrice === '' || product.price >= Number(minPrice);

  const matchesMaxPrice =
    maxPrice === '' || product.price <= Number(maxPrice);

  return (
    matchesSearch &&
    matchesCategory &&
    matchesMinPrice &&
    matchesMaxPrice
  );
});

  // Calculate total cart quantity
  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  // Calculate cart total
  const cartTotal = cartItems.reduce(
    (total, item) => total + item.product.price * item.quantity,
    0
  );

  // Add product to cart
  const addToCart = async (product) => {
  if (!user) {
    setAuthRole('user');
setShowAuth(true);
    return;
  }

  try {
    await apiRequest('/cart/add', {
      method: 'POST',
      body: JSON.stringify({
        productId: product.id,
        quantity: 1,
      }),
    });

    await loadCart();
    alert('Product added to cart successfully!');
  } catch (error) {
    alert(error.message);
  }
};
const toggleWishlist = async (product) => {
  if (!user) {
    setAuthRole('user');
    setShowAuth(true);
    return;
  }

  if (user.role !== 'user') {
    alert('Wishlist is available only for customers.');
    return;
  }

  const productId = product._id;

  try {
    if (wishlistIds.includes(productId)) {
      await apiRequest(`/wishlist/remove/${productId}`, {
        method: 'DELETE',
      });

      setWishlistIds((current) =>
        current.filter((id) => id !== productId)
      );
    } else {
      await apiRequest('/wishlist/add', {
        method: 'POST',
        body: JSON.stringify({ productId }),
      });

      setWishlistIds((current) => [...current, productId]);
    }
  } catch (error) {
    alert(error.message);
  }
};

  // Remove product from cart
 // Remove product from MongoDB cart
const removeFromCart = async (itemId) => {
  try {
    await apiRequest(`/cart/remove/${itemId}`, {
      method: 'DELETE',
    });

    await loadCart();
  } catch (error) {
    alert(error.message);
  }
};

// Update product quantity in MongoDB cart
const updateQuantity = async (itemId, change) => {
  const item = cartItems.find(
    (cartItem) => cartItem._id === itemId
  );

  if (!item) return;

  const newQuantity = item.quantity + change;

  if (newQuantity <= 0) {
    await removeFromCart(itemId);
    return;
  }

  try {
    await apiRequest(`/cart/update/${itemId}`, {
      method: 'PUT',
      body: JSON.stringify({
        quantity: newQuantity,
      }),
    });

    await loadCart();
  } catch (error) {
    alert(error.message);
  }
};

  const scrollToProducts = () => {
    document.getElementById('products')?.scrollIntoView({
      behavior: 'smooth'
    });
  };

  return (
    <>
    {showAuth && (
  <AuthModal
    role={authRole}
    onClose={() => setShowAuth(false)}
    onLogin={(loggedInUser) => {
      setUser(loggedInUser);
      loadCart();
    }}
  />
)}
   {showCheckout && (
  <Checkout
    onClose={() => setShowCheckout(false)}
    onSuccess={() => {
      setShowCheckout(false);
      setShowCart(false);
      loadCart();
    }}
  />
)}
{showOrders && (
  <MyOrders
    onClose={() => setShowOrders(false)}
  />
)}
{showAdminOrders && (
  <AdminOrders
    onClose={() => setShowAdminOrders(false)}
    user={user}
  />
)}
{showAdminProducts && (
 <AdminProducts
  onClose={() => setShowAdminProducts(false)}
  onProductsChanged={async () => {
    const data = await apiRequest('/products?limit=50');
    setProducts(
      (data.products || []).map((product) => ({
        ...product,
        id: product._id,
        image:
          product.images?.[0]?.url ||
          'https://placehold.co/500x500?text=Lumos+Product',
      }))
    );
  }}
  user={user}
/>
)}
{showAdminUsers && (
  <AdminUsers
    onClose={() => setShowAdminUsers(false)}
  />
)}
{showAdminDashboard && (
  <AdminDashboard
    onClose={() => setShowAdminDashboard(false)}
  />
)}
{showWishlist && (
  <Wishlist
    onClose={() => setShowWishlist(false)}
    onAddToCart={addToCart}
  />
)}
     
{/* RESPONSIVE NAVBAR */}
<nav className="navbar navbar-expand-xl navbar-dark bg-dark py-3">
  <div className="container-fluid px-3 px-lg-4">

    {/* Logo */}
    <a className="navbar-brand fw-bold fs-3 me-3" href="#">
      <i className="bi bi-lightning-charge-fill text-warning"></i> LUMOS
    </a>

    {/* Mobile menu button */}
    <button
      className="navbar-toggler"
      type="button"
      data-bs-toggle="collapse"
      data-bs-target="#navbarMenu"
      aria-controls="navbarMenu"
      aria-expanded="false"
      aria-label="Toggle navigation"
    >
      <span className="navbar-toggler-icon"></span>
    </button>

    {/* Navbar content */}
    <div className="collapse navbar-collapse" id="navbarMenu">

      {/* Search */}
      <div className="flex-grow-1 mx-xl-4 my-3 my-xl-0"
           style={{ maxWidth: "500px" }}>
        <input
          type="search"
          className="form-control"
          placeholder="Search products..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Navigation actions */}
      <div className="d-flex flex-wrap align-items-center justify-content-xl-end gap-2">

        {/* Login / User */}
        {user ? (
          <div className="d-flex align-items-center flex-wrap gap-2 text-white">
            <span className="text-white">
              <i className="bi bi-person-circle me-1"></i>
              {user.name}
            </span>

            <button
              className="btn btn-outline-light btn-sm"
              onClick={() => {
                localStorage.removeItem('lumosToken');
                setUser(null);
                setCartItems([]);
              }}
            >
              Logout
            </button>
          </div>
        ) : (
          <div className="d-flex flex-wrap gap-2">
            <button
              className="btn btn-outline-light btn-sm"
              onClick={() => {
                setAuthRole('user');
                setShowAuth(true);
              }}
            >
              Customer Login
            </button>

            <button
              className="btn btn-outline-warning btn-sm"
              onClick={() => {
                setAuthRole('salesperson');
                setShowAuth(true);
              }}
            >
              Sales Login
            </button>

            <button
              className="btn btn-warning btn-sm"
              onClick={() => {
                setAuthRole('admin');
                setShowAuth(true);
              }}
            >
              Admin Login
            </button>
          </div>
        )}

        {/* Customer orders */}
        {user && (
          <button
            className="btn btn-outline-light btn-sm"
            onClick={() => setShowOrders(true)}
          >
            <i className="bi bi-box-seam me-1"></i> My Orders
          </button>
        )}

        {/* Admin and Salesperson controls */}
        {(user?.role === 'admin' || user?.role === 'salesperson') && (
          <>
            <button
              className="btn btn-warning btn-sm"
              onClick={() => setShowAdminOrders(true)}
            >
              <i className="bi bi-clipboard-check me-1"></i>
              Manage Orders
            </button>

            <button
              className="btn btn-outline-warning btn-sm"
              onClick={() => setShowAdminProducts(true)}
            >
              <i className="bi bi-box-seam me-1"></i>
              Manage Products
            </button>
          </>
        )}

        {/* Admin-only controls */}
        {user?.role === 'admin' && (
          <>
            <button
              className="btn btn-outline-info btn-sm"
              onClick={() => setShowAdminUsers(true)}
            >
              Manage Users
            </button>

            <button
              className="btn btn-outline-primary btn-sm"
              onClick={() => setShowAdminDashboard(true)}
            >
              <i className="bi bi-speedometer2 me-1"></i>
              Sales Dashboard
            </button>
          </>
        )}

        {/* Customer wishlist */}
        {user?.role === 'user' && (
          <button
            className="btn btn-outline-danger btn-sm"
            onClick={() => setShowWishlist(true)}
          >
            <i className="bi bi-heart me-1"></i>
            Wishlist
          </button>
        )}

        {/* Cart */}
        <button
          className="btn btn-outline-light btn-sm"
          onClick={() => setShowCart(true)}
        >
          <i className="bi bi-cart3 me-1"></i>
          Cart ({cartCount})
        </button>

      </div>
    </div>
  </div>
</nav>


      {/* HERO SECTION */}
      <section className="hero-section">
        <div className="container">
          <div className="row align-items-center min-vh-50">

            <div className="col-lg-6 py-5">

              <span className="badge bg-warning text-dark mb-3">
                NEW COLLECTION
              </span>

              <h1 className="display-3 fw-bold">
                Discover Your Next Favourite.
              </h1>

              <p className="lead text-secondary my-4">
                Explore quality products, amazing deals and a smarter
                shopping experience with Lumos.
              </p>

              <button
                className="btn btn-dark btn-lg px-4"
                onClick={scrollToProducts}
              >
                Shop Now <i className="bi bi-arrow-right"></i>
              </button>

            </div>

            <div className="col-lg-6 text-center py-4">
              <img
                src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=900"
                alt="Lumos shopping collection"
                className="img-fluid rounded-4 hero-image"
              />
            </div>

          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="container py-5">

        <h2 className="fw-bold mb-4 text-center">
          Shop by Category
        </h2>

        <div className="row g-3">

          {categories.filter(category => category.name !== 'All').map(category => (
            <div className="col-6 col-md-3" key={category.name}>

              <div
                className={`category-card text-center p-4 ${
                  selectedCategory === category.name ? 'active-category' : ''
                }`}
                onClick={() => {
                  setSelectedCategory(category.name);
                  scrollToProducts();
                }}
              >

                <i className={`bi ${category.icon} fs-1`}></i>

                <h6 className="mt-3 mb-0 fw-semibold">
                  {category.name}
                </h6>

              </div>

            </div>
          ))}

        </div>
      </section>

      {/* PRODUCTS */}
      <section className="container py-5" id="products">

        <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">

          <div>
            <h2 className="fw-bold mb-1">
              Featured Products
            </h2>
            <small className="text-secondary">
              {filteredProducts.length} products found
            </small>
          </div>

          <button
            className="btn btn-outline-dark"
            onClick={() => {
              setSelectedCategory('All');
              setSearchTerm('');
            }}
          >
            View All Products
          </button>

        </div>

        {/* Category filter buttons */}
        <div className="d-flex gap-2 flex-wrap mb-4">

          {categories.map(category => (
            <button
              key={category.name}
              className={`btn ${
                selectedCategory === category.name
                  ? 'btn-dark'
                  : 'btn-outline-dark'
              }`}
              onClick={() => setSelectedCategory(category.name)}
            >
              {category.name}
            </button>
          ))}

        </div>
                {/* Price Range Filter */}
        <div className="row g-3 align-items-end mb-4">

          <div className="col-6 col-md-3">
            <label className="form-label fw-semibold">
              Minimum Price (₹)
            </label>
            <input
              type="number"
              className="form-control"
              placeholder="Min price"
              min="0"
              value={minPrice}
              onChange={e => setMinPrice(e.target.value)}
            />
          </div>

          <div className="col-6 col-md-3">
            <label className="form-label fw-semibold">
              Maximum Price (₹)
            </label>
            <input
              type="number"
              className="form-control"
              placeholder="Max price"
              min="0"
              value={maxPrice}
              onChange={e => setMaxPrice(e.target.value)}
            />
          </div>

          <div className="col-12 col-md-auto">
            <button
              className="btn btn-outline-dark"
              onClick={() => {
                setMinPrice('');
                setMaxPrice('');
              }}
            >
              Clear Price Filter
            </button>
          </div>

        </div>

        
<div className="row g-4">

  {loadingProducts ? (
    <div className="col-12 text-center py-5">
      <div className="spinner-border text-dark" role="status"></div>
      <p className="mt-3">Loading products...</p>
    </div>

  ) : productError ? (
    <div className="col-12 text-center py-5">
      <h5 className="text-danger">Unable to load products</h5>
      <p className="text-secondary">{productError}</p>
    </div>

  ) : filteredProducts.length > 0 ? (

    filteredProducts.map(product => (
      <div className="col-6 col-md-4 col-lg-3" key={product.id}>
        <div className="card product-card h-100 border-0 shadow-sm">

          <img
            src={product.image}
            className="card-img-top product-image"
            alt={product.name}
          />
          <button
  className={`btn ${
    wishlistIds.includes(product._id)
      ? 'btn-danger'
      : 'btn-outline-danger'
  } position-absolute top-0 end-0 m-2`}
  onClick={() => toggleWishlist(product)}
  title="Add to Wishlist"
>
  <i
    className={`bi ${
      wishlistIds.includes(product._id)
        ? 'bi-heart-fill'
        : 'bi-heart'
    }`}
  ></i>
</button>

          <div className="card-body d-flex flex-column">
            <small className="text-secondary">
              {product.category}
            </small>

            <h6 className="fw-bold mt-2">{product.name}</h6>

            <h5 className="fw-bold">
              ₹{product.price.toLocaleString('en-IN')}
            </h5>

            <button
              className="btn btn-outline-dark w-100 mt-auto mb-2"
              onClick={() => setSelectedProduct(product)}
            >
              View Details
            </button>

            <button
              className="btn btn-dark w-100"
              onClick={() => addToCart(product)}
            >
              <i className="bi bi-cart-plus"></i> Add to Cart
            </button>
          </div>

        </div>
      </div>
    ))

  ) : (
    <div className="col-12 text-center py-5">
      <i className="bi bi-search fs-1 text-secondary"></i>
      <h4 className="mt-3">No products found</h4>
      <p className="text-secondary">
        Try another search or category.
      </p>
      <button
        className="btn btn-dark"
        onClick={() => {
          setSearchTerm('');
          setSelectedCategory('All');
        }}
      >
        Clear Filters
      </button>
    </div>
  )}

</div>
</section>


      {/* PRODUCT DETAILS MODAL */}
      {selectedProduct && (

        <div className="modal show d-block" tabIndex="-1" role="dialog">

          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">

              <div className="modal-header">
                <h5 className="modal-title fw-bold">
                  Product Details
                </h5>

                <button
                  className="btn-close"
                  onClick={() => setSelectedProduct(null)}
                ></button>
              </div>

              <div className="modal-body">

                <img
                  src={selectedProduct.image}
                  alt={selectedProduct.name}
                  className="img-fluid rounded mb-3 w-100"
                />

                <small className="text-secondary">
                  {selectedProduct.category}
                </small>

                <h4 className="fw-bold mt-2">
                  {selectedProduct.name}
                </h4>

                <h5 className="fw-bold">
                  ₹{selectedProduct.price.toLocaleString('en-IN')}
                </h5>

                <p className="text-secondary">
                  {selectedProduct.description}
                </p>

              </div>

              <div className="modal-footer">

                <button
                  className="btn btn-outline-secondary"
                  onClick={() => setSelectedProduct(null)}
                >
                  Close
                </button>

                <button
                  className="btn btn-dark"
                  onClick={() => {
                    addToCart(selectedProduct);
                    setSelectedProduct(null);
                  }}
                >
                  <i className="bi bi-cart-plus"></i> Add to Cart
                </button>

              </div>

            </div>
          </div>

        </div>

      )}

      {/* CART MODAL */}
      {showCart && (

        <div className="modal show d-block" tabIndex="-1" role="dialog">

          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content">

              <div className="modal-header">
                <h5 className="modal-title fw-bold">
                  <i className="bi bi-cart3"></i> Shopping Cart
                </h5>

                <button
                  className="btn-close"
                  onClick={() => setShowCart(false)}
                ></button>
              </div>

              <div className="modal-body">

                {cartItems.length === 0 ? (

                  <div className="text-center py-4">
                    <i className="bi bi-cart-x fs-1 text-secondary"></i>
                    <h5 className="mt-3">Your cart is empty</h5>
                    <p className="text-secondary">
                      Add some products to get started.
                    </p>
                  </div>

                ) : (

                  cartItems.map(item => (

                    <div
                      className="d-flex align-items-center gap-3 border-bottom py-3"
                      key={item.product.id}
                    >

                      <img
                        src={item.product.image}
                        alt={item.product.name}
                        style={{
                          width: '75px',
                          height: '75px',
                          objectFit: 'cover'
                        }}
                        className="rounded"
                      />

                      <div className="flex-grow-1">
                        <h6 className="fw-bold mb-1">
                          {item.product.name}
                        </h6>

                        <small>
                          ₹{item.product.price.toLocaleString('en-IN')}
                        </small>
                      </div>

                      <div className="d-flex align-items-center gap-2">

                        <button
                          className="btn btn-sm btn-outline-dark"
                          onClick={() => updateQuantity(item._id, -1)}
                        >
                          -
                        </button>

                        <span>{item.quantity}</span>

                        <button
                          className="btn btn-sm btn-outline-dark"
                          onClick={() => updateQuantity(item._id, 1)}
                        >
                          +
                        </button>

                      </div>

                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => removeFromCart(item._id)}
                      >
                        <i className="bi bi-trash"></i>
                      </button>

                    </div>

                  ))

                )}

              </div>

              <div className="modal-footer justify-content-between">

                <h5 className="fw-bold mb-0">
                  Total: ₹{cartTotal.toLocaleString('en-IN')}
                </h5>

                <button
  className="btn btn-warning"
  disabled={cartItems.length === 0}
  onClick={() => {
    setShowCart(false);
    setShowCheckout(true);
  }}
>
  Proceed to Checkout
</button>

              </div>

            </div>
          </div>

        </div>

      )}

      {/* MODAL BACKDROP */}
      {(selectedProduct || showCart) && (
        <div
          className="modal-backdrop show"
          onClick={() => {
            setSelectedProduct(null);
            setShowCart(false);
          }}
        ></div>
      )}

      {/* FOOTER */}
      <footer className="bg-dark text-white py-5 mt-5">

        <div className="container text-center">

          <h3 className="fw-bold">
            <i className="bi bi-lightning-charge-fill text-warning"></i> LUMOS
          </h3>

          <p className="text-secondary mt-3">
            Your destination for smarter shopping.
          </p>

          <hr className="border-secondary" />

          <small className="text-secondary">
            © 2026 Lumos. All rights reserved.
          </small>

        </div>
      </footer>

    </>
  );
}

export default App;
