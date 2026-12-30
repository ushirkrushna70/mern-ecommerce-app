import { configureStore, createSlice } from '@reduxjs/toolkit';

const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };

const auth = createSlice({
  name: 'auth', initialState: load('auth', null),
  reducers: { login: (_, a) => a.payload, logout: () => null },
});
const cart = createSlice({
  name: 'cart', initialState: load('cart', []),
  reducers: {
    add: (s, { payload: p }) => {
      const i = s.find((x) => x.id === p._id);
      if (i) i.qty = Math.min(i.qty + 1, p.stock);
      else s.push({ id: p._id, name: p.name, price: p.price, stock: p.stock, qty: 1 });
    },
    setQty: (s, { payload }) => {
      const i = s.find((x) => x.id === payload.id);
      if (i) i.qty = Math.max(1, Math.min(payload.qty, i.stock));
    },
    remove: (s, a) => s.filter((x) => x.id !== a.payload),
    clear: () => [],
  },
});

export const { login, logout } = auth.actions;
export const { add, setQty, remove, clear } = cart.actions;
export const store = configureStore({ reducer: { auth: auth.reducer, cart: cart.reducer } });
store.subscribe(() => {
  const s = store.getState();
  localStorage.setItem('auth', JSON.stringify(s.auth));
  localStorage.setItem('cart', JSON.stringify(s.cart));
});

export async function api(url, method = 'GET', body) {
  const token = store.getState().auth?.token;
  const res = await fetch('/api' + url, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && token) store.dispatch(logout());
  if (!res.ok) throw new Error(data.message || 'Server not reachable');
  return data;
}
