import { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import Lenis from "lenis";
import { AnnouncementBar, Header, MobileMenu } from "./components/Header";
import { Footer } from "./components/Footer";
import { BagDrawer, PromoManager, QuickView, SearchOverlay, Toast } from "./components/Overlays";
import Home from "./pages/Home";
// every page but the home page loads on demand, so the first visit downloads far less
const Catalogue = lazy(() => import("./pages/Catalogue"));
const AllDepartments = lazy(() => import("./pages/Catalogue").then((m) => ({ default: m.AllDepartments })));
const SearchResults = lazy(() => import("./pages/Catalogue").then((m) => ({ default: m.SearchResults })));
const ProductPage = lazy(() => import("./pages/Product"));
const Checkout = lazy(() => import("./pages/Checkout"));
const OrderConfirmation = lazy(() => import("./pages/Checkout").then((m) => ({ default: m.OrderConfirmation })));
const Account = lazy(() => import("./pages/Misc").then((m) => ({ default: m.Account })));
const InfoPage = lazy(() => import("./pages/Misc").then((m) => ({ default: m.InfoPage })));
const Orders = lazy(() => import("./pages/Misc").then((m) => ({ default: m.Orders })));
const StoryPage = lazy(() => import("./pages/Misc").then((m) => ({ default: m.StoryPage })));
const AboutPage = lazy(() => import("./pages/Misc").then((m) => ({ default: m.AboutPage })));
const Wishlist = lazy(() => import("./pages/Misc").then((m) => ({ default: m.Wishlist })));
const NotFound = lazy(() => import("./pages/NotFound"));
const CollectionPage = lazy(() => import("./pages/Collections").then((m) => ({ default: m.CollectionPage })));
const CollectionsIndex = lazy(() => import("./pages/Collections").then((m) => ({ default: m.CollectionsIndex })));
import { IntroPromo } from "./components/IntroPromo";

function SmoothScroll() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.9 });
    (window as unknown as { __lenis: Lenis }).__lenis = lenis;
    let raf = 0;
    const loop = (t: number) => { lenis.raf(t); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); lenis.destroy(); };
  }, []);
  useEffect(() => {
    const lenis = (window as unknown as { __lenis?: Lenis }).__lenis;
    if (hash) {
      let tries = 0;
      const land = () => {
        const el = document.querySelector(hash) as HTMLElement | null;
        if (!el) return;
        const gap = el.getBoundingClientRect().top - 72;
        const far = Math.abs(gap) > window.innerHeight * 1.5;
        if (lenis) lenis.scrollTo(el, { offset: -72, immediate: far || tries > 0, force: true });
        else el.scrollIntoView();
        // pictures above may finish loading and push the section down: re-settle quietly for a moment
        if (far && ++tries < 8) setTimeout(land, 160);
      };
      setTimeout(land, 60);
    } else {
      lenis ? lenis.scrollTo(0, { immediate: true }) : window.scrollTo(0, 0);
    }
  }, [pathname, hash]);
  return null;
}

/** Each route fades in softly; keyed on the path so query-string filter changes don't re-trigger it. */
function PageFade({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  return <div key={pathname} className="page-in">{children}</div>;
}

export default function App() {
  return (
    <BrowserRouter>
      <SmoothScroll />
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:bg-ink focus:px-4 focus:py-2 focus:text-ivory">Skip to content</a>
      <AnnouncementBar />
      <Header />
      <main id="main">
        <PageFade>
        <Suspense fallback={<div className="min-h-screen" />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<AllDepartments />} />
          <Route path="/shop/:dept" element={<Catalogue />} />
          <Route path="/shop/:dept/:cat" element={<Catalogue />} />
          <Route path="/product/:slug" element={<ProductPage />} />
          <Route path="/search" element={<SearchResults />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/order/:id" element={<OrderConfirmation />} />
          <Route path="/account" element={<Account />} />
          <Route path="/account/orders" element={<Orders />} />
          <Route path="/info/:slug" element={<InfoPage />} />
          <Route path="/story" element={<StoryPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/collections" element={<CollectionsIndex />} />
          <Route path="/collections/:id" element={<CollectionPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        </Suspense>
        </PageFade>
      </main>
      <Footer />
      <MobileMenu />
      <SearchOverlay />
      <BagDrawer />
      <QuickView />
      <PromoManager />
      <Toast />
      <IntroPromo />
    </BrowserRouter>
  );
}
