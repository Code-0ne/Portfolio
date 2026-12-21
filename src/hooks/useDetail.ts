import { useState, useEffect } from "react";
import { graph } from "../lib/graph";
function readNode() {
  const id = location.hash.startsWith("#node-") ? location.hash.slice(6) : null;
  return id && graph.byId.has(id) ? id : null;
}
// A panel owns one history entry. Browsing its connections replaces that
// entry, so Back always closes it and a shared URL opens the right node.
export function useDetail() {
  const [selected, set] = useState(readNode);
  useEffect(() => {
    function sync() {
      set(readNode());
    }
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);
  function open(id: string) {
    const url = new URL(location.href);
    url.hash = "node-" + id;
    if (selected) history.replaceState(history.state, "", url);
    else history.pushState({ panel: true }, "", url);
    set(id);
  }
  function close() {
    if (history.state?.panel) history.back();
    else {
      const url = new URL(location.href);
      url.hash = "";
      history.replaceState(null, "", url);
    }
    set(null);
  }
  return { selected, open, close };
}
