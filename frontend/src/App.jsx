import React, { useEffect, useState } from "react";
import axios from "axios";
import AOS from "aos";
import 'aos/dist/aos.css'
import Cart from "./components/Cart";
import CheckoutModal from "./components/CheckoutModal";
import bgImage from "./Assests/img.jpg"

export default function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState({ items: [], total: 0 });
  const [showCheckout, setShowCheckout] = useState(false);
  const [receipt, setReceipt] = useState(null);

  const API_BASE = "http://localhost:4000/api"; 
  // useEffect(() => {
  //   AOS.init({
  //     duration: 800, 
  //     once: true,    
  //   });
  // }, []);
  useEffect(() => {
    AOS.init(); 
    }, []);
  const loadProducts = async () => {
    try {
      const res = await axios.get(`${API_BASE}/products`);
      setProducts(res.data);
    } catch (err) {
      console.error("Error loading products:", err);
    }
  };

  const loadCart = async () => {
    try {
      const res = await axios.get(`${API_BASE}/cart`);
      setCart(res.data);
    } catch (err) {
      console.error("Error loading cart:", err);
    }
  };

  useEffect(() => {
    loadProducts();
    loadCart();
  }, [cart]);

  const addToCart = async (productId) => {
    try {
      await axios.post(`${API_BASE}/cart`, { productId, qty: 1 });
      await loadCart();
    } catch (err) {
      console.error("Error adding to cart:", err);
    }
  };

  const formatINR = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(amount);
  };

  const removeItem = async (id) => {
    try {
      await axios.delete(`${API_BASE}/cart/${id}`);
      await loadCart();
    } catch (err) {
      console.error("Error removing item:", err);
    }
  };

  const handleUpdate = async (id, qty) => {
    try {
      await axios.post(`${API_BASE}/cart/${id}`, { qty });
      await loadCart();
    } catch (err) {
      console.error("Error updating quantity:", err);
    }
  };

  const handleCheckout = async (form) => {
    try {
      const res = await axios.post(`${API_BASE}/checkout`, {
        cartItems: cart.items,
        name: form.name,
        email: form.email,
      });
      setReceipt(res.data.receipt);
      setShowCheckout(false);
      await loadCart();
      return res.data.receipt; 
    } catch (err) {
      console.error("Error during checkout:", err);
      throw err;
    }
  };

  return (
    <div  data-aos="zoom-in-left" data-aos-delay={100}className="min-h-screen bg-gray-50 p-6"   style={{ backgroundImage: `url(${bgImage})` }}>
      <header className="max-w-6xl mx-auto flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-black-500">
          🛍️ Vibe Commerce – Mock Cart
        </h1>
        <div className="space-x-2">
          <button
            className="px-3 py-2 rounded bg-indigo-600 text-white hover:bg-indigo-700"
            onClick={() => setShowCheckout(true)}
          >
            Checkout
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto grid md:grid-cols-4 gap-6">
        <section className="md:col-span-3">
          <h2 className="text-xl font-semibold mb-4 text-black-700">Products</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {products.map((p) => (
              <div
                key={p.id}
                className="border rounded-xl bg-white p-3 shadow-sm hover:shadow-md transition"
              >
                <img
                  src={p.image}
                  alt={p.name}
                  className="w-full h-48 object-cover rounded-md"
                />
                <h3 className="text-lg font-semibold mt-3 text-gray-800">
                  {p.name}
                </h3>
                <p className="text-gray-600 mb-2">{formatINR(p.price)}</p>
                <button
                  onClick={() => addToCart(p.id)}
                  className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition"
                >
                  Add to Cart
                </button>
              </div>
            ))}
          </div>
        </section>


        <aside className="md:col-span-1">
          <Cart
            items={cart.items}
            total={cart.total}
            onRemove={removeItem}
            onUpdate={handleUpdate}
            onClearCart={() => setCartItems([])}
          />
        </aside>
      </main>

      {showCheckout && (
        <CheckoutModal
          isOpen={showCheckout}
          onClose={() => setShowCheckout(false)}
          onCheckout={handleCheckout}
        />
      )}

      {receipt && (
        <div className="fixed bottom-6 right-6 bg-white p-4 shadow-lg rounded-xl border border-gray-200 max-w-sm">
          <h3 className="font-semibold text-gray-800 mb-2">🧾 Receipt</h3>
          <div className="text-gray-600">Total: {formatINR(receipt.total)}</div>
          <div className="text-gray-600">
            Time: {new Date(receipt.timestamp).toLocaleString()}
          </div>
        </div>
      )}
    </div>
  );
}

