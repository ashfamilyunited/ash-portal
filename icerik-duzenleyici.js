(function () {
  const TOOL_ID = "icerik-duzenleyici";
  const TAB_LABEL = "✏️ Site Düzenleyici";
  const STORAGE_KEY = "ash_easy_editor_v4";

  let data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{"texts":{},"hidden":{},"boxes":{}}');
  if (!data.boxes) data.boxes = {};
  let editMode = false;

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  function isAdmin() {
    const txt = document.body ? document.body.innerText : "";
    const role = (localStorage.getItem("ash_auth_role") || sessionStorage.getItem("ash_auth_role") || "").toLowerCase();
    return txt.includes("Araç Yönetimi") || txt.includes("R5 & R4 Kadrosunu Düzenle") || txt.includes("Kurucu") || role === "founder" || role === "admin";
  }

  // Sayfadaki tüm metinleri ve kutuları etiketle
  function preparePage() {
    // 1) Metin / Sekme / Buton İsimleri
    const textEls = Array.from(document.querySelectorAll("h1, h2, h3, h4, button, a, label, span, p, [role='tab']")).filter(el => {
      if (el.closest("#ash-cms-panel") || el.closest("#ash-cms-bar") || el.closest("#ash-cms-modal") || el.closest(".ash-box-ctrl")) return false;
      if (el.children.length > 0 && el.tagName !== "BUTTON" && el.tagName !== "A") return false;
      const t = (el.textContent || "").trim();
      return t.length > 0 && t.length < 200;
    });

    textEls.forEach((el, i) => {
      if (!el.dataset.ashTxtId) {
        el.dataset.ashTxtId = (el.id || el.tagName + "_t_" + i + "_" + el.textContent.trim().slice(0, 10)).replace(/[^a-zA-Z0-9_-]/g, "_");
      }
      const tid = el.dataset.ashTxtId;
      if (data.texts[tid] !== undefined) el.textContent = data.texts[tid];
      if (data.hidden[tid]) el.style.display = "none";
    });

    // 2) Kutular / Kartlar / Paneller
    const boxEls = Array.from(document.querySelectorAll("section, article, .card, .panel, [id^='ash-panel-'], [id^='tool-'], main > div, .tab-content > div > div")).filter(el => {
      if (el.id === "ash-cms-panel" || el.closest("#ash-cms-panel")) return false;
      if (el.tagName === "HEADER" || el.tagName === "NAV") return false;
      return el.offsetHeight > 40 && el.offsetWidth > 100;
    });

    boxEls.forEach((box, i) => {
      if (!box.dataset.ashBoxId) {
        box.dataset.ashBoxId = (box.id || "ash_box_" + i);
      }
      const bid = box.dataset.ashBoxId;
      const cfg = data.boxes[bid];
      if (!cfg) return;

      if (cfg.hidden) {
        box.style.display = "none";
        return;
      }
      if (cfg.free) {
        if (box.parentElement !== document.body) document.body.appendChild(box);
        box.style.position = "absolute";
        box.style.left = cfg.x + "px";
        box.style.top = cfg.y + "px";
        box.style.width = cfg.w + "px";
        box.style.margin = "0";
        box.style.zIndex = "40";
      } else if (cfg.w) {
        box.style.width = cfg.w + "px";
      }
    });
  }

  function setEditMode(active) {
    if (active && !isAdmin()) {
      alert("Sadece Kurucu / Yönetici girişi yapıldığında kullanılabilir.");
      return;
    }
    editMode = active;
    preparePage();

    // Yazıların üzerine mavi çerçeve ve tıklama olayı koy
    document.querySelectorAll("[data-ash-txt-id]").forEach(el => {
      el.style.outline = active ? "1px dashed #38bdf8" : "";
      el.style.cursor = active ? "pointer" : "";
    });

    // Kutuların üstüne net tutma/taşıma çubuğu koy
    document.querySelectorAll("[data-ash-box-id]").forEach(box => {
      const bid = box.dataset.ashBoxId;
      const oldBar = box.querySelector(".ash-box-ctrl");
      if (!active) {
        if (oldBar) oldBar.remove();
        box.style.outline = "";
        return;
      }

      box.style.outline = "2px dashed #f59e0b";
      if (!oldBar) {
        const bar = document.createElement("div");
        bar.className = "ash-box-ctrl";
        bar.style.cssText = "background:#d97706;color:#fff;padding:6px 10px;border-radius:6px;font-size:12px;font-weight:700;display:flex;align-items:center;gap:8px;cursor:grab;user-select:none;margin-bottom:6px;z-index:9999;";
        bar.innerHTML = `
          <span style="margin-right:auto;">✥ BURADAN TUT VE İSTEDİĞİN YERE SÜRÜKLE</span>
          <button type="button" class="b-narrow" style="background:#0f172a;color:#38bdf8;border:none;padding:3px 7px;border-radius:4px;cursor:pointer;">Daralt</button>
          <button type="button" class="b-wide" style="background:#0f172a;color:#4ade80;border:none;padding:3px 7px;border-radius:4px;cursor:pointer;">Genişlet</button>
          <button type="button" class="b-reset" style="background:#7f1d1d;color:#fff;border:none;padding:3px 7px;border-radius:4px;cursor:pointer;">Sabitle</button>
        `;

        bar.querySelector(".b-narrow").onclick = (e) => {
          e.stopPropagation();
          const nw = Math.max(260, box.offsetWidth - 80);
          box.style.width = nw + "px";
          data.boxes[bid] = Object.assign(data.boxes[bid] || {}, { w: nw });
          save();
        };
        bar.querySelector(".b-wide").onclick = (e) => {
          e.stopPropagation();
          const nw = box.offsetWidth + 80;
          box.style.width = nw + "px";
          data.boxes[bid] = Object.assign(data.boxes[bid] || {}, { w: nw });
          save();
        };
        bar.querySelector(".b-reset").onclick = (e) => {
          e.stopPropagation();
          delete data.boxes[bid];
          save();
          location.reload();
        };

        // Sadece bu turuncu tutamaçtan basılı tutunca sürükle (yazılarla çakışmaz)
        bar.onmousedown = function (e) {
          if (e.target.tagName === "BUTTON") return;
          e.preventDefault();
          bar.style.cursor = "grabbing";
          const rect = box.getBoundingClientRect();
          const sx = e.clientX, sy = e.clientY;
          const sl = rect.left + window.scrollX, st = rect.top + window.scrollY;
          const sw = rect.width;

          if (box.parentElement !== document.body) document.body.appendChild(box);
          box.style.position = "absolute";
          box.style.left = sl + "px";
          box.style.top = st + "px";
          box.style.width = sw + "px";
          box.style.margin = "0";
          box.style.zIndex = "50";

          function onMove(ev) {
            box.style.left = Math.max(0, sl + (ev.clientX - sx)) + "px";
            box.style.top = Math.max(0, st + (ev.clientY - sy)) + "px";
          }
          function onUp() {
            bar.style.cursor = "grab";
            document.removeEventListener("mousemove", onMove);
            document.removeEventListener("mouseup", onUp);
            data.boxes[bid] = {
              free: true,
              x: parseInt(box.style.left, 10),
              y: parseInt(box.style.top, 10),
              w: parseInt(box.style.width, 10)
            };
            save();
          }
          document.addEventListener("mousemove", onMove);
          document.addEventListener("mouseup", onUp);
        };

        box.insertBefore(bar, box.firstChild);
      }
    });

    // Alt kontrol çubuğu
    const existingBar = document.getElementById("ash-cms-bar");
    if (active && !existingBar) {
      const fbar = document.createElement("div");
      fbar.id = "ash-cms-bar";
      fbar.style.cssText = "position:fixed;bottom:16px;right:16px;background:#0f172a;color:#fff;padding:12px 18px;border-radius:12px;border:2px solid #38bdf8;box-shadow:0 10px 25px rgba(0,0,0,0.7);z-index:99999;font-family:sans-serif;display:flex;align-items:center;gap:12px;";
      fbar.innerHTML = `
        <span style="font-size:13px;font-weight:700;color:#38bdf8;">✏️ Mavi Yazıya Tıkla = İsim Değiştir &nbsp;|&nbsp; Turuncu Çubuktan Tut = Yer Değiştir</span>
        <button id="ash-cms-finish" style="background:#16a34a;color:#fff;border:none;padding:7px 14px;border-radius:6px;font-weight:700;cursor:pointer;">🔒 Kaydet & Bitir</button>
      `;
      document.body.appendChild(fbar);
      fbar.querySelector("#ash-cms-finish").onclick = () => setEditMode(false);
    } else if (!active && existingBar) {
      existingBar.remove();
    }
  }

  // Mavi çerçeveli herhangi bir yazıya tıklanınca isim değiştirme penceresini aç
  document.addEventListener("click", function (e) {
    if (!editMode) return;
    if (e.target.closest(".ash-box-ctrl") || e.target.closest("#ash-cms-bar") || e.target.closest("#ash-cms-modal") || e.target.closest("#ash-cms-panel")) return;

    const txtTarget = e.target.closest("[data-ash-txt-id]");
    if (!txtTarget) return;

    e.preventDefault();
    e.stopPropagation();

    const tid = txtTarget.dataset.ashTxtId;
    const oldModal = document.getElementById("ash-cms-modal");
    if (oldModal) oldModal.remove();

    const modal = document.createElement("div");
    modal.id = "ash-cms-modal";
    modal.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.75);display:flex;align-items:center;justify-content:center;z-index:100000;font-family:sans-serif;";
    modal.innerHTML = `
      <div style="background:#1e293b;color:#f8fafc;padding:22px;border-radius:14px;border:1px solid #38bdf8;width:90%;max-width:400px;">
        <h3 style="margin:0 0 10px;color:#38bdf8;">✏️ İsmi / Yazıyı Değiştir</h3>
        <input id="ash-new-name" type="text" value="${txtTarget.textContent.trim().replace(/"/g, '&quot;')}" style="width:100%;box-sizing:border-box;padding:10px;border-radius:8px;background:#0f172a;color:#fff;border:1px solid #475569;font-size:15px;margin-bottom:14px;">
        <div style="display:flex;gap:8px;justify-content:flex-end;">
          <button id="ash-m-hide" style="background:#dc2626;color:#fff;border:none;padding:8px 12px;border-radius:6px;cursor:pointer;margin-right:auto;">Gizle</button>
          <button id="ash-m-cancel" style="background:#475569;color:#fff;border:none;padding:8px 12px;border-radius:6px;cursor:pointer;">İptal</button>
          <button id="ash-m-ok" style="background:#16a34a;color:#fff;border:none;padding:8px 16px;border-radius:6px;font-weight:700;cursor:pointer;">Kaydet</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    modal.querySelector("#ash-m-ok").onclick = () => {
      const v = modal.querySelector("#ash-new-name").value;
      txtTarget.textContent = v;
      data.texts[tid] = v;
      save();
      modal.remove();
    };
    modal.querySelector("#ash-m-hide").onclick = () => {
      txtTarget.style.display = "none";
      data.hidden[tid] = true;
      save();
      modal.remove();
    };
    modal.querySelector("#ash-m-cancel").onclick = () => modal.remove();
  }, true);

  function renderPanel(container) {
    if (!container) return;
    container.id = "ash-cms-panel";
    if (!isAdmin()) { container.style.display = "none"; return; }
    container.style.display = "block";
    if (container.dataset.ready === "1") return;
    container.dataset.ready = "1";

    container.innerHTML = `
      <div style="background:linear-gradient(145deg,#0f172a,#1e293b);color:#f8fafc;padding:24px;border-radius:14px;border:2px solid #38bdf8;max-width:950px;margin:16px auto;font-family:system-ui,sans-serif;">
        <h2 style="margin-top:0;color:#38bdf8;">✏️ [ASH] Kolay Site Düzenleyici (İsim & Yer Değiştirme)</h2>
        <p style="color:#cbd5e1;font-size:14px;">Aşağıdaki mavi butona bastığınızda:<br>
        • <b>İsim değiştirmek için:</b> Mavi çerçeveli herhangi bir yazıya tıklayın.<br>
        • <b>Yer değiştirmek için:</b> Kutuların tepesinde çıkan <b>turuncu çubuktan</b> tutup istediğiniz yere sürükleyin.</p>
        <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:16px;">
          <button id="ash-start-easy" style="background:#0284c7;color:#fff;border:none;padding:12px 20px;border-radius:8px;font-weight:700;cursor:pointer;font-size:15px;">✏️ Düzenlemeyi Başlat</button>
          <button id="ash-reset-easy" style="background:#dc2626;color:#fff;border:none;padding:12px 18px;border-radius:8px;font-weight:700;cursor:pointer;">🔄 Her Şeyi Sıfırla</button>
        </div>
      </div>
    `;
    container.querySelector("#ash-start-easy").onclick = () => setEditMode(true);
    container.querySelector("#ash-reset-easy").onclick = () => { localStorage.removeItem(STORAGE_KEY); location.reload(); };
  }

  window.ASH_TOOLS = window.ASH_TOOLS || {};
  window.ASH_TOOLS[TOOL_ID] = { id: TOOL_ID, title: TAB_LABEL, render: renderPanel };
  if (typeof window.registerAshTool === "function") {
    window.registerAshTool(TOOL_ID, TAB_LABEL, renderPanel);
  }

  function checkVis() {
    const admin = isAdmin();
    const tab = document.getElementById("ash-tab-" + TOOL_ID) ||
                Array.from(document.querySelectorAll("button, a, div[role='tab'], [data-tool-id]"))
                  .find(el => el.dataset.toolId === TOOL_ID || (el.textContent && el.textContent.includes("Site Düzenleyici")));
    const panel = document.getElementById("ash-cms-panel") || document.getElementById("tool-" + TOOL_ID);
    if (tab) tab.style.display = admin ? "" : "none";
    if (!admin && panel) panel.style.display = "none";
  }

  setInterval(checkVis, 1200);
  window.addEventListener("load", () => setTimeout(() => { preparePage(); checkVis(); }, 500));
})();
