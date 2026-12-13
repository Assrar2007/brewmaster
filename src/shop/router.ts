import { useEffect, useState } from "react";

/** Minimal history-API router: enough for a handful of shop pages, no dependency. */

export type Route =
  | { name: "home" }
  | { name: "product"; id: string }
  | { name: "checkout" }
  | { name: "order"; id: string }
  | { name: "policy"; slug: string }
  | { name: "lab" }
  | { name: "vault" }
  | { name: "story" }
  | { name: "notFound" };

export function parseRoute(pathname: string): Route {
  const parts = pathname.replace(/\/+$/, "").split("/").filter(Boolean);
  if (parts.length === 0) return { name: "home" };
  if (parts[0] === "product" && parts[1]) return { name: "product", id: parts[1] };
  if (parts[0] === "checkout" && parts.length === 1) return { name: "checkout" };
  if (parts[0] === "brew-lab" && parts.length === 1) return { name: "lab" };
  if (parts[0] === "vault" && parts.length === 1) return { name: "vault" };
  if (parts[0] === "story" && parts.length === 1) return { name: "story" };
  if (parts[0] === "order" && parts[1]) return { name: "order", id: parts[1] };
  if (parts[0] === "policies" && parts[1]) return { name: "policy", slug: parts[1] };
  return { name: "notFound" };
}

const NAV_EVENT = "brewmaster:navigate";

export function navigate(path: string, options: { replace?: boolean } = {}) {
  if (path === window.location.pathname + window.location.hash) return;
  if (options.replace) window.history.replaceState(null, "", path);
  else window.history.pushState(null, "", path);
  window.dispatchEvent(new Event(NAV_EVENT));
  if (!path.includes("#")) window.scrollTo({ top: 0, behavior: "instant" });
}

export function useRoute() {
  const [route, setRoute] = useState(() => parseRoute(window.location.pathname));
  useEffect(() => {
    const update = () => setRoute(parseRoute(window.location.pathname));
    window.addEventListener("popstate", update);
    window.addEventListener(NAV_EVENT, update);
    return () => {
      window.removeEventListener("popstate", update);
      window.removeEventListener(NAV_EVENT, update);
    };
  }, []);
  return route;
}

/** Click handler for <a href> that stays in the app (keeps cmd/ctrl-click working). */
export function linkTo(path: string) {
  return (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(path);
  };
}
