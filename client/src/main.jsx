import { createRoot } from 'react-dom/client';
import { Provider, useSelector, useDispatch } from 'react-redux';
import { BrowserRouter, Routes, Route, Link, Navigate } from 'react-router-dom';
import { store, logout } from './store';
import { Shop, Cart, Login, Orders } from './pages';
import Admin from './Admin';
import './style.css';

function App() {
  const auth = useSelector((s) => s.auth);
  const count = useSelector((s) => s.cart.reduce((n, i) => n + i.qty, 0));
  const dispatch = useDispatch();
  return (
    <>
      <nav>
        <Link to="/"><b>ShopKart</b></Link>
        <span>
          <Link to="/cart">Cart ({count})</Link>
          {auth && <Link to="/orders">My Orders</Link>}
          {auth?.user.role === 'admin' && <Link to="/admin">Admin</Link>}
          {auth ? <button onClick={() => dispatch(logout())}>Logout</button> : <Link to="/login">Login</Link>}
        </span>
      </nav>
      <main>
        <Routes>
          <Route path="/" element={<Shop />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/login" element={auth ? <Navigate to="/" /> : <Login />} />
          <Route path="/orders" element={auth ? <Orders /> : <Navigate to="/login" />} />
          <Route path="/admin" element={auth?.user.role === 'admin' ? <Admin /> : <Navigate to="/" />} />
        </Routes>
      </main>
    </>
  );
}

createRoot(document.getElementById('root')).render(
  <Provider store={store}><BrowserRouter><App /></BrowserRouter></Provider>
);
