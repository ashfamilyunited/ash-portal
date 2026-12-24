(function () {
  const TOOL_ID = "icerik-duzenleyici";
  const TAB_LABEL = "✏️ Tam Serbest Site Düzenleyici";
  const STORAGE_KEY = "ash_pixel_cms_v3";

  // { texts: {}, hidden: {}, styles: {}, free: { uid: { x, y, w, h, z } } }
  let data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{"texts":{},"hidden":{},"styles":{},"free":{}}');
  if (!data.free) data.free = {};
  let editMode = false;

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  function isAdmin() {
    const txt = document.body ? document.body.innerText : "";
    const role = (localStorage.getItem("ash_auth_role") || sessionStorage.getItem("ash_auth_role") || "").toLowerCase();
    return txt.includes("Araç Yönetimi") || txt.includes("R5 & R4 Kadrosunu Düzenle") || txt.includes("Kurucu") || role === "founder" || role === "admin";
  }

  function applySavedState() {
    const selectors = "section, article, .card, .panel, [id^='ash-panel-'], [id^='tool-'], h1, h2, h3, h4, button, a, label, p, span, [role='tab']";
    const list = Array.from(document.querySelectorAll(selectors)).filter(el => {
      if (el.closest("#ash-cms-panel") || el.closest("#ash-cms-floating") || el.closest("#ash-cms-modal")) return false;
      const isBox = ["SECTION", "ARTICLE"].includes(el.tagName) || el.classList.contains("card") || el.classList.contains("panel") || (el.id && (el.id.startsWith("ash-panel-") || el.id.startsWith("tool-")));
      if (!isBox && el.children.length > 0 && el.tagName !== "BUTTON" && el.tagName !== "A") return false;
      const t = (el.textContent || "").trim();
      return t.length > 0 && (isBox || t.length < 250);
    });

    list.forEach((el, i) => {
      if (!el.dataset.ashEditId) {
        const key = (el.id || el.tagName + "_" + i + "_" + el.textContent.trim().slice(0, 12)).replace(/[^a-zA-Z0-9_-]/g, "_");
        el.dataset.ashEditId = key;
      }
      const id = el.dataset.ashEditId;

      if (data.texts[id] !== undefined) el.textContent = data.texts[id];
      if (data.hidden[id]) el.style.display = "none";
      if (data.styles[id]) {
        if (data.styles[id].color) el.style.color = data.styles[id].color;
        if (data.styles[id].fontSize) el.style.fontSize = data.styles[id].fontSize;
      }
      if (data.free[id]) {
        const f = data.free[id];
        if (el.parentElement !== document.body && f.detached) {
          document.body.appendChild(el);
        }
        el.style.position = "absolute";
        el.style.left = f.x + "px";
        el.style.top = f.y + "px";
        if (f.w) el.style.width = f.w + "px";
        if (f.h) el.style.minHeight = f.h + "px";
        el.style.margin = "0";
        el.style.zIndex = f.z || "30";
      }
    });
    return list;
  }

  function enableFreeDragAndEdit(active) {
    if (active && !isAdmin()) {
      alert("Sadece Yönetici / Kurucu girişi yapıldığında kullanılabilir.");
      return;
    }
    editMode = active;
    const list = applySavedState();

    list.forEach(el => {
      const id = el.dataset.ashEditId;
      const oldResize = el.querySelector(".ash-px-resize");

      if (!active) {
        el.style.outline = "";
        el.style.cursor = "";
        if (oldResize) oldResize.remove();
        return;
      }

      el.style.outline = "1px dashed #f59e0b";
      el.style.cursor = "grab";

      // Sağ alt köşeye piksel boyutlandırma tutamacı ekle
      if (!oldResize && el.offsetWidth > 60 && el.offsetHeight > 25) {
        if (getComputedStyle(el).position === "static") el.style.position = "relative";
        const dot = document.createElement("div");
        dot.className = "ash-px-resize";
        dot.title = "Köşeden çekip boyutlandır";
        dot.style.cssText = "position:absolute;right:0;bottom:0;width:12px;height:12px;background:#f59e0b;cursor:nwse-resize;z-index:9999;";
        dot.onmousedown = function (ev) {
          ev.preventDefault();
          ev.stopPropagation();
          const sx = ev.clientX, sy = ev.clientY;
          const sw = el.offsetWidth, sh = el.offsetHeight;
          function onRMove(mEv) {
            el.style.width = Math.max(40, sw + (mEv.clientX - sx)) + "px";
            el.style.minHeight = Math.max(24, sh + (mEv.clientY - sy)) + "px";
          }
          function onRUp() {
            document.removeEventListener("mousemove", onRMove);
            document.removeEventListener("mouseup", onRUp);
            data.free[id] = Object.assign(data.free[id] || {}, {
              x: parseInt(el.style.left || el.getBoundingClientRect().left + window.scrollX, 10),
              y: parseInt(el.style.top || el.getBoundingClientRect().top + window.scrollY, 10),
              w: parseInt(el.style.width, 10),
              h: parseInt(el.style.minHeight, 10)
            });
            save();
          }
          document.addEventListener("mousemove", onRMove);
          document.addEventListener("mouseup", onRUp);
        };
        el.appendChild(dot);
      }
    });

    const bar = document.getElementById("ash-cms-floating");
    if (active && !bar) {
      const div = document.createElement("div");
      div.id = "ash-cms-floating";
      div.style.cssText = "position:fixed;bottom:16px;right:16px;background:#0f172a;color:#fff;padding:12px 18px;border-radius:12px;border:2px solid #f59e0b;box-shadow:0 10px 25px rgba(0,0,0,0.7);z-index:99999;font-family:sans-serif;display:flex;align-items:center;gap:12px;flex-wrap:wrap;";
      div.innerHTML = `
        <span style="font-size:13px;font-weight:700;color:#fbbf24;">✥ Sürükle = İstediğin Yere Koy &nbsp;|&nbsp; Tıkla = İsim / Ayar Değiştir</span>
        <button id="ash-cms-done" style="background:#16a34a;color:#fff;border:none;padding:7px 14px;border-radius:6px;font-weight:700;cursor:pointer;">🔒 Kilitle & Bitir</button>
      `;
      document.body.appendChild(div);
      div.querySelector("#ash-cms-done").onclick = () => enableFreeDragAndEdit(false);
    } else if (!active && bar) {
      bar.remove();
    }
  }

  // Fare ile Sınırsız Piksel Sürükleme + Kısa Tıklamada İsim/Özellik Penceresi
  document.addEventListener("mousedown", function (e) {
    if (!editMode || e.button !== 0) return;
    if (e.target.classList.contains("ash-px-resize")) return;
    const target = e.target.closest("[data-ash-edit-id]");
    if (!target || target.closest("#ash-cms-panel") || target.closest("#ash-cms-floating") || target.closest("#ash-cms-modal")) return;

    e.preventDefault();
    e.stopPropagation();

    const id = target.dataset.ashEditId;
    const rect = target.getBoundingClientRect();
    const startLeft = rect.left + (window.scrollX || window.pageXOffset);
    const startTop = rect.top + (window.scrollY || window.pageYOffset);
    const startX = e.clientX;
    const startY = e.clientY;
    const initW = rect.width;
    let moved = false;

    function onMouseMove(ev) {
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      if (!moved && (Math.abs(dx) > 4 || Math.abs(dy) > 4)) {
        moved = true;
        if (target.parentElement !== document.body) {
          document.body.appendChild(target);
        }
        target.style.position = "absolute";
        target.style.width = initW + "px";
        target.style.margin = "0";
        target.style.zIndex = "50";
        target.style.cursor = "grabbing";
      }
      if (moved) {
        target.style.left = Math.max(0, startLeft + dx) + "px";
        target.style.top = Math.max(0, startTop + dy) + "px";
      }
    }

    function onMouseUp() {
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
      target.style.cursor = "grab";

      if (moved) {
        data.free[id] = {
          detached: true,
          x: parseInt(target.style.left, 10),
          y: parseInt(target.style.top, 10),
          w: parseInt(target.style.width, 10),
          z: target.style.zIndex || "50"
        };
        save();
      } else {
        openEditorModal(target, id);
      }
    }

    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseup", onMouseUp);
  }, true);

  function openEditorModal(el, id) {
    const old = document.getElementById("ash-cms-modal");
    if (old) old.remove();

    const isLeaf = el.children.length === 0 || el.tagName === "BUTTON" || el.tagName === "A" || (el.children.length === 1 && el.querySelector(".ash-px-resize"));
    const curText = isLeaf ? el.textContent.trim() : "";
    const f = data.free[id] || { x: Math.round(el.getBoundingClientRect().left + window.scrollX), y: Math.round(el.getBoundingClientRect().top + window.scrollY), w: el.offsetWidth };

    const modal = document.createElement("div");
    modal.id = "ash-cms-modal";
    modal.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.75);display:flex;align-items:center;justify-content:center;z-index:100000;font-family:sans-serif;";
    modal.innerHTML = `
      <div style="background:#1e293b;color:#f8fafc;padding:22px;border-radius:14px;border:1px solid #f59e0b;width:92%;max-width:440px;box-shadow:0 20px 40px rgba(0,0,0,0.7);">
        <h3 style="margin:0 0 12px;color:#fbbf24;">✏️ İsim & Tam Piksel Konumu</h3>
        ${isLeaf ? `
          <label style="display:block;font-size:12px;color:#94a3b8;margin-bottom:4px;">Görünen İsim / Yazı:</label>
          <input id="ash-ed-txt" type="text" value="${curText.replace(/"/g, '&quot;')}" style="width:100%;box-sizing:border-box;padding:9px;border-radius:8px;background:#0f172a;color:#fff;border:1px solid #475569;font-size:14px;margin-bottom:12px;">
        ` : ""}
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:12px;">
          <div>
            <label style="display:block;font-size:11px;color:#94a3b8;">Sol (X px):</label>
            <input id="ash-ed-x" type="number" value="${f.x}" style="width:100%;box-sizing:border-box;padding:6px;border-radius:6px;background:#0f172a;color:#fff;border:1px solid #475569;">
          </div>
          <div>
            <label style="display:block;font-size:11px;color:#94a3b8;">Üst (Y px):</label>
            <input id="ash-ed-y" type="number" value="${f.y}" style="width:100%;box-sizing:border-box;padding:6px;border-radius:6px;background:#0f172a;color:#fff;border:1px solid #475569;">
          </div>
          <div>
            <label style="display:block;font-size:11px;color:#94a3b8;">Genişlik (px):</label>
            <input id="ash-ed-w" type="number" value="${f.w}" style="width:100%;box-sizing:border-box;padding:6px;border-radius:6px;background:#0f172a;color:#fff;border:1px solid #475569;">
          </div>
        </div>
        <div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;">
          <button id="ash-ed-hide" style="background:#dc2626;color:#fff;border:none;padding:8px 12px;border-radius:6px;cursor:pointer;margin-right:auto;">👁️‍🗨️ Gizle</button>
          <button id="ash-ed-snap" style="background:#d97706;color:#fff;border:none;padding:8px 10px;border-radius:6px;cursor:pointer;">Yerine Oturt</button>
          <button id="ash-ed-cancel" style="background:#475569;color:#fff;border:none;padding:8px 12px;border-radius:6px;cursor:pointer;">Kapat</button>
          <button id="ash-ed-save" style="background:#16a34a;color:#fff;border:none;padding:8px 16px;border-radius:6px;font-weight:700;cursor:pointer;">💾 Kaydet</button>
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    modal.querySelector("#ash-ed-save").onclick = () => {
      if (isLeaf) {
        const val = modal.querySelector("#ash-ed-txt").value;
        const resizeDot = el.querySelector(".ash-px-resize");
        el.textContent = val;
        if (resizeDot) el.appendChild(resizeDot);
        data.texts[id] = val;
      }
      const nx = parseInt(modal.querySelector("#ash-ed-x").value, 10);
      const ny = parseInt(modal.querySelector("#ash-ed-y").value, 10);
      const nw = parseInt(modal.querySelector("#ash-ed-w").value, 10);
      if (el.parentElement !== document.body) document.body.appendChild(el);
      el.style.position = "absolute";
      el.style.left = nx + "px";
      el.style.top = ny + "px";
      el.style.width = nw + "px";
      el.style.margin = "0";
      data.free[id] = { detached: true, x: nx, y: ny, w: nw, z: "50" };
      save();
      modal.remove();
    };

    modal.querySelector("#ash-ed-snap").onclick = () => {
      delete data.free[id];
      save();
      location.reload();
    };

    modal.querySelector("#ash-ed-hide").onclick = () => {
      el.style.display = "none";
      data.hidden[id] = true;
      save();
      modal.remove();
    };

    modal.querySelector("#ash-ed-cancel").onclick = () => modal.remove();
  }

  function renderPanel(container) {
    if (!container) return;
    container.id = "ash-cms-panel";
    if (!isAdmin()) { container.style.display = "none"; return; }
    container.style.display = "block";
    if (container.dataset.ready === "1") return;
    container.dataset.ready = "1";

    container.innerHTML = `
      <div style="background:linear-gradient(145deg,#0f172a,#1e293b);color:#f8fafc;padding:24px;border-radius:14px;border:2px solid #f59e0b;max-width:1050px;margin:16px auto;font-family:system-ui,sans-serif;">
        <h2 style="margin-top:0;color:#fbbf24;">✏️ [ASH] Tam Serbest Sürükle-Bırak & İsim Düzenleyici</h2>
        <p style="color:#cbd5e1;font-size:14px;">Hiçbir sınır veya sıra kuralı olmadan: <b>Basılı tutup sürüklediğiniz</b> her kutuyu, butonu veya sekmeyi ekranın istediğiniz herhangi bir milimetresine koyabilirsiniz. <b>Kısa tıkladığınızda</b> ise ismini ve tam koordinatını değiştirebilirsiniz.</p>
        <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:16px;">
          <button id="ash-btn-go" style="background:#d97706;color:#fff;border:none;padding:12px 18px;border-radius:8px;font-weight:700;cursor:pointer;">✥ Tam Serbest Düzenlemeyi Aç</button>
          <button id="ash-btn-unhide" style="background:#0d9488;color:#fff;border:none;padding:12px 18px;border-radius:8px;font-weight:700;cursor:pointer;">👁️ Gizlenenleri Göster</button>
          <button id="ash-btn-exp" style="background:#6366f1;color:#fff;border:none;padding:12px 18px;border-radius:8px;font-weight:700;cursor:pointer;">📤 Ayarları Kopyala</button>
          <button id="ash-btn-imp" style="background:#475569;color:#fff;border:none;padding:12px 18px;border-radius:8px;font-weight:700;cursor:pointer;">📥 Ayar Yükle</button>
          <button id="ash-btn-rst" style="background:#dc2626;color:#fff;border:none;padding:12px 18px;border-radius:8px;font-weight:700;cursor:pointer;">🔄 Tümünü Sıfırla</button>
        </div>
      </div>
    `;

    container.querySelector("#ash-btn-go").onclick = () => enableFreeDragAndEdit(true);
    container.querySelector("#ash-btn-unhide").onclick = () => { data.hidden = {}; save(); location.reload(); };
    container.querySelector("#ash-btn-exp").onclick = () => { const s = JSON.stringify(data); navigator.clipboard?.writeText(s); prompt("Yedek kodunuz:", s); };
    container.querySelector("#ash-btn-imp").onclick = () => { const r = prompt("Kodu yapıştırın:"); if (r) { try { data = JSON.parse(r); save(); location.reload(); } catch (e) { alert("Hatalı kod."); } } };
    container.querySelector("#ash-btn-rst").onclick = () => { localStorage.removeItem(STORAGE_KEY); location.reload(); };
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
                  .find(el => el.dataset.toolId === TOOL_ID || (el.textContent && el.textContent.includes("Tam Serbest Site Düzenleyici")));
    const panel = document.getElementById("ash-cms-panel") || document.getElementById("tool-" + TOOL_ID);
    if (tab) tab.style.display = admin ? "" : "none";
    if (!admin && panel) panel.style.display = "none";
  }

  setInterval(checkVis, 1200);
  window.addEventListener("load", () => setTimeout(() => { applySavedState(); checkVis(); }, 500));
})();
