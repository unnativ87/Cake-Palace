import CampaignManager from './components/CampaignManager.jsx';
import React, { useState as S, useEffect as E } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';
function CakeImage({ src, ...props }) {
  const preferred =
    src && /^\/images\/cake-\d+\.svg$/.test(src) ? src.replace(/\.svg$/, '.jpg') : src;

  return (
    <img
      {...props}
      src={preferred}
      onError={(e) => {
        if (src && e.currentTarget.getAttribute('src') !== src) {
          e.currentTarget.src = src;
        }
      }}
    />
  );
}
function App() {
  let [cakes, C] = S([]),
    [cat, K] = S('All'),
    [q, Q] = S(''),
    [page, P] = S('shop'),
    [cart, T] = S([]),
    [selected, D] = S(null),
    [weight, W] = S('0.5'),
    [egg, G] = S(false),
    [message, M] = S(''),
    [token, U] = S(sessionStorage.token || ''),
    [role, R] = S(sessionStorage.role || ''),
    [orders, O] = S([]),
    [notice, N] = S(''),
    [campaign, SC] = S(null),
    [showPassword, SP] = S(false);
  const api = async (path, method = 'GET', body) => {
    let r = await fetch((import.meta.env.VITE_API_URL || 'http://localhost:8082/api') + path, {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!r.ok) {
      let msg;

      switch (r.status) {
        case 400:
          msg = 'Please check the entered details and try again.';
          break;
        case 401:
          msg =
            path === '/login'
              ? 'Incorrect email or password. Please try again.'
              : 'Your session has expired. Please log in again.';
          break;
        case 403:
          msg = 'You do not have permission to perform this action.';
          break;
        case 404:
          msg = 'The requested information could not be found.';
          break;
        case 409:
          msg = 'This information already exists.';
          break;
        case 429:
          msg = 'Too many requests. Please try again later.';
          break;
        default:
          msg = 'Something went wrong. Please try again later.';
      }

      throw Error(msg);
    }
    return r.json();
  };
  const run = async (f) => {
    try {
      N('');
      await f();
    } catch (e) {
      N(e instanceof TypeError ? 'Unable to connect. Please try again later.' : e.message);
    }
  };
  const load = () =>
    run(async () => C(((r) => (Array.isArray(r) ? r : r.value || []))(await api('/cakes'))));
  E(() => {
    load();
    const refreshCampaign = () => {
      api('/campaigns/active')
        .then((r) => SC(r.active ? r.campaign : null))
        .catch(() => SC(null));
    };
    refreshCampaign();
    const timer = setInterval(refreshCampaign, 60000);
    return () => clearInterval(timer);
  }, []);
  E(() => {
    document.body.dataset.theme = campaign?.THEME || 'default';
  }, [campaign]);
  const money = (n) => '₹' + Number(n).toFixed(0);
  const price = (i) => i.price * Number(i.weight) * 2 + (i.eggless ? 50 : 0);
  const total = cart.reduce((a, i) => a + price(i) * i.qty, 0);
  const form = (e) => Object.fromEntries(new FormData(e.currentTarget));
  const history = () =>
    run(async () => {
      O(await api(role === 'ADMIN' ? '/admin/orders' : '/orders'));
      P('orders');
    });
  return (
    <>
      <div className="announcement">
        {campaign?.TITLE || 'Handcrafted cakes for your sweetest celebrations'}
      </div>
      <header>
        <b onClick={() => P('shop')}>CAKE PALACE</b>
        <input
          placeholder="Search cakes…"
          value={q}
          onChange={(e) => {
            Q(e.target.value);
            P('shop');
          }}
        />
        <nav>
          <button onClick={() => P('shop')}>Shop</button>
          <button onClick={() => P('cart')}>Cart ({cart.length})</button>
          {token ? (
            <>
              <button onClick={history}>Orders</button>
              {role === 'ADMIN' && (
                <>
                  <button onClick={() => P('admin')}>Admin</button>
                  <button onClick={() => P('campaigns')}>Campaigns</button>
                </>
              )}
              <button
                onClick={() => {
                  sessionStorage.clear();
                  U('');
                  R('');
                  P('shop');
                }}
              >
                Logout
              </button>
            </>
          ) : (
            <button onClick={() => P('login')}>Login</button>
          )}
        </nav>
      </header>
      {notice && (
        <aside
          role="status"
          className={
            /^(Incorrect|Your session|Unable|Something|Please|You do not|The requested|This information|Too many)/.test(
              notice
            )
              ? 'notice-error'
              : ''
          }
        >
          {notice}
        </aside>
      )}
      {page === 'shop' && (
        <>
          <section className="hero">
            <div>
              <small>{campaign?.TITLE || 'BAKED FOR YOUR MOMENTS'}</small>
              <h1>{campaign?.TITLE || 'Every celebration deserves cake.'}</h1>
              <p>{campaign?.SUBTITLE || 'Discover handcrafted designs for every occasion.'}</p>
              <button
                onClick={() => {
                  K(campaign?.CATEGORY || 'All');
                  Q('');
                  document.getElementById('products-heading')?.scrollIntoView();
                }}
              >
                Explore collection
              </button>
            </div>
            <CakeImage src={campaign?.BANNER || '/images/cake-1.svg'} alt="Featured cake" />
          </section>
          <main id="catalog">
            <h2>Shop by occasion</h2>
            <div className="occasion-grid">
              {[...new Set(cakes.map((c) => c.CATEGORY))].map((category) => {
                const cake = cakes.find((c) => c.CATEGORY === category);
                return (
                  <button
                    key={category}
                    className="occasion-card"
                    onClick={() => {
                      K(category);
                      Q('');
                      document
                        .getElementById('products-heading')
                        ?.scrollIntoView({ behavior: 'smooth' });
                    }}
                  >
                    <CakeImage src={cake.IMAGE} alt={category + ' cakes'} />
                    <span>{category}</span>
                  </button>
                );
              })}
            </div>
            <h2 id="products-heading">{cat === 'All' ? 'Explore our cakes' : cat + ' Cakes'}</h2>
            <div className="categories">
              {['All', ...new Set(cakes.map((c) => c.CATEGORY))].map((c) => (
                <button className={cat === c ? 'active' : ''} key={c} onClick={() => K(c)}>
                  {c}
                </button>
              ))}
            </div>
            <div className="products">
              {cakes
                .filter(
                  (c) =>
                    (cat === 'All' || c.CATEGORY === cat) &&
                    c.NAME.toLowerCase().includes(q.toLowerCase())
                )
                .map((c) => (
                  <article key={c.ID}>
                    <CakeImage src={c.IMAGE} />
                    <small>{c.CATEGORY}</small>
                    <h3>{c.NAME}</h3>
                    <p>From {money(c.PRICE)}</p>
                    <button
                      onClick={() => {
                        D(c);
                        W('0.5');
                        G(false);
                        M('');
                      }}
                    >
                      Customize & Order
                    </button>
                  </article>
                ))}
            </div>
          </main>
        </>
      )}
      {selected && (
        <div className="overlay">
          <section className="panel">
            <button onClick={() => D(null)}>Close</button>
            <CakeImage src={selected.IMAGE} />
            <h2>{selected.NAME}</h2>
            <label>
              Weight
              <select value={weight} onChange={(e) => W(e.target.value)}>
                {['0.5', '1', '2'].map((w) => (
                  <option key={w}>{w}</option>
                ))}
              </select>
            </label>
            <label className="eggless-option">
              <input type="checkbox" checked={egg} onChange={(e) => G(e.target.checked)} /> Eggless
              (+₹50)
            </label>
            <label>
              Cake Message
              <input value={message} onChange={(e) => M(e.target.value)} />
            </label>
            <button
              onClick={() => {
                T([
                  ...cart,
                  {
                    id: selected.ID,
                    name: selected.NAME,
                    price: selected.PRICE,
                    weight,
                    eggless: egg,
                    message,
                    qty: 1,
                  },
                ]);
                D(null);
                P('cart');
              }}
            >
              Add to Cart · {money(price({ price: selected.PRICE, weight, eggless: egg }))}
            </button>
          </section>
        </div>
      )}
      {page === 'cart' && (
        <main>
          <h2>Your Cart</h2>
          {cart.map((i, n) => (
            <article key={n}>
              <h3>{i.name}</h3>
              <p>
                {i.weight} kg · {i.message} · {money(price(i))}
              </p>
              <input
                type="number"
                min="1"
                max="20"
                value={i.qty}
                onChange={(e) =>
                  T(
                    cart.map((x, k) =>
                      k === n ? { ...x, qty: Math.max(1, Math.min(20, +e.target.value)) } : x
                    )
                  )
                }
              />
              <button onClick={() => T(cart.filter((_, k) => k !== n))}>Remove</button>
            </article>
          ))}
          <h2>Total {money(total)}</h2>
          <button disabled={!cart.length} onClick={() => P(token ? 'checkout' : 'login')}>
            Checkout
          </button>
        </main>
      )}
      {['login', 'signup'].includes(page) && (
        <main>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              let data = form(e);
              run(async () => {
                let r = await api('/' + page, 'POST', data);
                if (page === 'signup') {
                  P('login');
                  N('Account created');
                  return;
                }
                sessionStorage.token = r.token;
                sessionStorage.role = r.role;
                U(r.token);
                R(r.role);
                P(cart.length ? 'cart' : 'shop');
              });
            }}
          >
            <h2>{page === 'login' ? 'Welcome Back' : 'Create Account'}</h2>
            <label>
              Email Address
              <input name="email" type="email" required placeholder="Enter your email address" />
            </label>
            <label>
              Password
              <div className="password-field">
                <input
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  minLength="8"
                  required
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  className="password-toggle"
                  aria-pressed={showPassword}
                  onClick={() => SP(!showPassword)}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </label>
            <button>{page === 'login' ? 'Login' : 'Create Account'}</button>
            <button type="button" onClick={() => P(page === 'login' ? 'signup' : 'login')}>
              {page === 'login' ? 'Create Account' : 'Login'}
            </button>
          </form>
        </main>
      )}
      {page === 'checkout' && (
        <main>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              let data = form(e);
              run(async () => {
                let r = await api('/orders', 'POST', { ...data, items: cart });
                T([]);
                P('shop');
                N('Order placed! ID: ' + r.id + ' · ' + money(r.total));
              });
            }}
          >
            <h2>Delivery Details</h2>
            <label>
              Full Name
              <input name="name" autoComplete="name" required placeholder="Enter your full name" />
            </label>
            <label>
              Mobile Number
              <input
                name="phone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                pattern="[0-9]{10}"
                maxLength={10}
                required
                placeholder="Enter 10-digit mobile number"
              />
            </label>
            <label>
              Delivery Address
              <textarea
                name="address"
                autoComplete="street-address"
                rows={3}
                required
                placeholder="House No., Street, Area, City"
              />
            </label>
            <label>
              Delivery Date
              <input type="date" name="date" required />
            </label>
            <label>
              Delivery Time Slot
              <select name="slot">
                <option>10 AM – 1 PM</option>
                <option>1 PM – 5 PM</option>
                <option>5 PM – 9 PM</option>
              </select>
            </label>
            <p>Cash on Delivery · {money(total)}</p>
            <button>Place Order</button>
          </form>
        </main>
      )}
      {page === 'orders' && (
        <main>
          <h2>Orders</h2>
          {orders.map((o) => (
            <article key={o.ID}>
              <h3>
                {o.STATUS} · {money(o.TOTAL)}
              </h3>
              <p>
                {o.ID} · {o.EMAIL}
              </p>
              <p>{JSON.parse(o.DETAILS).address}</p>
              {JSON.parse(o.DETAILS).items.map((i, n) => (
                <p key={n}>
                  {i.name} × {i.qty} · {i.weight} kg · {i.message}
                </p>
              ))}
              {role === 'ADMIN' && (
                <select
                  value={o.STATUS}
                  onChange={(e) =>
                    run(async () => {
                      await api('/admin/orders/' + o.ID, 'PUT', { status: e.target.value });
                      await history();
                    })
                  }
                >
                  {[
                    'PLACED',
                    'CONFIRMED',
                    'BAKING',
                    'OUT_FOR_DELIVERY',
                    'DELIVERED',
                    'CANCELLED',
                  ].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              )}
            </article>
          ))}
        </main>
      )}
      {page === 'admin' && (
        <main>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              let data = form(e);
              run(async () => {
                await api('/admin/cakes', 'POST', data);
                load();
                N('Cake added');
              });
            }}
          >
            <h2>Add cake</h2>
            {['name', 'category', 'price', 'image'].map((k) => (
              <input key={k} name={k} placeholder={k} required />
            ))}
            <button>Add</button>
          </form>
          {cakes.map((c) => (
            <article key={c.ID}>
              {c.NAME}{' '}
              <button
                onClick={() =>
                  run(async () => {
                    await api('/admin/cakes/' + c.ID, 'DELETE');
                    load();
                  })
                }
              >
                Remove
              </button>
            </article>
          ))}
        </main>
      )}
      {page === 'campaigns' && token && role === 'ADMIN' && (
        <main>
          <CampaignManager api={api} cakes={cakes} />
        </main>
      )}
      <footer>CAKE PALACE · Made for sweet memories</footer>
      <div className="social-links">
        <a
          href="https://www.instagram.com/cakepalace098/"
          target="_blank"
          rel="noopener noreferrer"
        >
          Follow us on Instagram
        </a>
      </div>
      <a
        className="whatsapp-float"
        href={`https://wa.me/${import.meta.env.VITE_WHATSAPP_NUMBER}?text=Hello%20Cake%20Palace`}
        target="_blank"
        rel="noopener noreferrer"
      >
        WhatsApp
      </a>
    </>
  );
}
createRoot(document.getElementById('root')).render(<App />);
