import { useCallback, useEffect, useState } from "react";
import LandingPage from "./pages/LandingPage.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import InfoPage from "./pages/InfoPage.jsx";
import "./App.css";
import "./Redesign.css";

function App() {
  const [pathname, setPathname] = useState(() => window.location.pathname);

  const navigate = useCallback((destination) => {
    const url = new URL(destination, window.location.href);
    if (url.origin !== window.location.origin) {
      window.location.assign(url.href);
      return;
    }

    window.history.pushState({}, "", `${url.pathname}${url.search}${url.hash}`);
    setPathname(url.pathname);

    if (url.hash) {
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          document.getElementById(url.hash.slice(1))?.scrollIntoView({ behavior: "smooth" });
        });
      });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  useEffect(() => {
    const handlePopState = () => setPathname(window.location.pathname);
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    if (!window.location.hash) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const frame = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        document
          .getElementById(window.location.hash.slice(1))
          ?.scrollIntoView({ behavior: "smooth" });
      });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [pathname]);

  const route = pathname.replace(/\/+$/, "") || "/";

  if (route === "/app") {
    return <DashboardPage navigate={navigate} />;
  }
  if (route === "/about") {
    return <InfoPage page="about" navigate={navigate} />;
  }
  if (route === "/privacy") {
    return <InfoPage page="privacy" navigate={navigate} />;
  }
  if (route === "/") {
    return <LandingPage navigate={navigate} />;
  }
  return <InfoPage page="not-found" navigate={navigate} />;
}

export default App;
