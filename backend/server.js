const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Low, JSONFile } = require('lowdb');
const { nanoid } = require('nanoid');

const app = express();
app.use(cors());
app.use(bodyParser.json());

const JWT_SECRET = 'replace_with_a_strong_secret_in_prod';

// LowDB setup (file db)
const adapter = new JSONFile('db.json');
const db = new Low(adapter);

async function initDB(){
  await db.read();
  db.data ||= { users: [], items: [], carts: {} };

  // seed some items if empty
  if(db.data.items.length === 0){
    db.data.items.push(
      { id: nanoid(), title: 'Wireless Mouse', price: 399, category: 'Electronics', description: 'Ergonomic mouse' },
      { id: nanoid(), title: 'Bluetooth Headphones', price: 1299, category: 'Electronics', description: 'Noise-cancelling' },
      { id: nanoid(), title: 'Coffee Mug', price: 299, category: 'Home', description: 'Ceramic mug 350ml' },
      { id: nanoid(), title: 'Notebook', price: 149, category: 'Stationery', description: 'College-ruled' }
    );
    await db.write();
  }
}
initDB();

// helpers
function createToken(user){
  return jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
}

async function authMiddleware(req, res, next){
  const auth = req.headers.authorization;
  if(!auth) return res.status(401).json({ error: 'Missing token' });
  const token = auth.split(' ')[1];
  try{
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  }catch(e){
    return res.status(401).json({ error: 'Invalid token' });
  }
}

// Auth endpoints
app.post('/api/signup', async (req, res) => {
  const { name, email, password } = req.body;
  await db.read();
  if(db.data.users.find(u => u.email === email)){
    return res.status(400).json({ error: 'Email already exists' });
  }
  const hashed = await bcrypt.hash(password, 8);
  const user = { id: nanoid(), name, email, password: hashed };
  db.data.users.push(user);
  await db.write();
  const token = createToken(user);
  res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
});

app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  await db.read();
  const user = db.data.users.find(u => u.email === email);
  if(!user) return res.status(400).json({ error: 'Invalid credentials' });
  const ok = await bcrypt.compare(password, user.password);
  if(!ok) return res.status(400).json({ error: 'Invalid credentials' });
  const token = createToken(user);
  res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
});

// Items CRUD (public GETs, admin-like POST/PUT/DELETE without auth for demo; you may lock later)

// GET /api/items?category=Electronics&minPrice=100&maxPrice=1000&search=mouse
app.get('/api/items', async (req, res) => {
  await db.read();
  let items = [...db.data.items];
  const { category, minPrice, maxPrice, search } = req.query;
  if(category) items = items.filter(i => i.category.toLowerCase() === category.toLowerCase());
  if(minPrice) items = items.filter(i => i.price >= Number(minPrice));
  if(maxPrice) items = items.filter(i => i.price <= Number(maxPrice));
  if(search) items = items.filter(i => i.title.toLowerCase().includes(search.toLowerCase()));
  res.json(items);
});

app.get('/api/items/:id', async (req, res) => {
  await db.read();
  const item = db.data.items.find(i => i.id === req.params.id);
  if(!item) return res.status(404).json({ error: 'Not found' });
  res.json(item);
});

// Create item
app.post('/api/items', async (req, res) => {
  const { title, price, category, description } = req.body;
  await db.read();
  const item = { id: nanoid(), title, price, category, description };
  db.data.items.push(item);
  await db.write();
  res.status(201).json(item);
});

// Update
app.put('/api/items/:id', async (req, res) => {
  const { title, price, category, description } = req.body;
  await db.read();
  const idx = db.data.items.findIndex(i => i.id === req.params.id);
  if(idx === -1) return res.status(404).json({ error: 'Not found' });
  db.data.items[idx] = { ...db.data.items[idx], title, price, category, description };
  await db.write();
  res.json(db.data.items[idx]);
});

// Delete
app.delete('/api/items/:id', async (req, res) => {
  await db.read();
  db.data.items = db.data.items.filter(i => i.id !== req.params.id);
  await db.write();
  res.json({ ok: true });
});

// Cart APIs — auth required
// Cart stored as db.data.carts[userId] = [{ itemId, qty }]

app.get('/api/cart', authMiddleware, async (req, res) => {
  await db.read();
  const userId = req.user.id;
  const cart = db.data.carts[userId] || [];
  // expand items
  const full = cart.map(ci => {
    const item = db.data.items.find(i => i.id === ci.itemId);
    return { ...ci, item };
  });
  res.json(full);
});

app.post('/api/cart', authMiddleware, async (req, res) => {
  // { itemId, qty }
  const { itemId, qty = 1 } = req.body;
  await db.read();
  const userId = req.user.id;
  db.data.carts[userId] ||= [];
  const existing = db.data.carts[userId].find(c => c.itemId === itemId);
  if(existing){
    existing.qty += qty;
  } else {
    db.data.carts[userId].push({ itemId, qty });
  }
  await db.write();
  res.json({ ok: true });
});

app.delete('/api/cart/:itemId', authMiddleware, async (req, res) => {
  await db.read();
  const userId = req.user.id;
  db.data.carts[userId] ||= [];
  db.data.carts[userId] = db.data.carts[userId].filter(c => c.itemId !== req.params.itemId);
  await db.write();
  res.json({ ok: true });
});

app.post('/api/cart/clear', authMiddleware, async (req, res) => {
  await db.read();
  const userId = req.user.id;
  db.data.carts[userId] = [];
  await db.write();
  res.json({ ok: true });
});

const port = process.env.PORT || 4000;
app.listen(port, () => console.log('Backend running on http://localhost:' + port));
