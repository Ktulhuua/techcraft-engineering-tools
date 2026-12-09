/* Commercial Demo-vs-Pro License Gate for TechCraft Engineering Calculators */
(function () {
  const scriptEl = document.currentScript;
  const toolSlug = (scriptEl && scriptEl.getAttribute("data-tool")) || "tool";
  const priceUsd = (scriptEl && scriptEl.getAttribute("data-price")) || "$19";
  const BUY_PASS = "https://oleksandrva.gumroad.com/l/report-pass";
  const BUY_RENT = "https://oleksandrva.gumroad.com/l/pro-embed";
  const BUY_CODE = "https://oleksandrva.gumroad.com/l/single-calc-code";
  const BUY_SUITE = "https://oleksandrva.gumroad.com/l/engineering-suite";
  const BUY_UA = "https://send.monobank.ua/jar/3c7BCcbRrv";
  const KEY_STORE = "tc_commercial_license_key";

  const isEn = () =>
    (document.documentElement.lang || "").toLowerCase().startsWith("en") ||
    (document.getElementById("langEn") && document.getElementById("langEn").classList.contains("active"));

  function isValidKeyFormat(k) {
    const clean = (k || "").trim().toUpperCase();
    return (
      /^TC-(PRO|B2B)-[A-F0-9]{12}-[A-F0-9]{10}$/.test(clean) ||
      /^[A-F0-9]{8}-[A-F0-9]{8}-[A-F0-9]{8}-[A-F0-9]{8}$/.test(clean)
    );
  }

  let activeKey = "";
  try {
    const saved = localStorage.getItem(KEY_STORE) || "";
    if (isValidKeyFormat(saved)) activeKey = saved.trim().toUpperCase();
  } catch (_) {}

  const style = document.createElement("style");
  style.textContent = `
    .tc-demo-bar{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding:10px 14px;margin-bottom:16px;border-radius:6px;background:rgba(230,126,34,0.13);border:1px solid #e67e22;font-size:12.5px;color:#ffe6cc}
    .tc-demo-bar.pro{background:rgba(26,188,156,0.12);border-color:#1abc9c;color:#c9fff2}
    .tc-demo-btn{background:#e67e22;color:#111;border:none;border-radius:4px;padding:6px 12px;font-weight:700;font-size:12px;cursor:pointer;white-space:nowrap}
    .tc-locked-wrap{position:relative}
    .tc-locked-blur{filter:blur(5px);pointer-events:none;user-select:none;opacity:0.55}
    .tc-lock-overlay{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;background:rgba(10,16,22,0.72);border-radius:5px;padding:14px;text-align:center;z-index:5}
    .tc-lock-overlay strong{color:#fff;font-size:13.5px}
    .tc-lock-overlay span{color:#b4c6d8;font-size:12px;max-width:340px}
    .tc-modal-bg{position:fixed;inset:0;background:rgba(4,9,15,0.82);display:none;align-items:center;justify-content:center;z-index:9999;padding:16px}
    .tc-modal-bg.open{display:flex}
    .tc-modal{width:100%;max-width:460px;background:#151c23;border:1px solid #e67e22;border-radius:8px;padding:22px;color:#eef3f8;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}
    .tc-modal h3{font-size:17px;margin-bottom:6px;color:#fff}
    .tc-modal p{font-size:13px;color:#9eb1c4;margin-bottom:14px;line-height:1.5}
    .tc-modal input{width:100%;background:#0e1318;border:1px solid #2b3847;color:#fff;padding:10px;border-radius:4px;font-family:ui-monospace,Consolas,monospace;font-size:13px;margin-bottom:10px}
    .tc-modal-row{display:flex;gap:8px;flex-wrap:wrap}
    .tc-modal-row a,.tc-modal-row button{flex:1;text-align:center;text-decoration:none;padding:9px 12px;border-radius:4px;font-weight:700;font-size:13px;cursor:pointer;border:none}
    .tc-m-buy{background:#e67e22;color:#111}
    .tc-m-act{background:#1abc9c;color:#081412}
    .tc-m-cls{background:#232f3c;color:#dce6f0}
    .tc-m-err{font-size:12px;color:#ff9b90;margin-top:8px;display:none}
    @media print{.tc-demo-bar,.tc-lock-overlay,.tc-modal-bg{display:none!important}}
  `;
  document.head.appendChild(style);

  const wrap = document.querySelector(".wrap") || document.body;
  const bar = document.createElement("div");
  bar.className = "tc-demo-bar" + (activeKey ? " pro" : "");
  const header = wrap.querySelector("header");
  if (header && header.nextSibling) wrap.insertBefore(bar, header.nextSibling);
  else wrap.prepend(bar);

  const modalBg = document.createElement("div");
  modalBg.className = "tc-modal-bg";
  modalBg.innerHTML = `
    <div class="tc-modal">
      <h3 id="tcMTitle"></h3>
      <p id="tcMDesc"></p>
      <input id="tcKeyInput" type="text" placeholder="Gumroad License Key or TC-PRO-..." autocomplete="off">
      <div class="tc-modal-row" style="margin-bottom:8px;">
        <a class="tc-m-buy" href="${BUY_PASS}" target="_blank" rel="noopener">€2 PDF/CSV</a>
        <a class="tc-m-buy" href="${BUY_RENT}" target="_blank" rel="noopener">€10/mo Rent</a>
        <a class="tc-m-buy" href="${BUY_CODE}" target="_blank" rel="noopener">€20 Site Code</a>
        <a class="tc-m-buy" href="${BUY_SUITE}" target="_blank" rel="noopener">€49 Suite</a>
      </div>
      <div class="tc-modal-row">
        <button id="tcActBtn" type="button" class="tc-m-act"></button>
        <a id="tcUaLink" class="tc-m-cls" href="${BUY_UA}" target="_blank" rel="noopener">Monobank (UA)</a>
        <button id="tcClsBtn" type="button" class="tc-m-cls" style="flex:0 0 42px;">✕</button>
      </div>
      <div id="tcMErr" class="tc-m-err"></div>
    </div>
  `;
  document.body.appendChild(modalBg);

  function openModal() {
    const en = isEn();
    modalBg.querySelector("#tcMTitle").textContent = en
      ? "Unlock Full Export & Commercial License"
      : "Розблокувати повний звіт та ліцензію";
    modalBg.querySelector("#tcMDesc").innerHTML = en
      ? "<strong>€2</strong> — 1× PDF/CSV full report &amp; BOM export<br><strong>€10/mo</strong> — Unlimited Pro + Domain-Locked website embed<br><strong>€20</strong> — Lifetime source code for 1 calculator on your site<br><strong>€49</strong> — Complete Suite (all 4 calculators + BOM + Tech Docs)"
      : "<strong>€2</strong> — 1 разове скачування PDF/CSV + повний BOM<br><strong>€10/міс</strong> — Оренда на місяць (усі 4 інструменти + віджет на сайт)<br><strong>€20</strong> — Код 1 калькулятора на ваш сайт назавжди<br><strong>€49</strong> — Повний пакет назавжди (4 калькулятори + BOM + Техдок)";
    modalBg.querySelector("#tcActBtn").textContent = en ? "Activate Key" : "Активувати ключ";
    modalBg.querySelector("#tcMErr").style.display = "none";
    modalBg.classList.add("open");
  }

  function applyLocks() {
    const en = isEn();
    const isPro = Boolean(activeKey);
    bar.className = "tc-demo-bar" + (isPro ? " pro" : "");
    if (isPro) {
      bar.innerHTML = `<span>${en ? `PRO LICENSE ACTIVE (${activeKey.slice(0, 14)}...) — Full BOM, CSV & PDF unlocked.` : `PRO-ЛІЦЕНЗІЯ АКТИВНА (${activeKey.slice(0, 14)}...) — Повний BOM, CSV та PDF відкриті.`}</span>`;
    } else {
      bar.innerHTML = `<span>${en ? "DEMO MODE — Full BOM & PDF/CSV export: €2 single pass · €10/mo rent · €20 lifetime site code." : "ДЕМО-РЕЖИМ — Повний BOM і PDF/CSV: €2 разово · €10/міс оренда · €20 код на сайт назавжди."}</span><button type="button" class="tc-demo-btn" id="tcOpenPay">${en ? "Buy / Enter License Key" : "Купити / Ввести ключ"}</button>`;
      const b = bar.querySelector("#tcOpenPay");
      if (b) b.onclick = openModal;
    }

    // Lock BOM table / comparison table in Demo mode
    const lockTargets = [document.getElementById("bomBody"), document.getElementById("cmpBody")].filter(Boolean);
    lockTargets.forEach((tbody) => {
      const tbl = tbody.closest("table");
      if (!tbl) return;
      let parent = tbl.parentElement;
      parent.classList.add("tc-locked-wrap");
      let ov = parent.querySelector(".tc-lock-overlay");
      if (isPro) {
        tbl.classList.remove("tc-locked-blur");
        if (ov) ov.remove();
      } else {
        tbl.classList.add("tc-locked-blur");
        if (!ov) {
          ov = document.createElement("div");
          ov.className = "tc-lock-overlay";
          parent.appendChild(ov);
        }
        ov.innerHTML = `<strong>${en ? "Pro License Required" : "Потрібна Pro-ліцензія"}</strong><span>${en ? "Full model breakdown, exact prices & printable spec unlock instantly with a license key." : "Точні моделі комплектуючих, ціни та повна таблиця відкриваються за ключем ліцензії."}</span><button type="button" class="tc-demo-btn">${en ? `Unlock (${priceUsd})` : `Розблокувати (${priceUsd})`}</button>`;
        ov.querySelector("button").onclick = openModal;
      }
    });
  }

  // Gate CSV, Print/PDF, and Custom Appliance buttons in Demo mode (capture phase)
  ["csvBtn", "printBtn", "addAppBtn"].forEach((id) => {
    const btn = document.getElementById(id);
    if (!btn) return;
    btn.addEventListener("click", (ev) => {
      if (!activeKey) {
        ev.preventDefault();
        ev.stopImmediatePropagation();
        openModal();
      }
    }, true);
  });

  modalBg.querySelector("#tcClsBtn").onclick = () => modalBg.classList.remove("open");
  modalBg.addEventListener("click", (e) => { if (e.target === modalBg) modalBg.classList.remove("open"); });
  modalBg.querySelector("#tcActBtn").onclick = () => {
    const val = (modalBg.querySelector("#tcKeyInput").value || "").trim().toUpperCase();
    const err = modalBg.querySelector("#tcMErr");
    if (!isValidKeyFormat(val)) {
      err.style.display = "block";
      err.textContent = isEn()
        ? "Invalid license key format. Paste your Gumroad key (XXXXXXXX-XXXXXXXX-...) or TC-PRO-..."
        : "Невірний формат ключа. Вставте ключ Gumroad (XXXXXXXX-XXXXXXXX-...) або TC-PRO-...";
      return;
    }
    activeKey = val;
    try { localStorage.setItem(KEY_STORE, activeKey); } catch (_) {}
    modalBg.classList.remove("open");
    applyLocks();
  };

  ["langUa", "langEn"].forEach((id) => {
    const b = document.getElementById(id);
    if (b) b.addEventListener("click", () => setTimeout(applyLocks, 0));
  });
  applyLocks();
})();
