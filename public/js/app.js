const $ = (selector) => document.querySelector(selector);

function protocolCard(item) {
  const initials = item.name.replace(" (WS)", "").slice(0, 2).toUpperCase();
  return `
    <article class="protocol-card glass">
      <div class="protocol-top">
        <span class="protocol-icon">${initials}</span>
        <span class="port">:${item.port}</span>
      </div>
      <h3>${escapeHtml(item.name)}</h3>
      <p>${escapeHtml(item.transport)} · پورت نمونه</p>
    </article>`;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

async function loadDashboard() {
  $("#today").textContent = new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "medium"
  }).format(new Date());

  try {
    const [protocolResponse, healthResponse, summaryResponse] = await Promise.all([
      fetch("/api/protocols"),
      fetch("/api/health"),
      fetch("/api/summary")
    ]);
    if (!protocolResponse.ok) throw new Error("Could not load protocols");
    const protocols = await protocolResponse.json();
    const health = await healthResponse.json();
    const summary = await summaryResponse.json();

    $("#protocol-count").textContent = protocols.length;
    $("#configured-count").textContent = summary.configuredCount ?? 0;
    $("#db-status").textContent =
      health.database === "connected" ? "متصل" :
      health.database === "not_configured" ? "تنظیم نشده" : "قطع";
    $("#api-status").textContent = health.status === "online"
      ? "API فعال است" : "API نیاز به بررسی دارد";
    $("#protocol-grid").innerHTML = protocols.map(protocolCard).join("");
  } catch {
    $("#db-status").textContent = "نامشخص";
    $("#api-status").textContent = "ارتباط با سرور برقرار نشد";
    $("#protocol-grid").innerHTML =
      '<div class="loading glass">دریافت اطلاعات ناموفق بود. اتصال سرور و دیتابیس را بررسی کن.</div>';
  }
}

loadDashboard();
