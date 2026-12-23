import Brand from "./Brand.jsx";
import RouteLink from "./RouteLink.jsx";

function PublicFooter({ navigate }) {
  return (
    <footer className="public-footer">
      <div className="page-container">
        <div className="footer-main">
          <div className="footer-brand-block">
            <Brand navigate={navigate} />
            <p>An AI-powered workspace for clearer email and hiring communication.</p>
          </div>
          <nav className="footer-links" aria-label="Footer navigation">
            <RouteLink to="/about" navigate={navigate}>About</RouteLink>
            <a href="mailto:rpriyanshu1205@gmail.com">Contact</a>
            <RouteLink to="/privacy" navigate={navigate}>Privacy Policy</RouteLink>
          </nav>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Smart AI Email Assistant · Priyanshu Raj</span>
          <a href="mailto:rpriyanshu1205@gmail.com">rpriyanshu1205@gmail.com</a>
        </div>
      </div>
    </footer>
  );
}

export default PublicFooter;
