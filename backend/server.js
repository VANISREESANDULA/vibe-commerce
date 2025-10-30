const express = require('express');
const cors = require('cors');
const { nanoid } = require('nanoid');
const db = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

const products = [
  { 
    id: 'p1', 
    name: 'Vibe T-Shirt', 
    price: 199.99, 
    image: 'https://th.bing.com/th/id/OIP.N5pYyXdRWyTVPUqfFYBrFAHaHa?w=196&h=196&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3' 
  },
  { 
    id: 'p2', 
    name: 'Vibe Hoodie', 
    price: 499.99, 
    image: 'https://tse1.explicit.bing.net/th/id/OIP.WuT85BUXj-F_0dURdori5AHaHa?rs=1&pid=ImgDetMain&o=7&rm=3' 
  },
  { 
    id: 'p3', 
    name: 'Vibe Mug', 
    price: 99, 
    image: 'https://th.bing.com/th/id/OIP.I67ZihMYB1IeeDtQOXwmBgHaHa?w=207&h=207&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3' 
  },
  { 
    id: 'p4', 
    name: 'Vibe Cap', 
    price: 150.0, 
    image: 'https://tse2.mm.bing.net/th/id/OIP.HJ5GwWVOi7mMTwyirj9j9QHaJQ?rs=1&pid=ImgDetMain&o=7&rm=3' 
  },
  { 
    id: 'p5', 
    name: 'Vibe Lounge chair', 
    price: 1999.0, 
    image: 'https://tse1.explicit.bing.net/th/id/OIP.BLsgc1vQThcN2c8Wcm6L3gHaFj?rs=1&pid=ImgDetMain&o=7&rm=3' 
  },{ 
    id: 'p6', 
    name: 'Earphones', 
    price: 199.99, 
    image: 'https://sensooli.com/wp-content/uploads/2022/11/Vibes-Noise-Reduction-Ear-Plugs-from-sensooli.com-os-vibes-earplugs.jpg' 
  },
  { 
    id: 'p7', 
    name: 'crystal cream', 
    price: 299., 
    image: 'https://cdn10.bigcommerce.com/s-kkhd9h9a/product_images/uploaded_images/ageless-cream-5-oz.jpg' 
  },
  { 
    id: 'p8', 
    name: 'Vibe skincare pack', 
    price: 9999, 
    image: 'https://mir-s3-cdn-cf.behance.net/project_modules/fs/785bdf165058885.64108f3d5970c.jpg' 
  }
];

app.get('/api/products', (req, res) => {
  res.json(products);
});

app.get('/api/cart', (req, res) => {
  const rows = db.prepare('SELECT * FROM cart').all();
  const total = rows.reduce((s, r) => s + r.price * r.qty, 0);
  res.json({ items: rows, total });
});

app.post('/api/cart', (req, res) => {
  const { productId, qty } = req.body;
  const product = products.find(p => p.id === productId);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  const id = nanoid();
  const stmt = db.prepare('INSERT INTO cart (id, productId, name, price, qty) VALUES (?,?,?,?,?)');
  stmt.run(id, product.id, product.name, product.price, qty || 1);
  res.status(201).json({ id, productId: product.id, name: product.name, price: product.price, qty: qty || 1 });
});

app.delete('/api/cart/:id', (req, res) => {
  const id = req.params.id;
  const stmt = db.prepare('DELETE FROM cart WHERE id = ?');
  const info = stmt.run(id);
  if (info.changes === 0) return res.status(404).json({ error: 'Cart item not found' });
  res.json({ success: true });
});

app.post('/api/cart/:id', (req, res) => {
  const id = req.params.id;
  const { qty } = req.body;
  const stmt = db.prepare('UPDATE cart SET qty = ? WHERE id = ?');
  const info = stmt.run(qty, id);
  if (info.changes === 0) return res.status(404).json({ error: 'Cart item not found' });
  res.json({ success: true });
});

app.post('/api/checkout', (req, res) => {
  const { cartItems, name, email } = req.body;
  const rows = db.prepare('SELECT * FROM cart').all();
  const total = rows.reduce((sum, item) => sum + item.price * item.qty, 0);
  const receipt = {
    id: nanoid(),
    name: name || 'Guest',
    email: email || 'N/A',
    total,
    timestamp: new Date().toISOString(),
    items: rows,
  };
  db.prepare('DELETE FROM cart').run();
  res.json({ receipt });
});


app.get('/', (req, res) => {
  res.send('Vibe backend is running successfully!');
});


const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`http://localhost:${PORT}`));

