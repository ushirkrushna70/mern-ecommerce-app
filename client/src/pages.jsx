import { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { api, add, setQty, remove, clear, login } from './store';

export function Shop() {
  const [f, setF] = useState({ search: '', category: '', sort: 'new', page: 1 });
  const [data, setData] = useState({ products: [], categories: [], pages: 1 });
  const [error, setError] = useState('');
  const dispatch = useDispatch();
  useEffect(() => {
    let live = true;
    const t = setTimeout(() => api('/products?' + new URLSearchParams(f))
      .then((d) => live && (setData(d), setError('')))
      .catch((e) => live && setError(e.message)), 300);
    return () => { live = false; clearTimeout(t); };
  }, [f]);
  const change = (k) => (e) => setF({ ...f, [k]: e.target.value, page: 1 });
  return (
    <>
      <div className="row">
        <input placeholder="Search products" value={f.search} onChange={change('search')} />
        <select value={f.category} onChange={change('category')}>
          <option value="">All categories</option>
          {data.categories.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select value={f.sort} onChange={change('sort')}>
          <option value="new">Newest</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option>
        </select>
      </div>
      {error && <p className="error">{error}</p>}
      <div className="grid">
        {data.products.map((p) => (
          <div className="card" key={p._id}>
            <small>{p.category}</small><h3>{p.name}</h3><p>{p.description}</p>
            <b>₹{p.price}</b>
            <button disabled={!p.stock} onClick={() => dispatch(add(p))}>{p.stock ? 'Add to cart' : 'Out of stock'}</button>
          </div>
        ))}
      </div>
      <div className="row">
        <button disabled={f.page <= 1} onClick={() => setF({ ...f, page: f.page - 1 })}>Previous</button>
        <span>Page {f.page} of {data.pages}</span>
        <button disabled={f.page >= data.pages} onClick={() => setF({ ...f, page: f.page + 1 })}>Next</button>
      </div>
    </>
  );
}

export function Cart() {
  const items = useSelector((s) => s.cart);
  const auth = useSelector((s) => s.auth);
  const [address, setAddress] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const dispatch = useDispatch();
  const go = useNavigate();
  const total = items.reduce((s, i) => s + i.price * i.qty, 0);
  const order = async () => {
    if (!auth) return go('/login');
    setBusy(true);
    try {
      await api('/orders', 'POST', { items, address });
      dispatch(clear()); go('/orders');
    } catch (e) { setError(e.message); setBusy(false); }
  };
  if (!items.length) return <p>Your cart is empty.</p>;
  return (
    <>
      <h2>Cart</h2>
      {items.map((i) => (
        <div className="card row" key={i.id}>
          <b>{i.name}</b><span>₹{i.price}</span>
          <input type="number" min="1" max={i.stock} value={i.qty} onChange={(e) => dispatch(setQty({ id: i.id, qty: Number(e.target.value) }))} />
          <button onClick={() => dispatch(remove(i.id))}>Remove</button>
        </div>
      ))}
      <h3>Total: ₹{total}</h3>
      <textarea placeholder="Delivery address" value={address} onChange={(e) => setAddress(e.target.value)} />
      {error && <p className="error">{error}</p>}
      <button disabled={busy || !address.trim()} onClick={order}>Place order (Cash on Delivery)</button>
    </>
  );
}

export function Login() {
  const [isNew, setNew] = useState(false);
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const dispatch = useDispatch();
  const submit = async (e) => {
    e.preventDefault();
    try { dispatch(login(await api(`/auth/${isNew ? 'register' : 'login'}`, 'POST', f))); }
    catch (err) { setError(err.message); }
  };
  const input = (k, type) => <input required type={type} placeholder={k} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} />;
  return (
    <form className="card box" onSubmit={submit}>
      <h2>{isNew ? 'Register' : 'Login'}</h2>
      {isNew && input('name', 'text')}{input('email', 'email')}{input('password', 'password')}
      {error && <p className="error">{error}</p>}
      <button>{isNew ? 'Create account' : 'Login'}</button>
      <a onClick={() => setNew(!isNew)}>{isNew ? 'I already have an account' : 'Create a new account'}</a>
    </form>
  );
}

export function Orders() {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');
  useEffect(() => {
    const load = () => api('/orders/mine').then(setOrders).catch((e) => setError(e.message));
    load();
    const t = setInterval(load, 10000);
    return () => clearInterval(t);
  }, []);
  const steps = ['Placed', 'Packed', 'Shipped', 'Delivered'];
  return (
    <>
      <h2>My Orders</h2>
      {error && <p className="error">{error}</p>}
      {orders.map((o) => (
        <div className="card" key={o._id}>
          <b>₹{o.total}</b> <small>{new Date(o.createdAt).toLocaleString()}</small>
          <p>{o.items.map((i) => `${i.name} × ${i.qty}`).join(', ')}</p>
          <div className="row">{steps.map((s, n) => <span key={s} className={n <= steps.indexOf(o.status) ? 'step done' : 'step'}>{s}</span>)}</div>
        </div>
      ))}
    </>
  );
}
