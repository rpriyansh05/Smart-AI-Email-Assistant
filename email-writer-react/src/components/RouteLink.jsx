function RouteLink({ to, navigate, onClick, target, download, children, ...props }) {
  const handleClick = (event) => {
    onClick?.(event);
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      target ||
      download ||
      !navigate
    ) {
      return;
    }

    const url = new URL(to, window.location.href);
    if (url.origin !== window.location.origin) {
      return;
    }

    event.preventDefault();
    navigate(`${url.pathname}${url.search}${url.hash}`);
  };

  return (
    <a href={to} target={target} download={download} onClick={handleClick} {...props}>
      {children}
    </a>
  );
}

export default RouteLink;
