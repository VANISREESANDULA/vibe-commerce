import React, { useState } from "react";

export default function Cart({ items, total, onRemove, onUpdate, onClearCart }) {
  const [showCheckout, setShowCheckout] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);
  const [receiptData, setReceiptData] = useState(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const formatINR = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(amount);
  };

  const handleCheckout = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch("http://localhost:4000/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cartItems: items, name, email }),
      });

      if (!res.ok) throw new Error("Checkout failed");
      const data = await res.json();

      alert("✅ Order placed successfully!");
      console.log("Receipt:", data.receipt);

      setReceiptData({
        customer: name,
        email,
        items,
        total,
        receiptId: data.receipt?._id || "R-" + Date.now(),
      });

      setShowCheckout(false);

      if (onClearCart) onClearCart();

      setShowReceipt(true);
    } catch (err) {
      alert("Something went wrong during checkout. Please try again.");
      console.error(err);
    }
  };

  return (
    <div className="bg-amber-50 p-4 rounded-xl shadow">
      <h2 className="text-lg font-semibold mb-3">🛒 Your Cart</h2>

      {items.length === 0 && !showReceipt ? (
        <p className="text-gray-500 text-sm">Your cart is empty.</p>
      ) : (
        <>
          {showReceipt ? (
            <div className="mt-4 border-t pt-3">
              <h3 className="text-md font-bold mb-2">🧾 Order Receipt</h3>
              <p><strong>Name:</strong> {receiptData.customer}</p>
              <p><strong>Email:</strong> {receiptData.email}</p>
              <p><strong>Receipt ID:</strong> {receiptData.receiptId}</p>

              <ul className="divide-y mt-2">
                {receiptData.items.map((item) => (
                  <li key={item.id} className="py-2 flex justify-between text-sm">
                    <span>{item.name} × {item.qty}</span>
                    <span>{formatINR(item.price * item.qty)}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-2 font-semibold text-right">
                Total Paid: {formatINR(receiptData.total)}
              </div>

              <button
                onClick={() => setShowReceipt(false)}
                className="mt-3 px-3 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700"
              >
                Done
              </button>
            </div>
          ) : (
            <>
              <ul className="divide-y">
                {items.map((item) => (
                  <li
                    key={item.id}
                    className="py-3 flex justify-between items-center"
                  >
                    <div>
                      <div className="font-medium text-gray-800">{item.name}</div>
                      <div className="text-sm text-gray-600">
                        {formatINR(item.price)} × {item.qty}
                      </div>
                    </div>

                    <div className="flex space-x-2 items-center">
                      <button
                        onClick={() => onUpdate(item.id, item.qty - 1)}
                        className="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300 transition"
                        disabled={item.qty <= 1}
                      >
                        −
                      </button>

                      <span className="min-w-6 text-center">{item.qty}</span>

                      <button
                        onClick={() => onUpdate(item.id, item.qty + 1)}
                        className="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300 transition"
                      >
                        +
                      </button>

                      <button
                        onClick={() => onRemove(item.id)}
                        className="px-2 py-1 bg-red-500 text-white rounded hover:bg-red-600 transition"
                      >
                        ✕
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-4 border-t pt-3 text-right">
                <div className="font-semibold text-gray-800 mb-2">
                  Total: {formatINR(total)}
                </div>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}


