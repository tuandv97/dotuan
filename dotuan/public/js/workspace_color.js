(() => {
  const COLOR_MAP = {
    /* Key = tên workspace (slug/tiêu đề không dấu thường dùng) */
    // ví dụ: "Bán hàng" trên URL thường là "Sales" hoặc "ban-hang" tuỳ bản của bạn
    "selling":        { bg: "#2563eb", fg: "#ffffff", hover: "rgba(255,255,255,.10)" },
    "buying":     { bg: "#16a34a", fg: "#ffffff", hover: "rgba(255,255,255,.10)" },
    "stock":   { bg: "#7c3aed", fg: "#ffffff", hover: "rgba(255,255,255,.10)" },
    "hr":           { bg: "#0ea5e9", fg: "#ffffff", hover: "rgba(255,255,255,.10)" },
    "build":     { bg: "#ea580c", fg: "#ffffff", hover: "rgba(255,255,255,.10)" },
    // thêm tuỳ ý...
  };

  function slugify(name) {
    return (name || "")
      .toString()
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "") // bỏ dấu
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  }

  function get_workspace_key() {
    // route kiểu /app/[workspace] hoặc /app/workspace/[name]
    const r = (window.frappe && frappe.get_route && frappe.get_route()) || [];
    // ưu tiên phần sau của /app
    if (r[0] === "app" && r[1]) return slugify(r[1]);
    if (r[0] === "workspace" && r[1]) return slugify(r[1]);
    // fallback: lấy tiêu đề trang
    const t = document.querySelector(".page-title")?.textContent?.trim();
    if (t) return slugify(t);
    return "";
  }

  function apply_colors() {
    const key = get_workspace_key();
    const cfg = COLOR_MAP[key];
    const root = document.documentElement;
    if (cfg) {
      root.style.setProperty("--ws-sidebar-bg", cfg.bg);
      root.style.setProperty("--ws-sidebar-fg", cfg.fg || "#ffffff");
      root.style.setProperty("--ws-hover-bg",   cfg.hover || "rgba(255,255,255,.08)");
      document.body.classList.add("ws-colored");
    } else {
      // mặc định
      root.style.removeProperty("--ws-sidebar-bg");
      root.style.removeProperty("--ws-sidebar-fg");
      root.style.removeProperty("--ws-hover-bg");
      document.body.classList.remove("ws-colored");
    }
  }

  // chạy khi load xong và mỗi lần đổi route
  const boot = () => {
    apply_colors();
    // Frappe router
    if (window.frappe?.router?.on) {
      frappe.router.on("change", () => setTimeout(apply_colors, 0));
    } else {
      // fallback: quan sát url thay đổi (SPA)
      let last = location.pathname + location.hash;
      setInterval(() => {
        const now = location.pathname + location.hash;
        if (now !== last) { last = now; apply_colors(); }
      }, 300);
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
