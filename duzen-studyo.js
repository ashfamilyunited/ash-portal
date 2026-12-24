(function () {
  const TOOL_ID = "duzen-studyo";
  const TAB_LABEL = "🎨 Düzen & Araç Yöneticisi";
  const STORAGE_KEY = "ash_master_layout_v4";

  // { items: { id: { left, top, width, customPos, collapsed, zIndex, order } }, theme: { bg, accent } }
  let state = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{"items":{}}');
  if (!state.items) state.items = {};
  let editMode = false;

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  // Sayfadaki tüm bağımsız kutuları, hesaplayıcıları ve panelleri bul (hiçbir kısıtlama olmadan)
  function getAllBlocks() {
    const selectors = [
      "section", "article", ".card", ".panel",
      "[id^='ash-panel-']", "[id^='tool-']",
      "main > div", ".tab-content > div > div", ".container > div"
    ];
    const raw = Array.from(document.querySelectorAll(selectors.join(",")));
    const blocks = [];

    raw.forEach((el, idx) => {
      if (el.id === "ash-studio-panel" || el.closest("#ash-studio-panel")) return;
      if (el.id === "ash-quick-bar" || el.closest("#ash-quick-bar")) return;
      if (el.tagName === "HEADER" || el.tagName === "NAV" || el.closest("nav") || el.closest("header")) return;
      if (el.offsetHeight < 30 || el.offsetWidth < 80) return;
      if (blocks.some(p => p.contains(el) && p.offsetHeight - el.offsetHeight < 50)) return;

      if (!el.dataset.ashMasterId) {
        el.dataset.ashMasterId = el.id || ("ash-blk-" + idx);
      }
      blocks.push(el);
    });
    return blocks;
  }

  // Her aracın kendi içinde açılıp kapanmasını (Akordeon) sağla
  function wrapAccordion(el) {
    const id = el.dataset.ashMasterId;
    if (el.querySelector(".ash-acc-bar")) return;

    const heading = el.querySelector("h1, h2, h3, h4");
    const label = heading ? heading.textContent.trim() : "📦 Modül / Araç Kutusu";

    const body = document.createElement("div");
    body.className = "ash-acc-content";
    while (el.firstChild) {
      body.appendChild(el.firstChild);
    }

    const bar = document.createElement("div");
    bar.className = "ash-acc-bar";
    bar.style.cssText = "display:flex;align-items:center;justify-content:space-between;background:linear-gradient(90deg,#0f172a,#1e293b);color:#f8fafc;padding:9px 14px;border-radius:8px;cursor:pointer;user-select:none;border:1px solid #334155;margin-bottom:8px;font-weight:700;font-size:14px;";

    const itemCfg = state.items[id] || {};
    const isClosed = !!itemCfg.collapsed;

    bar.innerHTML = `
      <span style="display:flex;align-items:center;gap:8px;">${label}</span>
      <span class="ash-acc-badge" style="background:#0284c7;color:#fff;padding:2px 10px;border-radius:6px;font-size:12px;">${isClosed ? "▼ Aç" : "▲ Kapat"}</span>
    `;

    if (isClosed) {
      body.style.display = "none";
      bar.style.marginBottom = "0";
    }

    bar.onclick = function (e) {
      if (e.target.closest(".ash-drag-bar")) return;
      const nowClosed = body.style.display !== "none";
      body.style.display = nowClosed ? "none" : "block";
      bar.style.marginBottom = nowClosed ? "0" : "8px";
      bar.querySelector(".ash-acc-badge").textContent = nowClosed ? "▼ Aç" : "▲ Kapat";
      state.items[id] = Object.assign(state.items[id] || {}, { collapsed: nowClosed });
      saveState();
    };

    el.appendChild(bar);
    el.appendChild(body);
  }

  // Kayıtlı tüm konum, genişlik ve açık/kapalı durumlarını uygula
  function applyAll() {
    const blocks = getAllBlocks();
    let hasAbsolute = false;

    blocks.forEach(el => {
      wrapAccordion(el);
      const id = el.dataset.ashMasterId;
      const cfg = state.items[id];
      if (!cfg) return;

      if (cfg.width) {
        el.style.width = cfg.width;
        el.style.boxSizing = "border-box";
      }

      if (cfg.customPos) {
        hasAbsolute = true;
        el.style.position = "absolute";
        el.style.left = cfg.left + "px";
        el.style.top = cfg.top + "px";
        el.style.margin = "0";
        el.style.zIndex = cfg.zIndex || "15";
      } else {
        el.style.position = "";
        el.style.left = "";
        el.style.top = "";
        if (cfg.width === "49.5%") {
          el.style.display = el.style.display === "none" ? "none" : "inline-block";
          el.style.verticalAlign = "top";
        }
      }
    });

    if (hasAbsolute) {
      document.body.style.minHeight = "2400px";
    }
  }

  // Düzenleme Modunu Aç/Kapat (Hem Sağ/Sol Hizalama Hem Tam Serbest Sürükleme)
  function toggleEditMode(active) {
    editMode = active;
    const blocks = getAllBlocks();

    blocks.forEach(el => {
      wrapAccordion(el);
      const id = el.dataset.ashMasterId;
      const oldBar = el.querySelector(".ash-drag-bar");
      const oldResize = el.querySelector(".ash-resize-dot");

      if (!active) {
        if (oldBar) oldBar.remove();
        if (oldResize) oldResize.remove();
        el.style.outline = "";
        return;
      }

      el.style.outline = "2px dashed #f59e0b";
      el.style.outlineOffset = "-2px";
      if (getComputedStyle(el).position === "static") {
        el.style.position = "relative";
      }

      if (!oldBar) {
        const bar = document.createElement("div");
        bar.className = "ash-drag-bar";
        bar.style.cssText = "background:linear-gradient(90deg,#d97706,#92400e);color:#fff;padding:6px 10px;border-radius:6px;font-size:12px;display:flex;align-items:center;gap:6px;cursor:grab;user-select:none;margin-bottom:6px;flex-wrap:wrap;z-index:9999;";
        bar.innerHTML = `
          <span style="font-weight:700;margin-right:auto;">✥ Tut & İstediğin Yere Sürükle</span>
          <button type="button" data-cmd="half" title="Yan Yana (Yarım Ekran)" style="background:#0f172a;color:#38bdf8;border:none;padding:3px 7px;border-radius:4px;cursor:pointer;">◫ Yan Yana</button>
          <button type="button" data-cmd="full" title="Tam Genişlik" style="background:#0f172a;color:#4ade80;border:none;padding:3px 7px;border-radius:4px;cursor:pointer;">▭ Tam</button>
          <button type="button" data-cmd="front" title="Üste Çıkar" style="background:#0f172a;color:#fbbf24;border:none;padding:3px 7px;border-radius:4px;cursor:pointer;">Öne Al</button>
          <button type="button" data-cmd="reset" title="Normal Yerine Oturt" style="background:#7f1d1d;color:#fff;border:none;padding:3px 7px;border-radius:4px;cursor:pointer;">Sabitle</button>
        `;

        bar.querySelector("[data-cmd='half']").onclick = (e) => {
          e.stopPropagation();
          state.items[id] = Object.assign(state.items[id] || {}, { customPos: false, width: "49.5%" });
          el.style.position = "";
          el.style.left = "";
          el.style.top = "";
          el.style.width = "49.5%";
          el.style.display = "inline-block";
          el.style.verticalAlign = "top";
          saveState();
        };

        bar.querySelector("[data-cmd='full']").onclick = (e) => {
          e.stopPropagation();
          state.items[id] = Object.assign(state.items[id] || {}, { customPos: false, width: "100%" });
          el.style.position = "";
          el.style.left = "";
          el.style.top = "";
          el.style.width = "100%";
          el.style.display = "block";
          saveState();
        };

        bar.querySelector("[data-cmd='front']").onclick = (e) => {
          e.stopPropagation();
          const nextZ = (parseInt(el.style.zIndex || "15", 10) + 5).toString();
          el.style.zIndex = nextZ;
          state.items[id] = Object.assign(state.items[id] || {}, { zIndex: nextZ });
          saveState();
        };

        bar.querySelector("[data-cmd='reset']").onclick = (e) => {
          e.stopPropagation();
          const keptCollapsed = state.items[id] ? state.items[id].collapsed : false;
          state.items[id] = { collapsed: keptCollapsed };
          el.style.position = "";
          el.style.left = "";
          el.style.top = "";
          el.style.width = "";
          el.style.display = "";
          saveState();
        };

        // Piksel bazlı sınırsız fare sürükleme
        bar.onmousedown = function (e) {
          if (e.target.tagName === "BUTTON") return;
          e.preventDefault();
          bar.style.cursor = "grabbing";

          const rect = el.getBoundingClientRect();
          const startLeft = rect.left + (window.scrollX || window.pageXOffset);
          const startTop = rect.top + (window.scrollY || window.pageYOffset);
          const startX = e.clientX;
          const startY = e.clientY;
          const curW = rect.width + "px";

          if (el.parentElement !== document.body) {
            document.body.appendChild(el);
          }
          el.style.position = "absolute";
          el.style.width = curW;
          el.style.left = startLeft + "px";
          el.style.top = startTop + "px";
          el.style.margin = "0";
          el.style.zIndex = "60";

          function onMove(ev) {
            el.style.left = Math.max(0, startLeft + (ev.clientX - startX)) + "px";
            el.style.top = Math.max(0, startTop + (ev.clientY - startY)) + "px";
          }

          function onUp() {
            bar.style.cursor = "grab";
            document.removeEventListener("mousemove", onMove);
            document.removeEventListener("mouseup", onUp);
            state.items[id] = Object.assign(state.items[id] || {}, {
              customPos: true,
              left: parseInt(el.style.left, 10),
              top: parseInt(el.style.top, 10),
              width: el.style.width,
              zIndex: el.style.zIndex
            });
            saveState();
          }

          document.addEventListener("mousemove", onMove);
          document.addEventListener("mouseup", onUp);
        };

        el.insertBefore(bar, el.firstChild);
      }

      if (!oldResize) {
        const dot = document.createElement("div");
        dot.className = "ash-resize-dot";
        dot.title = "Köşeden çekip boyutlandır";
        dot.style.cssText = "position:absolute;right:2px;bottom:2px;width:16px;height:16px;background:#f59e0b;border-radius:3px;cursor:nwse-resize;z-index:9999;";
        dot.onmousedown = function (e) {
          e.preventDefault();
          e.stopPropagation();
          const sx = e.clientX;
          const sw = el.offsetWidth;
          function onRMove(ev) {
            el.style.width = Math.max(220, sw + (ev.clientX - sx)) + "px";
          }
          function onRUp() {
            document.removeEventListener("mousemove", onRMove);
            document.removeEventListener("mouseup", onRUp);
            state.items[id] = Object.assign(state.items[id] || {}, { width: el.style.width });
            saveState();
          }
          document.addEventListener("mousemove", onRMove);
          document.addEventListener("mouseup", onRUp);
        };
        el.appendChild(dot);
      }
    });
  }

  function setAllCollapsed(collapsed) {
    const blocks = getAllBlocks();
    blocks.forEach(el => {
      wrapAccordion(el);
      const id = el.dataset.ashMasterId;
      const body = el.querySelector(".ash-acc-content");
      const bar = el.querySelector(".ash-acc-bar");
      if (!body || !bar) return;
      body.style.display = collapsed ? "none" : "block";
      bar.style.marginBottom = collapsed ? "0" : "8px";
      bar.querySelector(".ash-acc-badge").textContent = collapsed ? "▼ Aç" : "▲ Kapat";
      state.items[id] = Object.assign(state.items[id] || {}, { collapsed: collapsed });
    });
    saveState();
  }

  function renderStudio(container) {
    if (!container || container.dataset.masterStudio === "1") return;
    container.dataset.masterStudio = "1";
    container.id = "ash-studio-panel";

    container.innerHTML = `
      <div style="background:linear-gradient(145deg,#0f172a,#1e293b);color:#f8fafc;padding:22px;border-radius:14px;border:1px solid #38bdf8;max-width:960px;margin:16px auto;font-family:system-ui,sans-serif;">
        <h2 style="margin-top:0;color:#38bdf8;">🎨 [ASH] Tam Yetkili Yerleşim, Boyut & Açılır Düzen Stüdyosu</h2>
        <p style="color:#cbd5e1;font-size:14px;line-height:1.5;">
          Sitedeki tüm hesaplayıcı ve bölümlere <b>kendi içinde açılır-kapanır başlık</b>, <b>yan yana (sağ/sol) hizalama</b> ve <b>sınırsız serbest taşıma/boyutlandırma</b> eklendi. Yaptığınız düzeni dışa aktararak yedekleyebilirsiniz.
        </p>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px;">
          <button id="ash-m-edit" style="background:#d97706;color:#fff;border:none;padding:10px 16px;border-radius:8px;font-weight:700;cursor:pointer;">✥ Düzenleme & Taşıma Modunu Aç</button>
          <button id="ash-m-lock" style="background:#16a34a;color:#fff;border:none;padding:10px 16px;border-radius:8px;font-weight:700;cursor:pointer;">🔒 Düzeni Kilitle ve Kaydet</button>
          <button id="ash-m-collapse" style="background:#0284c7;color:#fff;border:none;padding:10px 16px;border-radius:8px;font-weight:700;cursor:pointer;">📁 Tümünü Kapat (Daralt)</button>
          <button id="ash-m-expand" style="background:#0d9488;color:#fff;border:none;padding:10px 16px;border-radius:8px;font-weight:700;cursor:pointer;">📂 Tümünü Aç</button>
          <button id="ash-m-export" style="background:#6366f1;color:#fff;border:none;padding:10px 16px;border-radius:8px;font-weight:700;cursor:pointer;">📤 Düzen Ayarını Kopyala</button>
          <button id="ash-m-import" style="background:#475569;color:#fff;border:none;padding:10px 16px;border-radius:8px;font-weight:700;cursor:pointer;">📥 Düzen Ayarı Yükle</button>
          <button id="ash-m-reset" style="background:#dc2626;color:#fff;border:none;padding:10px 16px;border-radius:8px;font-weight:700;cursor:pointer;">🔄 Sıfırla</button>
        </div>
      </div>
    `;

    container.querySelector("#ash-m-edit").onclick = () => toggleEditMode(true);
    container.querySelector("#ash-m-lock").onclick = () => { saveState(); toggleEditMode(false); };
    container.querySelector("#ash-m-collapse").onclick = () => setAllCollapsed(true);
    container.querySelector("#ash-m-expand").onclick = () => setAllCollapsed(false);
    container.querySelector("#ash-m-export").onclick = () => {
      const code = JSON.stringify(state);
      navigator.clipboard?.writeText(code);
      prompt("Bu düzen kodunu kopyalayıp saklayabilir veya diğer yöneticilere verebilirsiniz:", code);
    };
    container.querySelector("#ash-m-import").onclick = () => {
      const raw = prompt("Kopyaladığınız düzen kodunu buraya yapıştırın:");
      if (!raw) return;
      try {
        state = JSON.parse(raw);
        saveState();
        location.reload();
      } catch (e) {
        alert("Geçersiz düzen kodu.");
      }
    };
    container.querySelector("#ash-m-reset").onclick = () => {
      localStorage.removeItem(STORAGE_KEY);
      location.reload();
    };
  }

  window.ASH_TOOLS = window.ASH_TOOLS || {};
  window.ASH_TOOLS[TOOL_ID] = { id: TOOL_ID, title: TAB_LABEL, render: renderStudio };
  if (typeof window.registerAshTool === "function") {
    window.registerAshTool(TOOL_ID, TAB_LABEL, renderStudio);
  }

  window.addEventListener("load", () => {
    setTimeout(applyAll, 500);
  });
})();
