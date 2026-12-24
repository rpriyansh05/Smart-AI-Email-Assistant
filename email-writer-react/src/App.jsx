import { useCallback, useEffect, useState } from "react";
import LandingPage from "./pages/LandingPage.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import InfoPage from "./pages/InfoPage.jsx";
import "./App.css";
import "./Redesign.css";
import "./PremiumTheme.css";

function App() {
  const [pathname, setPathname] = useState(() => window.location.pathname);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.theme = darkMode ? "dark" : "light";
  }, [darkMode]);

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
    return <DashboardPage navigate={navigate} darkMode={darkMode} onThemeToggle={() => setDarkMode((enabled) => !enabled)} />;
  }
  if (route === "/about") {
    return <InfoPage page="about" navigate={navigate} darkMode={darkMode} onThemeToggle={() => setDarkMode((enabled) => !enabled)} />;
  }
  if (route === "/privacy") {
    return <InfoPage page="privacy" navigate={navigate} darkMode={darkMode} onThemeToggle={() => setDarkMode((enabled) => !enabled)} />;
  }
  if (route === "/") {
    return <LandingPage navigate={navigate} darkMode={darkMode} onThemeToggle={() => setDarkMode((enabled) => !enabled)} />;
  }
  return <InfoPage page="not-found" navigate={navigate} darkMode={darkMode} onThemeToggle={() => setDarkMode((enabled) => !enabled)} />;
}

export default App;
