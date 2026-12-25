import './store.css';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { matchPath, useCart, usePath, useStore, useTheme } from '@profitstudio/online-store-engine/react';
import { About, Home, ResolingPage } from './home.tsx';
import { CartPage, CheckoutPage, OrderPage } from './order.tsx';
import { Bag, DemoBar, Footer, Header, Plain } from './parts.tsx';
import { Collection, Missing, ProductPage } from './shop.tsx';

export default function App() {
  const path = usePath(), cart = useCart(), theme = useTheme(), { info } = useStore(), [bag, setBag] = useState(false), added = useRef(cart.added);
  // The bag opens when something is added, except on its own page.
  useEffect(() => { if (cart.added !== added.current) { added.current = cart.added; if (path !== '/cart') setBag(true); } }, [cart.added, path]);
  useEffect(() => { setBag(false); }, [path]);
  const product = matchPath('/products/:slug', path), collection = matchPath('/collections/:slug', path), closed = info.acceptingOrders !== 'open';
  return <div className={['store', theme.fonts === 'Normal' && 'normal', theme.corners === 'Soft' && 'soft'].filter(Boolean).join(' ')} style={{ '--ox': theme.accent } as CSSProperties}>
    <a className="skip" href="#main">Skip to the page</a>
    <DemoBar /><Header onBag={() => setBag(true)} />
    {closed ? <p className="notice" role="status">{info.pauseMessage || 'We are not taking orders right now. Your bag keeps what you put in it.'}</p> : null}
    <main id="main" tabIndex={-1}>
      {path === '/' ? <Home /> : product ? <ProductPage slug={product.slug!} /> : collection ? <Collection key={collection.slug} slug={collection.slug!} /> : path === '/about' ? <About /> : path === '/resoling' ? <ResolingPage />
        : ['/delivery', '/returns', '/privacy', '/terms'].includes(path) ? <Plain key={path} id={path.slice(1)} /> : path === '/cart' ? <CartPage /> : path === '/checkout' ? <CheckoutPage /> : path === '/order' ? <OrderPage /> : <Missing />}
    </main>
    <Footer /><Bag open={bag} onClose={() => setBag(false)} />
  </div>;
}
