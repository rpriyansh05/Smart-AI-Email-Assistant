import { useState } from "react";
import { ArrowForwardRounded, CloseRounded, MenuRounded } from "@mui/icons-material";
import Brand from "./Brand.jsx";
import RouteLink from "./RouteLink.jsx";

function PublicHeader({ navigate, activePage = "home" }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="public-header">
      <div className="public-header-inner page-container">
        <Brand navigate={navigate} />
        <nav className="public-nav" aria-label="Main navigation">
          <RouteLink to="/" navigate={navigate} aria-current={activePage === "home" ? "page" : undefined}>
            Home
          </RouteLink>
          <RouteLink to="/#features" navigate={navigate}>Features</RouteLink>
          <RouteLink to="/#how-it-works" navigate={navigate}>How It Works</RouteLink>
          <RouteLink
            to="/about"
            navigate={navigate}
            aria-current={activePage === "about" ? "page" : undefined}
          >
            About
          </RouteLink>
        </nav>
        <div className="public-header-actions">
          <RouteLink to="/app" navigate={navigate} className="button button-primary header-cta">
            Try It Free <ArrowForwardRounded />
          </RouteLink>
          <button
            type="button"
            className="icon-button mobile-menu-toggle"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <CloseRounded /> : <MenuRounded />}
          </button>
        </div>
      </div>
      {menuOpen && (
        <nav className="mobile-nav page-container" aria-label="Mobile navigation">
          <RouteLink to="/" navigate={navigate} onClick={closeMenu}>Home</RouteLink>
          <RouteLink to="/#features" navigate={navigate} onClick={closeMenu}>Features</RouteLink>
          <RouteLink to="/#how-it-works" navigate={navigate} onClick={closeMenu}>How It Works</RouteLink>
          <RouteLink to="/about" navigate={navigate} onClick={closeMenu}>About</RouteLink>
          <RouteLink to="/app" navigate={navigate} className="button button-primary" onClick={closeMenu}>
            Try It Free <ArrowForwardRounded />
          </RouteLink>
        </nav>
      )}
    </header>
  );
}

export default PublicHeader;
