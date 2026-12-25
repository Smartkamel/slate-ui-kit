/* Slate UI Kit: Accessible vanilla JS behaviors (zero dependencies) */

(function (global) {
  "use strict";

  const THEME_KEY = "slate-ui-theme";

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (_) {
      /* ignore storage restrictions */
    }
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute("data-theme") || "dark";
    const next = current === "dark" ? "light" : "dark";
    applyTheme(next);
    return next;
  }

  function initTheme() {
    let saved = null;
    try {
      saved = localStorage.getItem(THEME_KEY);
    } catch (_) {
      saved = null;
    }
    if (saved === "light" || saved === "dark") {
      applyTheme(saved);
    }
    document.querySelectorAll("[data-sl-theme-toggle]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const next = toggleTheme();
        toast("Theme updated", "Switched to " + next + " mode.", "info");
      });
    });
  }

  function ensureToastContainer() {
    let el = document.querySelector(".sl-toasts");
    if (!el) {
      el = document.createElement("div");
      el.className = "sl-toasts";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }
    return el;
  }

  function toast(title, message, variant) {
    const stack = ensureToastContainer();
    const item = document.createElement("div");
    const cls = variant ? " sl-toast-" + variant : "";
    item.className = "sl-toast" + cls;
    const strong = document.createElement("strong");
    strong.textContent = title;
    const body = document.createElement("div");
    body.className = "sl-muted";
    body.textContent = message || "";
    item.appendChild(strong);
    if (message) item.appendChild(body);
    stack.appendChild(item);
    setTimeout(function () {
      item.remove();
    }, 3200);
  }

  function initTabs() {
    document.querySelectorAll("[data-sl-tabs]").forEach(function (root) {
      const tabs = Array.from(root.querySelectorAll('[role="tab"]'));
      const panels = Array.from(root.querySelectorAll('[role="tabpanel"]'));

      function activate(idx) {
        tabs.forEach(function (t, i) {
          const selected = i === idx;
          t.setAttribute("aria-selected", selected ? "true" : "false");
          t.tabIndex = selected ? 0 : -1;
        });
        panels.forEach(function (p, i) {
          p.hidden = i !== idx;
        });
      }

      tabs.forEach(function (tab, idx) {
        tab.addEventListener("click", function () {
          activate(idx);
        });
        tab.addEventListener("keydown", function (e) {
          if (e.key === "ArrowRight") {
            const next = (idx + 1) % tabs.length;
            activate(next);
            tabs[next].focus();
          } else if (e.key === "ArrowLeft") {
            const prev = (idx - 1 + tabs.length) % tabs.length;
            activate(prev);
            tabs[prev].focus();
          }
        });
      });
    });
  }

  function initSortableTables() {
    document.querySelectorAll("table[data-sl-sortable]").forEach(function (table) {
      const tbody = table.querySelector("tbody");
      if (!tbody) return;
      let sortDir = 1;
      table.querySelectorAll("th[data-sort]").forEach(function (th, colIdx) {
        th.addEventListener("click", function () {
          const isNum = th.getAttribute("data-sort") === "number";
          const rows = Array.from(tbody.querySelectorAll("tr"));
          sortDir *= -1;
          rows.sort(function (a, b) {
            const av = a.cells[colIdx].getAttribute("data-val") || a.cells[colIdx].textContent.trim();
            const bv = b.cells[colIdx].getAttribute("data-val") || b.cells[colIdx].textContent.trim();
            if (isNum) {
              return (Number(av) - Number(bv)) * sortDir;
            }
            return av.localeCompare(bv) * sortDir;
          });
          rows.forEach(function (r) {
            tbody.appendChild(r);
          });
        });
      });
    });

    document.querySelectorAll("input[data-sl-filter]").forEach(function (input) {
      const targetId = input.getAttribute("data-sl-filter");
      const table = document.getElementById(targetId);
      if (!table || !table.tBodies.length) return;
      input.addEventListener("input", function () {
        const q = input.value.toLowerCase();
        Array.from(table.tBodies[0].rows).forEach(function (row) {
          row.style.display = !q || row.textContent.toLowerCase().includes(q) ? "" : "none";
        });
      });
    });
  }

  function initCopyButtons() {
    document.querySelectorAll("[data-sl-copy]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const wrap = btn.closest(".sl-code-wrap");
        const code = wrap ? wrap.querySelector("code") : null;
        if (!code) return;
        const text = code.textContent || "";
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () {
            toast("Copied", "Snippet copied to clipboard.", "ok");
          });
        } else {
          toast("Copied", "Select and press Ctrl+C to copy.", "info");
        }
      });
    });
  }

  function initModals() {
    document.querySelectorAll("[data-sl-open]").forEach(function (trigger) {
      const id = trigger.getAttribute("data-sl-open");
      const modal = document.getElementById(id);
      if (!modal) return;
      trigger.addEventListener("click", function () {
        modal.hidden = false;
        const firstInput = modal.querySelector("input, button");
        if (firstInput) firstInput.focus();
      });
    });

    document.querySelectorAll(".sl-backdrop").forEach(function (backdrop) {
      backdrop.addEventListener("click", function (e) {
        if (e.target === backdrop) backdrop.hidden = true;
      });
      backdrop.querySelectorAll("[data-sl-close]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          backdrop.hidden = true;
        });
      });
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        document.querySelectorAll(".sl-backdrop").forEach(function (b) {
          b.hidden = true;
        });
      }
    });
  }

  function initCommandPalette() {
    const palette = document.getElementById("sl-cmd-palette");
    if (!palette) return;
    const input = palette.querySelector("[data-sl-cmd-input]");
    const items = Array.from(palette.querySelectorAll(".sl-cmd-item"));
    let activeIdx = 0;

    function visibleItems() {
      return items.filter(function (el) {
        return !el.hidden;
      });
    }

    function renderSelection() {
      const vis = visibleItems();
      vis.forEach(function (el, i) {
        el.setAttribute("aria-selected", i === activeIdx ? "true" : "false");
      });
    }

    function openPalette() {
      palette.hidden = false;
      if (input) {
        input.value = "";
        input.focus();
      }
      items.forEach(function (el) {
        el.hidden = false;
      });
      activeIdx = 0;
      renderSelection();
    }

    document.addEventListener("keydown", function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (palette.hidden) openPalette();
        else palette.hidden = true;
      }
    });

    document.querySelectorAll("[data-sl-cmd-open]").forEach(function (btn) {
      btn.addEventListener("click", openPalette);
    });

    if (input) {
      input.addEventListener("input", function () {
        const q = input.value.toLowerCase();
        items.forEach(function (el) {
          el.hidden = q && !el.textContent.toLowerCase().includes(q);
        });
        activeIdx = 0;
        renderSelection();
      });
      input.addEventListener("keydown", function (e) {
        const vis = visibleItems();
        if (!vis.length) return;
        if (e.key === "ArrowDown") {
          e.preventDefault();
          activeIdx = (activeIdx + 1) % vis.length;
          renderSelection();
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          activeIdx = (activeIdx - 1 + vis.length) % vis.length;
          renderSelection();
        } else if (e.key === "Enter") {
          e.preventDefault();
          vis[activeIdx].click();
        }
      });
    }

    items.forEach(function (el) {
      el.addEventListener("click", function () {
        const action = el.getAttribute("data-action");
        palette.hidden = true;
        if (action === "theme") {
          const next = toggleTheme();
          toast("Theme updated", "Switched to " + next + " mode.", "info");
        } else if (action === "toast") {
          toast("Action triggered", "Executed: " + el.textContent.trim(), "ok");
        }
      });
    });
  }

  function initAll() {
    initTheme();
    initTabs();
    initSortableTables();
    initCopyButtons();
    initModals();
    initCommandPalette();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAll);
  } else {
    initAll();
  }

  global.SlateUI = {
    applyTheme: applyTheme,
    toggleTheme: toggleTheme,
    toast: toast,
    initAll: initAll,
  };
})(window);
