(function () {
  const TOOL_ID = "bina-hesaplayici";
  const TAB_LABEL = "🏗️ Bina Hesaplayıcı";

  // Fırın Seviye 1 - 30 ve FC1 - FC10 Tam Veri Tablosu
  // Format: [Et, Odun, Kömür, Demir, FC, RFC, Süre(Saniye), ÖnKoşul]
  const FURNACE_DATA = {
    "1": [0, 80, 0, 0, 0, 0, 2, "Yok"],
    "2": [0, 220, 0, 0, 0, 0, 6, "Oduncu Kampı 1"],
    "3": [0, 520, 0, 0, 0, 0, 20, "Kömür Madeni 1"],
    "4": [0, 1200, 240, 0, 0, 0, 60, "Demir Madeni 1, Revir 1"],
    "5": [0, 3100, 620, 150, 0, 0, 180, "Araştırma Merkezi 1"],
    "6": [0, 10000, 2000, 500, 0, 0, 600, "Piyade Kampı 5, Avcı Kulübesi 5"],
    "7": [0, 32000, 6400, 1600, 0, 0, 1800, "Nişancı Kampı 6, Barikat 6"],
    "8": [0, 95000, 19000, 4700, 0, 0, 4500, "Mızrakçı Kampı 7, Depo 7"],
    "9": [0, 210000, 42000, 10000, 0, 0, 10800, "Elçilik 8, Revir 8"],
    "10": [0, 460000, 92000, 23000, 0, 0, 21600, "Nişancı Kampı 9, Araştırma Merkezi 9"],
    "11": [1300000, 1300000, 260000, 65000, 0, 0, 27000, "Elçilik 10, Mızrakçı Kampı 10"],
    "12": [1600000, 1600000, 330000, 84000, 0, 0, 32400, "Elçilik 11, Komuta Merkezi 1"],
    "13": [2300000, 2300000, 470000, 110000, 0, 0, 39600, "Elçilik 12, Piyade Kampı 12"],
    "14": [3100000, 3100000, 630000, 150000, 0, 0, 50400, "Elçilik 13, Nişancı Kampı 13"],
    "15": [4600000, 4600000, 930000, 230000, 0, 0, 64800, "Elçilik 14, Mızrakçı Kampı 14"],
    "16": [5900000, 5900000, 1100000, 290000, 0, 0, 108000, "Elçilik 15, Araştırma Merkezi 15"],
    "17": [9300000, 9300000, 1800000, 460000, 0, 0, 129600, "Elçilik 16, Piyade Kampı 16"],
    "18": [12000000, 12000000, 2500000, 620000, 0, 0, 154800, "Elçilik 17, Nişancı Kampı 17"],
    "19": [15000000, 15000000, 3100000, 780000, 0, 0, 234000, "Elçilik 18, Mızrakçı Kampı 18"],
    "20": [21000000, 21000000, 4300000, 1000000, 0, 0, 295200, "Elçilik 19, Araştırma Merkezi 19"],
    "21": [27000000, 27000000, 5400000, 1300000, 0, 0, 381600, "Elçilik 20, Piyade Kampı 20"],
    "22": [36000000, 36000000, 7200000, 1800000, 0, 0, 576000, "Elçilik 21, Nişancı Kampı 21"],
    "23": [44000000, 44000000, 8900000, 2200000, 0, 0, 806400, "Elçilik 22, Mızrakçı Kampı 22"],
    "24": [60000000, 60000000, 12000000, 3000000, 0, 0, 1130400, "Elçilik 23, Araştırma Merkezi 23"],
    "25": [81000000, 81000000, 16000000, 4000000, 0, 0, 1584000, "Elçilik 24, Piyade Kampı 24"],
    "26": [100000000, 100000000, 21000000, 5200000, 0, 0, 1821600, "Elçilik 25, Nişancı Kampı 25"],
    "27": [140000000, 140000000, 24000000, 7400000, 0, 0, 2185200, "Elçilik 26, Mızrakçı Kampı 26"],
    "28": [190000000, 190000000, 39000000, 9900000, 0, 0, 2512800, "Elçilik 27, Araştırma Merkezi 27"],
    "29": [240000000, 240000000, 49000000, 12000000, 0, 0, 2890800, "Elçilik 28, Piyade Kampı 28"],
    "30": [300000000, 300000000, 60000000, 15000000, 0, 0, 3470400, "Elçilik 29, Nişancı Kampı 29"],
    "FC1": [330000000, 330000000, 66000000, 16500000, 660, 0, 3888000, "Elçilik 30, Mızrakçı Kampı 30"],
    "FC2": [360000000, 360000000, 72000000, 18000000, 790, 0, 4320000, "Elçilik FC1, Piyade Kampı FC1"],
    "FC3": [400000000, 400000000, 80000000, 20000000, 1190, 0, 4752000, "Elçilik FC2, Nişancı Kampı FC2"],
    "FC4": [440000000, 440000000, 88000000, 22000000, 1400, 0, 5184000, "Elçilik FC3, Mızrakçı Kampı FC3"],
    "FC5": [480000000, 480000000, 96000000, 24000000, 1675, 0, 5616000, "Elçilik FC4, Piyade Kampı FC4"],
    "FC6": [520000000, 520000000, 104000000, 26000000, 900, 60, 6048000, "Elçilik FC5, Nişancı Kampı FC5"],
    "FC7": [560000000, 560000000, 112000000, 28000000, 1080, 90, 6480000, "Elçilik FC6, Mızrakçı Kampı FC6"],
    "FC8": [600000000, 600000000, 120000000, 30000000, 1080, 120, 6912000, "Elçilik FC7, Piyade Kampı FC7"],
    "FC9": [650000000, 650000000, 130000000, 32500000, 1260, 180, 7344000, "Elçilik FC8, Nişancı Kampı FC8"],
    "FC10": [700000000, 700000000, 140000000, 35000000, 1575, 420, 7776000, "Elçilik FC9, Mızrakçı Kampı FC9"]
  };

  const BUILDINGS = {
    "furnace": { name: "🔥 Fırın (Furnace)", max: 40, res: 1.0, fc: 1.0, time: 1.0 },
    "embassy": { name: "🏛️ Elçilik (Embassy)", max: 40, res: 0.20, fc: 0.25, time: 0.66 },
    "command": { name: "🎖️ Komuta Merkezi", max: 40, res: 0.18, fc: 0.20, time: 0.50 },
    "infantry": { name: "🛡️ Piyade Kampı", max: 40, res: 0.35, fc: 0.447, time: 0.15 },
    "marksman": { name: "🏹 Nişancı Kampı", max: 40, res: 0.35, fc: 0.447, time: 0.15 },
    "lancer": { name: "🐎 Mızrakçı Kampı", max: 40, res: 0.35, fc: 0.447, time: 0.15 },
    "infirmary": { name: "🏥 Revir (Infirmary)", max: 40, res: 0.25, fc: 0.25, time: 0.30 },
    "war_academy": { name: "⚔️ Savaş Akademisi (FC1-FC10)", max: 40, res: 0.60, fc: 0.72, time: 0.85 },
    "research": { name: "🔬 Araştırma Merkezi (1-30)", max: 30, res: 0.38, fc: 0, time: 0.15 },
    "storehouse": { name: "📦 Depo (1-30)", max: 30, res: 0.15, fc: 0, time: 0.12 },
    "barricade": { name: "🧱 Barikat (1-10)", max: 10, res: 0.10, fc: 0, time: 0.08 },
    "resource": { name: "🌾 Kaynak Üretim Binası (1-30)", max: 30, res: 0.09, fc: 0, time: 0.06 }
  };

  const LEVELS = Object.keys(FURNACE_DATA);

  function fmtNum(n) {
    if (n >= 1e9) return (n / 1e9).toFixed(2) + "B";
    if (n >= 1e6) return (n / 1e6).toFixed(2) + "M";
    if (n >= 1e3) return (n / 1e3).toFixed(1) + "K";
    return Math.round(n).toLocaleString("tr-TR");
  }

  function fmtTime(sec) {
    if (sec <= 0) return "0 dk";
    const d = Math.floor(sec / 86400);
    const h = Math.floor((sec % 86400) / 3600);
    const m = Math.floor((sec % 3600) / 60);
    return `${d > 0 ? d + "g " : ""}${h > 0 ? h + "s " : ""}${m}dk`;
  }

  function renderUI(container) {
    if (!container || container.dataset.ashCalcReady === "1") return;
    container.dataset.ashCalcReady = "1";

    const lvlOptions = LEVELS.map((l, idx) =>
      `<option value="${idx}">${l.startsWith("FC") ? "Ateş Kristali " + l : "Seviye " + l}</option>`
    ).join("");

    container.innerHTML = `
      <div style="background:linear-gradient(145deg,#0f172a,#1e293b);color:#f8fafc;padding:22px;border-radius:14px;border:1px solid #334155;box-shadow:0 10px 25px rgba(0,0,0,0.4);max-width:980px;margin:16px auto;font-family:system-ui,-apple-system,sans-serif;">
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #334155;padding-bottom:12px;margin-bottom:18px;flex-wrap:wrap;gap:8px;">
          <h2 style="margin:0;color:#38bdf8;font-size:20px;">🏗️ [ASH] Whiteout Survival — Bina & FC Hesaplayıcı (A-Z)</h2>
          <span style="background:#0284c7;color:#fff;font-size:11px;padding:4px 10px;border-radius:999px;font-weight:600;">Seviye 1-30 & FC1-FC10 Tam Veri</span>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:14px;margin-bottom:16px;">
          <div>
            <label style="display:block;font-size:12px;color:#94a3b8;margin-bottom:5px;font-weight:600;">Bina Türü</label>
            <select id="ash-bc-building" style="width:100%;padding:10px;border-radius:8px;background:#0f172a;color:#f8fafc;border:1px solid #475569;font-size:14px;">
              ${Object.entries(BUILDINGS).map(([k, v]) => `<option value="${k}">${v.name}</option>`).join("")}
            </select>
          </div>
          <div>
            <label style="display:block;font-size:12px;color:#94a3b8;margin-bottom:5px;font-weight:600;">Mevcut Seviye</label>
            <select id="ash-bc-from" style="width:100%;padding:10px;border-radius:8px;background:#0f172a;color:#f8fafc;border:1px solid #475569;font-size:14px;">
              ${lvlOptions}
            </select>
          </div>
          <div>
            <label style="display:block;font-size:12px;color:#94a3b8;margin-bottom:5px;font-weight:600;">Hedef Seviye</label>
            <select id="ash-bc-to" style="width:100%;padding:10px;border-radius:8px;background:#0f172a;color:#f8fafc;border:1px solid #475569;font-size:14px;">
              ${lvlOptions}
            </select>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(165px,1fr));gap:12px;background:#0f172a;padding:14px;border-radius:10px;border:1px solid #1e293b;margin-bottom:18px;">
          <div>
            <label style="display:block;font-size:11px;color:#94a3b8;margin-bottom:4px;">İnşaat Hızı Bonusu (%)</label>
            <input id="ash-bc-speed" type="number" value="0" min="0" max="1000" style="width:100%;box-sizing:border-box;padding:7px;border-radius:6px;background:#1e293b;color:#fff;border:1px solid #334155;">
          </div>
          <div>
            <label style="display:block;font-size:11px;color:#94a3b8;margin-bottom:4px;">Zinman Kaynak İndirimi</label>
            <select id="ash-bc-zinman" style="width:100%;padding:7px;border-radius:6px;background:#1e293b;color:#fff;border:1px solid #334155;">
              <option value="0">Yok (%0)</option><option value="0.03">Lv.1 (%3)</option><option value="0.06">Lv.2 (%6)</option>
              <option value="0.09">Lv.3 (%9)</option><option value="0.12">Lv.4 (%12)</option><option value="0.15">Lv.5 (%15)</option>
            </select>
          </div>
          <div>
            <label style="display:block;font-size:11px;color:#94a3b8;margin-bottom:4px;">Sırtlan Pet (Hyena)</label>
            <select id="ash-bc-pet" style="width:100%;padding:7px;border-radius:6px;background:#1e293b;color:#fff;border:1px solid #334155;">
              <option value="0">Yok (%0)</option><option value="5">Lv.1 (+%5)</option><option value="7">Lv.2 (+%7)</option>
              <option value="9">Lv.3 (+%9)</option><option value="12">Lv.4 (+%12)</option><option value="15">Lv.5 (+%15)</option>
            </select>
          </div>
          <div>
            <label style="display:block;font-size:11px;color:#94a3b8;margin-bottom:4px;">Başkanlık / Eyalet Buffı</label>
            <select id="ash-bc-vp" style="width:100%;padding:7px;border-radius:6px;background:#1e293b;color:#fff;border:1px solid #334155;">
              <option value="0">Yok</option>
              <option value="10">Başkan Yrd. (+%10)</option>
              <option value="15">Yüce Başkan Yrd. (+%15)</option>
            </select>
          </div>
          <div style="display:flex;align-items:center;padding-top:16px;">
            <label style="font-size:13px;cursor:pointer;display:flex;align-items:center;gap:6px;">
              <input id="ash-bc-double" type="checkbox"> Çifte Zaman (-%20 Süre)
            </label>
          </div>
        </div>

        <div id="ash-bc-output"></div>
      </div>
    `;

    container.querySelector("#ash-bc-to").value = "29";

    function update() {
      const bKey = container.querySelector("#ash-bc-building").value;
      const bInfo = BUILDINGS[bKey];
      const fromIdx = parseInt(container.querySelector("#ash-bc-from").value, 10);
      const toIdx = parseInt(container.querySelector("#ash-bc-to").value, 10);
      const out = container.querySelector("#ash-bc-output");

      if (toIdx <= fromIdx) {
        out.innerHTML = `<div style="padding:14px;background:#450a0a;border:1px solid #991b1b;color:#fca5a5;border-radius:8px;">⚠️ Hedef seviye, mevcut seviyeden yüksek olmalıdır.</div>`;
        return;
      }
      if (toIdx >= bInfo.max) {
        out.innerHTML = `<div style="padding:14px;background:#451a03;border:1px solid #92400e;color:#fcd34d;border-radius:8px;">ℹ️ Seçilen bina en fazla <b>Seviye ${bInfo.max}</b> olabilir.</div>`;
        return;
      }

      const zinman = parseFloat(container.querySelector("#ash-bc-zinman").value) || 0;
      const speed = parseFloat(container.querySelector("#ash-bc-speed").value) || 0;
      const pet = parseFloat(container.querySelector("#ash-bc-pet").value) || 0;
      const vp = parseFloat(container.querySelector("#ash-bc-vp").value) || 0;
      const dbl = container.querySelector("#ash-bc-double").checked ? 0.8 : 1.0;

      const mult = 1 + (speed + pet + vp) / 100;
      let meat = 0, wood = 0, coal = 0, iron = 0, fc = 0, rfc = 0, rawSec = 0;
      let reqList = [];

      for (let i = fromIdx + 1; i <= toIdx; i++) {
        const k = LEVELS[i];
        const d = FURNACE_DATA[k];
        meat += d[0] * bInfo.res * (1 - zinman);
        wood += d[1] * bInfo.res * (1 - zinman);
        coal += d[2] * bInfo.res * (1 - zinman);
        iron += d[3] * bInfo.res * (1 - zinman);
        fc += Math.round(d[4] * bInfo.fc);
        rfc += Math.round(d[5] * bInfo.fc);
        rawSec += d[6] * bInfo.time;
        if (bKey === "furnace") reqList.push(`<span style="color:#38bdf8;font-weight:600;">${k}:</span> ${d[7]}`);
      }

      const netSec = (rawSec / mult) * dbl;
      const svs = (fc * 2000) + (rfc * 30000) + Math.floor(netSec / 60) * 30;

      out.innerHTML = `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:10px;margin-bottom:14px;text-align:center;">
          <div style="background:#0f172a;padding:12px;border-radius:8px;border:1px solid #334155;"><div style="font-size:11px;color:#94a3b8;">🥩 ET</div><div style="font-size:17px;font-weight:700;margin-top:4px;">${fmtNum(meat)}</div></div>
          <div style="background:#0f172a;padding:12px;border-radius:8px;border:1px solid #334155;"><div style="font-size:11px;color:#94a3b8;">🪵 ODUN</div><div style="font-size:17px;font-weight:700;margin-top:4px;">${fmtNum(wood)}</div></div>
          <div style="background:#0f172a;padding:12px;border-radius:8px;border:1px solid #334155;"><div style="font-size:11px;color:#94a3b8;">🪨 KÖMÜR</div><div style="font-size:17px;font-weight:700;margin-top:4px;">${fmtNum(coal)}</div></div>
          <div style="background:#0f172a;padding:12px;border-radius:8px;border:1px solid #334155;"><div style="font-size:11px;color:#94a3b8;">⛓️ DEMİR</div><div style="font-size:17px;font-weight:700;margin-top:4px;">${fmtNum(iron)}</div></div>
          <div style="background:#2e1065;padding:12px;border-radius:8px;border:1px solid #7e22ce;"><div style="font-size:11px;color:#e9d5ff;">🔥 ATEŞ KRİSTALİ</div><div style="font-size:17px;font-weight:700;color:#fff;margin-top:4px;">${fc.toLocaleString("tr-TR")}</div></div>
          <div style="background:#4c0519;padding:12px;border-radius:8px;border:1px solid #be123c;"><div style="font-size:11px;color:#fecdd3;">💎 ARITILMIŞ FC</div><div style="font-size:17px;font-weight:700;color:#fff;margin-top:4px;">${rfc.toLocaleString("tr-TR")}</div></div>
        </div>
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px;background:#0f172a;padding:14px;border-radius:8px;border:1px solid #334155;font-size:14px;">
          <div>⏱️ <b>Net İnşaat Süresi:</b> <span style="color:#4ade80;font-weight:700;">${fmtTime(netSec)}</span> <span style="color:#64748b;font-size:12px;">(Ham: ${fmtTime(rawSec)})</span></div>
          <div>🏆 <b>SvS / KOI Puanı:</b> <span style="color:#facc15;font-weight:700;">${svs.toLocaleString("tr-TR")}</span></div>
        </div>
        ${reqList.length ? `<div style="margin-top:12px;padding:12px;background:#0f172a;border-radius:8px;border:1px solid #1e293b;font-size:12px;color:#cbd5e1;max-height:140px;overflow-y:auto;"><b>📋 Fırın Ön Koşul Zinciri:</b><br>${reqList.join(" &nbsp;|&nbsp; ")}</div>` : ""}
      `;
    }

    container.querySelectorAll("select, input").forEach(el => {
      el.addEventListener("change", update);
      el.addEventListener("input", update);
    });
    update();
  }

  // 1) Yeni Araç Yönetim Sistemine Kayıt (Ana sistem varsa bu kullanılır, ekstra sekme açılmaz)
  window.ASH_TOOLS = window.ASH_TOOLS || {};
  window.ASH_TOOLS[TOOL_ID] = { id: TOOL_ID, title: TAB_LABEL, render: renderUI };
  if (typeof window.registerAshTool === "function") {
    window.registerAshTool(TOOL_ID, TAB_LABEL, renderUI);
  }

  // 2) Sadece bağımsız modda (Araç Yönetimi kapsayıcısı yoksa) güvenli sekme oluşturma
  function autoMountToPortal() {
    const directBox = document.getElementById("tool-" + TOOL_ID) || document.getElementById("bina-hesaplayici-root");
    if (directBox) {
      renderUI(directBox);
      return;
    }

    // Ana sistemin kendi sekmeleri yönettiği durumlarda mevcut içerik kutularını ASLA gizleme
    if (typeof window.registerAshTool === "function" || document.querySelector("[data-tool-id]")) {
      return;
    }

    const allBtns = Array.from(document.querySelectorAll("button, a, div[role='tab']"));
    const refTab = allBtns.find(el => el.textContent && el.textContent.includes("Hediye Kodları"));
    if (!refTab || !refTab.parentElement || document.getElementById("ash-tab-" + TOOL_ID)) return;

    const navBar = refTab.parentElement;
    const newTab = refTab.cloneNode(true);
    newTab.id = "ash-tab-" + TOOL_ID;
    newTab.textContent = TAB_LABEL;
    newTab.classList.remove("active");

    const panel = document.createElement("div");
    panel.id = "ash-panel-" + TOOL_ID;
    panel.style.display = "none";

    // Mevcut sekme panellerini bul (sadece gerçek sekme içeriklerini yönet, modalları veya tüm sayfayı gizleme)
    const contentPanels = Array.from(document.querySelectorAll(".tab-content, .tab-pane, [data-tab-panel]"));
    const targetParent = contentPanels.length > 0 ? contentPanels[0].parentElement : (navBar.parentElement || document.body);
    targetParent.appendChild(panel);
    renderUI(panel);

    const hiddenByUs = new Set();

    newTab.addEventListener("click", function (e) {
      e.preventDefault();
      Array.from(navBar.children).forEach(b => b.classList.remove("active"));
      newTab.classList.add("active");

      const siblings = contentPanels.length > 0 ? contentPanels : Array.from(targetParent.children);
      siblings.forEach(sec => {
        if (sec !== panel && sec !== navBar && sec.tagName !== "HEADER" && sec.tagName !== "NAV" && sec.style.display !== "none") {
          sec.dataset.ashPrevDisplay = sec.style.display || "";
          sec.style.display = "none";
          hiddenByUs.add(sec);
        }
      });
      panel.style.display = "block";
    });

    Array.from(navBar.children).forEach(btn => {
      if (btn !== newTab) {
        btn.addEventListener("click", () => {
          newTab.classList.remove("active");
          panel.style.display = "none";
          // Gizlenen tüm eski bölümleri orijinal görünümüne geri döndür
          hiddenByUs.forEach(sec => {
            sec.style.display = sec.dataset.ashPrevDisplay || "";
            delete sec.dataset.ashPrevDisplay;
          });
          hiddenByUs.clear();
        });
      }
    });

    navBar.appendChild(newTab);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", autoMountToPortal);
  } else {
    autoMountToPortal();
  }
})();
