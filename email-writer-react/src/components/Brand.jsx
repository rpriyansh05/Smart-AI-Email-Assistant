import { AutoAwesomeRounded } from "@mui/icons-material";
import RouteLink from "./RouteLink.jsx";

function Brand({ navigate, inverse = false, compact = false }) {
  return (
    <RouteLink
      to="/"
      navigate={navigate}
      className={`brand${inverse ? " brand-inverse" : ""}${compact ? " brand-compact" : ""}`}
      aria-label="Smart AI Email Assistant home"
    >
      <span className="brand-mark" aria-hidden="true">
        <AutoAwesomeRounded />
      </span>
      <span className="brand-copy">
        <strong>Smart AI</strong>
        <span>Email Assistant</span>
      </span>
    </RouteLink>
  );
}

export default Brand;
