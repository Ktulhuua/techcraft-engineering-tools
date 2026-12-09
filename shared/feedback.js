/* Shared Rating (1-5 Stars) + Feedback/Suggestions Widget (UA/EN, Zero-Dependency) */
(function () {
  const scriptEl = document.currentScript;
  const toolSlug = (scriptEl && scriptEl.getAttribute("data-tool")) || "tool";
  const toolTitle = (scriptEl && scriptEl.getAttribute("data-title")) || toolSlug;
  const REPO_ISSUES = "https://github.com/Ktulhuua/techcraft-engineering-tools/issues/new";

  const style = document.createElement("style");
  style.textContent = `
    .fb-card{margin-top:22px;background:#151c23;border:1px solid #283442;border-radius:6px;padding:18px;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:#eef3f8}
    .fb-head{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px}
    .fb-title{font-size:12px;text-transform:uppercase;letter-spacing:0.09em;color:#e67e22;font-weight:700}
    .fb-stars{display:inline-flex;gap:4px;align-items:center}
    .fb-star{background:transparent;border:none;font-size:24px;line-height:1;color:#3c4d5e;cursor:pointer;padding:2px;transition:transform .1s,color .12s}
    .fb-star.on,.fb-star:hover{color:#f1c40f;transform:scale(1.1)}
    .fb-score{font-family:ui-monospace,Consolas,monospace;font-size:12px;color:#93a5b8;margin-left:8px}
    .fb-grid{display:grid;grid-template-columns:1fr 240px;gap:10px}
    @media(max-width:640px){.fb-grid{grid-template-columns:1fr}}
    .fb-input,.fb-text{width:100%;background:#0e1318;color:#eef3f8;border:1px solid #283442;border-radius:4px;padding:9px 10px;font-size:13px;font-family:inherit}
    .fb-text{min-height:74px;resize:vertical}
    .fb-input:focus,.fb-text:focus{outline:none;border-color:#1abc9c}
    .fb-actions{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-top:10px}
    .fb-note{font-size:11.5px;color:#8da2b8}
    .fb-btn{background:#1abc9c;color:#081412;border:none;border-radius:4px;padding:9px 16px;font-weight:700;font-size:13px;cursor:pointer}
    .fb-btn:hover{opacity:.92}
    .fb-msg{margin-top:10px;font-size:12.5px;color:#9ef5df;display:none}
    @media print{.fb-card{display:none}}
  `;
  document.head.appendChild(style);

  const storageKey = "tc_rating_" + toolSlug;
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(storageKey) || "{}"); } catch (_) {}
  let rating = Number(saved.rating) || 0;

  const isEn = () => (document.documentElement.lang || "").toLowerCase().startsWith("en") ||
    (document.getElementById("langEn") && document.getElementById("langEn").classList.contains("active"));

  const wrap = document.querySelector(".wrap") || document.body;
  const sec = document.createElement("section");
  sec.className = "fb-card";
  sec.innerHTML = `
    <div class="fb-head">
      <div class="fb-title" id="fbTitle"></div>
      <div class="fb-stars" role="radiogroup" aria-label="Rating">
        ${[1, 2, 3, 4, 5].map((n) => `<button type="button" class="fb-star" data-v="${n}" aria-label="${n} stars">&#9733;</button>`).join("")}
        <span class="fb-score" id="fbScore"></span>
      </div>
    </div>
    <div class="fb-grid">
      <textarea id="fbText" class="fb-text"></textarea>
      <div style="display:flex;flex-direction:column;gap:8px;">
        <input id="fbContact" class="fb-input" type="text">
        <button id="fbSend" type="button" class="fb-btn"></button>
      </div>
    </div>
    <div class="fb-actions">
      <span id="fbNote" class="fb-note"></span>
    </div>
    <div id="fbMsg" class="fb-msg"></div>
  `;
  wrap.appendChild(sec);

  const stars = Array.from(sec.querySelectorAll(".fb-star"));
  const scoreEl = sec.querySelector("#fbScore");
  const titleEl = sec.querySelector("#fbTitle");
  const textEl = sec.querySelector("#fbText");
  const contactEl = sec.querySelector("#fbContact");
  const sendBtn = sec.querySelector("#fbSend");
  const noteEl = sec.querySelector("#fbNote");
  const msgEl = sec.querySelector("#fbMsg");

  function paintStars() {
    stars.forEach((b) => b.classList.toggle("on", Number(b.dataset.v) <= rating));
    const en = isEn();
    scoreEl.textContent = rating > 0 ? `${rating}/5` : (en ? "Rate 1-5" : "Оцініть 1-5");
  }

  function applyLang() {
    const en = isEn();
    titleEl.textContent = en ? "Rate This Tool & Suggest Improvements" : "Оцінка інструменту, відгук і пропозиції";
    textEl.placeholder = en
      ? "What worked well? What parameter, appliance, or feature should we add next?"
      : "Що сподобалось або чого бракує? Напишіть зауваження чи ідею нового калькулятора...";
    contactEl.placeholder = en ? "Optional email or Telegram @handle" : "Контакт (Telegram / email, за бажанням)";
    sendBtn.textContent = en ? "Submit Feedback" : "Надіслати відгук";
    noteEl.textContent = en
      ? "Saves your rating locally and opens a pre-filled feedback submission on GitHub."
      : "Зберігає вашу оцінку та відкриває готову форму відгуку для розробника.";
    paintStars();
  }

  stars.forEach((b) => {
    b.addEventListener("click", () => {
      rating = Number(b.dataset.v);
      try { localStorage.setItem(storageKey, JSON.stringify({ rating, ts: Date.now() })); } catch (_) {}
      paintStars();
    });
  });

  sendBtn.addEventListener("click", () => {
    const en = isEn();
    const comment = textEl.value.trim();
    const contact = contactEl.value.trim();
    if (rating === 0 && !comment) {
      msgEl.style.display = "block";
      msgEl.style.color = "#ffd0b5";
      msgEl.textContent = en ? "Please choose a star rating or enter a suggestion." : "Оберіть оцінку (зірочки) або напишіть пропозицію.";
      return;
    }
    try { localStorage.setItem(storageKey, JSON.stringify({ rating, comment, ts: Date.now() })); } catch (_) {}
    const starStr = rating > 0 ? "★".repeat(rating) + "☆".repeat(5 - rating) + ` (${rating}/5)` : "No rating";
    const issueTitle = `[Feedback] ${toolTitle} - ${starStr}`;
    const issueBody = [
      `Tool: ${toolTitle} (\`${toolSlug}\`)`,
      `Rating: ${starStr}`,
      `Contact: ${contact || "not provided"}`,
      "",
      "Feedback / Suggestion:",
      comment || "(rating only)"
    ].join("\n");
    const url = `${REPO_ISSUES}?title=${encodeURIComponent(issueTitle)}&body=${encodeURIComponent(issueBody)}`;
    window.open(url, "_blank", "noopener");
    msgEl.style.display = "block";
    msgEl.style.color = "#9ef5df";
    msgEl.textContent = en
      ? `Thank you! Rating (${starStr}) saved and feedback form opened.`
      : `Дякуємо! Оцінку (${starStr}) збережено, форму відгуку відкрито.`;
    textEl.value = "";
  });

  const btnUa = document.getElementById("langUa");
  const btnEn = document.getElementById("langEn");
  if (btnUa) btnUa.addEventListener("click", () => setTimeout(applyLang, 0));
  if (btnEn) btnEn.addEventListener("click", () => setTimeout(applyLang, 0));
  applyLang();
})();
