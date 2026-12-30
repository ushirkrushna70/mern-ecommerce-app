import { useEffect, useState } from 'react';
import { api } from './store';

const empty = { name: '', category: '', price: '', stock: '', description: '' };

export default function Admin() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(empty);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [error, setError] = useState('');
  const load = () => Promise.all([api('/orders'), api('/products?page=' + page)])
    .then(([o, p]) => { setOrders(o); setProducts(p.products); setPages(p.pages); })
    .catch((e) => setError(e.message));
  useEffect(() => { load(); }, [page]);
  const run = async (...args) => {
    try { await api(...args); setError(''); await load(); return true; }
    catch (e) { setError(e.message); return false; }
  };
  const save = async (e) => {
    e.preventDefault();
    const ok = await run(form._id ? `/products/${form._id}` : '/products', form._id ? 'PUT' : 'POST', form);
    if (ok) setForm(empty);
  };
  const revenue = orders.reduce((s, o) => s + o.total, 0);
  return (
    <>
      <h2>Dashboard</h2>
      <p>Orders: <b>{orders.length}</b> | Order value: <b>₹{revenue}</b></p>
      {error && <p className="error">{error}</p>}
      <form className="card row" onSubmit={save}>
        {Object.keys(empty).map((k) => (
          <input key={k} placeholder={k} required={k !== 'description'} type={k === 'price' || k === 'stock' ? 'number' : 'text'} min="0"
            value={form[k] ?? ''} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
        ))}
        <button>{form._id ? 'Update' : 'Add'} product</button>
      </form>
      {products.map((p) => (
        <div className="card row" key={p._id}>
          <b>{p.name}</b><span>₹{p.price} | stock {p.stock}</span>
          <button onClick={() => setForm(p)}>Edit</button>
          <button onClick={() => confirm('Delete product?') && run(`/products/${p._id}`, 'DELETE')}>Delete</button>
        </div>
      ))}
      <div className="row">
        <button disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
        <button disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</button>
      </div>
      <h3>All orders</h3>
      {orders.map((o) => (
        <div className="card row" key={o._id}>
          <span>{o.user?.name}: ₹{o.total} — {o.address}</span>
          <select value={o.status} onChange={(e) => run(`/orders/${o._id}`, 'PUT', { status: e.target.value })}>
            {['Placed', 'Packed', 'Shipped', 'Delivered'].map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
      ))}
    </>
  );
}
