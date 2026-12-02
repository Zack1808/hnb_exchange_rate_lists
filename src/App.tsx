import { lazy, Suspense, type FC } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home";

import Navigation from "./components/layout/Navigation";
import Footer from "./components/layout/Footer";
import Loader from "./components/common/Loader";
import ScrollToTop from "./components/layout/ScrollToTop";

const ExchangeRate = lazy(() => import("./pages/ExchangeRate"));
const ExchangeHistory = lazy(() => import("./pages/ExchangeHistory"));
const ExchangeConversion = lazy(() => import("./pages/ExchangeConversion"));
const PageNotFound = lazy(() => import("./pages/PageNotFound"));

const App: FC = () => {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Navigation />
      <main>
        <Suspense
          fallback={
            <div className="min-h-[60svh] flex items-center justify-center">
              <Loader />
            </div>
          }
        >
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/tecaj" element={<ExchangeRate />} />
            <Route path="/povijest" element={<ExchangeHistory />} />
            <Route path="/konverzija_tecaja" element={<ExchangeConversion />} />
            <Route path="*" element={<PageNotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </BrowserRouter>
  );
};

export default App;
