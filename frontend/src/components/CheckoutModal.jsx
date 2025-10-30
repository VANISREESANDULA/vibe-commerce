import React, { useState } from "react";

export default function CheckoutModal({ total, items, onClose, onCartCleared }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [showReceipt, setShowReceipt] = useState(false);
  const [receiptData, setReceiptData] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const formatINR = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(amount);
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    setIsProcessing(true);

    try {
      const response = await fetch("http://localhost:4000/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, cartItems: items }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Checkout failed");

      setReceiptData(data.receipt);
      setShowReceipt(true);

      await fetch("http://localhost:4000/api/cart", { method: "DELETE" });

      if (onCartCleared) onCartCleared();

    } catch (error) {
      console.error("Checkout Error:", error);
      alert("Something went wrong during checkout. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-amber-50 bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-lg w-[400px] max-h-[90vh] overflow-y-auto">

        {!showReceipt && (
          <>
            <h2 className="text-xl font-semibold mb-4">Checkout</h2>
            <form onSubmit={handleCheckout} className="space-y-3">
              <input
                type="text"
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full border p-2 rounded"
              />
              <input
                type="email"
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full border p-2 rounded"
              />
              <button
                type="submit"
                disabled={isProcessing}
                className="w-full bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700 disabled:opacity-60"
              >
                {isProcessing ? "Processing..." : "Place Order"}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="w-full mt-2 bg-gray-300 py-2 rounded hover:bg-gray-400"
              >
                Cancel
              </button>
            </form>
          </>
        )}

        {showReceipt && receiptData && (
          <>
            <h2 className="text-lg font-semibold mb-2 text-center">
              🧾 Order Receipt
            </h2>
            <p className="text-sm text-gray-600 mb-1">
              <strong>Order ID:</strong> {receiptData.id}
            </p>
            <p className="text-sm text-gray-700">Name: {receiptData.name}</p>
            <p className="text-sm text-gray-700">Email: {receiptData.email}</p>
            <p className="text-sm text-gray-700 mb-3">
              Date: {new Date(receiptData.timestamp).toLocaleString()}
            </p>

            <ul className="divide-y mb-2">
              {receiptData.items.map((item) => (
                <li key={item.id} className="py-1 flex justify-between text-sm">
                  <span>
                    {item.name} × {item.qty}
                  </span>
                  <span>{formatINR(item.price * item.qty)}</span>
                </li>
              ))}
            </ul>

            <div className="border-t pt-2 font-semibold text-right">
              Total: {formatINR(receiptData.total)}
            </div>

            <div className="mt-4 flex flex-col gap-2">
              <button
                onClick={() => {
                  alert("✅ Order placed successfully!");
                  onClose();
                }}
                className="w-full bg-green-600 text-white py-2 rounded hover:bg-green-700"
              >
                Done
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

