(() => {
  const EXPAND_KEYWORDS = [
    "show more",
    "read more",
    "view more",
    "load more",
    "expand all",
    "see more",
    "show replies",
    "more replies",
    "continue reading",
    "expand"
  ];

  // Avoid clicking elements that navigate away or collapse things
  const IGNORE_KEYWORDS = [
    "less",
    "collapse",
    "hide",
    "close",
    "sign in",
    "log in",
    "subscribe",
    "buy",
    "download"
  ];

  let expandedCount = 0;

  // 1. Open all native HTML <details> elements
  function expandNativeDetails() {
    const details = document.querySelectorAll("details:not([open])");
    details.forEach((el) => {
      el.setAttribute("open", "");
      expandedCount++;
    });
  }

  // 2. Click elements with aria-expanded="false"
  function expandAriaElements() {
    const ariaCollapsed = document.querySelectorAll('[aria-expanded="false"]');
    ariaCollapsed.forEach((el) => {
      if (isSafeToClick(el)) {
        el.click();
        expandedCount++;
      }
    });
  }

  // 3. Click buttons or pseudo-links matching common expansion phrases
  function expandTextTriggers() {
    const candidates = document.querySelectorAll(
      'button, [role="button"], span, div, a[href="#"], a[href^="javascript:"], a:not([href])'
    );

    candidates.forEach((el) => {
      // Only target leaf-like elements so we don't click massive wrapper divs
      if (el.children.length > 2) return;

      const text = (el.innerText || el.textContent || "").trim().toLowerCase();
      if (!text || text.length > 35) return;

      const matchesExpand = EXPAND_KEYWORDS.some((kw) => text === kw || text.startsWith(kw));
      const matchesIgnore = IGNORE_KEYWORDS.some((kw) => text.includes(kw));

      if (matchesExpand && !matchesIgnore && isSafeToClick(el)) {
        el.click();
        expandedCount++;
      }
    });
  }

  // Ensure element is visible and won't trigger an external page navigation
  function isSafeToClick(el) {
    if (!el || typeof el.click !== "function") return false;
    if (el.offsetParent === null) return false; // Hidden element

    // Block standard anchor tags that lead to external URLs or different paths
    if (el.tagName === "A") {
      const href = el.getAttribute("href");
      if (href && !href.startsWith("#") && !href.startsWith("javascript:")) {
        return false;
      }
    }
    return true;
  }

  // Run multiple passes to catch nested accordions or dynamically loaded sections
  function runExpansionPasses(passes = 3, delay = 600) {
    let currentPass = 0;

    const executePass = () => {
      expandNativeDetails();
      expandAriaElements();
      expandTextTriggers();
      currentPass++;

      if (currentPass < passes) {
        setTimeout(executePass, delay);
      } else {
        console.log(`[Expand All] Finished. Triggered ${expandedCount} expansions.`);
      }
    };

    executePass();
  }

  runExpansionPasses();
})();
