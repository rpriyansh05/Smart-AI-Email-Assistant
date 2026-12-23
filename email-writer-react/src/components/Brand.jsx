import RouteLink from "./RouteLink.jsx";

function Brand({ navigate, inverse = false, compact = false, withName = false }) {
  return (
    <RouteLink
      to="/"
      navigate={navigate}
      className={`brand${inverse ? " brand-inverse" : ""}${compact ? " brand-compact" : ""}`}
      aria-label="Smart AI Email Assistant home"
    >
      <span className={`brand-art${compact ? " brand-art-compact" : ""}`} aria-hidden="true">
        <img
          src={compact ? "/assets/smart-ai-icon.png" : "/assets/smart-ai-logo.png"}
          alt=""
        />
      </span>
      {withName && (
        <span className="brand-copy">
          <strong>Smart AI</strong>
          <span>Email Assistant</span>
        </span>
      )}
    </RouteLink>
  );
}

export default Brand;
