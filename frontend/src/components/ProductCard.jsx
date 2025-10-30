import React from 'react'

export default function ProductCard({ product, onAdd }) {
    return (
        <div  className="bg-amber-50 border rounded p-4 flex flex-col " >
            <div className="flex-1"data-aos="fade-left" >
                <div className="h-40 bg-gray-100 rounded flex items-center justify-center mb-4" data-aos="flip-up">Image</div>
                <h3 className="font-semibold">{product.name}</h3>
                <p className="mt-2 text-lg">₹{product.price.toFixed(2)}</p>
            </div>
            <button onClick={onAdd} className="mt-4 px-3 py-2 rounded bg-green-600 text-white">Add to Cart</button>
        </div>
    )
}