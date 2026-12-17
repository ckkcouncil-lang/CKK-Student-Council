(function () {
  "use strict";

  /* ===== แก้ข้อมูลตรงนี้ ===== */
  const LOGO = "logodyc.png";   // โลโก้บนม่าน (เปลี่ยนเป็น polo.png ได้ถ้าต้องการ)
  const CURTAIN_HOLD = 3000;    // ค้างม่านไว้ก่อนเปิด (ms)
  const DECODE_MAX_WAIT = 3000; // รอรูปพร้อมนานสุดเท่านี้ ถ้าเกินให้เปิดม่านเลย

  const DEFAULT_COUNCIL = {
    year: "ปีการศึกษา 2569",
    groups: [
      {
        title: "ประธานและรองประธาน",
        featured: true,
        members: [
          { name: "ชื่อ-นามสกุล", role: "ประธานสภานักเรียน", photo: "DSC_6047.JPG" },
          { name: "ชื่อ-นามสกุล", role: "รองประธานคนที่ 1", photo: "DSC_6128.JPG" },
          { name: "ชื่อ-นามสกุล", role: "รองประธานคนที่ 2", photo: "DSC_6099.JPG" }
        ]
      },
      {
        title: "ประธานสี",
        members: [
          { name: "น้ำเหนือ ศรีนาคำ (ผู้พัฒนาเว็บไซร์)", role: "ประธานคณะสีชมพู", photo: "DSC_6060.JPG" },
          { name: "ชื่อ-นามสกุล", role: "ประธานคณะสีฟ้า", photo: "DSC_6133.JPG" },
          { name: "ชื่อ-นามสกุล", role: "ประธานคณะสีแดง", photo: "DSC_6075.JPG" },
          { name: "ชื่อ-นามสกุล", role: "ประธานคณะสีเขียว", photo: "DSC_6076.JPG" },
          { name: "ชื่อ-นามสกุล", role: "ประธานคณะม่วง", photo: "DSC_6545.JPG" }
        ]
      
        
      }
    ]
  };
  /* ========================== */

  function loadCouncil() {
    try {
      const s = JSON.parse(localStorage.getItem("cksc_council_v1"));
      if (s && Array.isArray(s.groups) && s.groups.length) return s;
    } catch {}
    const r = window.CKSC_DATA && window.CKSC_DATA.council;
    if (r && Array.isArray(r.groups) && r.groups.length) return r;
    return DEFAULT_COUNCIL;
  }

  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, c => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[c]);
  }

  function safeSrc(v) {
    const s = String(v || "").trim();
    if (!s) return "";
    return /^(https?:\/\/|\/|\.\/|\.\.\/|data:image\/)/i.test(s) ||
           /\.(jpg|jpeg|png|webp|gif|avif)(\?.*)?$/i.test(s) ? s : "";
  }

  function card(m) {
    const name = String(m.name || "").trim();
    const photo = safeSrc(m.photo);
    return `
      <article class="rc">
        <div class="rc-avatar" data-initial="${esc(name.charAt(0))}">
          ${photo ? `<img src="${esc(photo)}" alt="${esc(name)}" decoding="async">` : ""}
        </div>
        <h4>${esc(name)}</h4>
        ${m.role ? `<span class="rc-role">${esc(m.role)}</span>` : ""}
      </article>`;
  }

  function render(data) {
    return data.groups.map(g => `
      <section class="roster-group${g.featured ? " is-featured" : ""}">
        <h3>${esc(g.title)}</h3>
        <div class="roster-grid">
          ${(g.members || []).map(card).join("")}
        </div>
      </section>`).join("");
  }

  /* ----- สร้างหน้าต่างป๊อปอัป ----- */
  const modal = document.createElement("div");
  modal.className = "roster-modal";
  modal.id = "rosterModal";
  modal.hidden = true;
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");
  modal.setAttribute("aria-labelledby", "rosterTitle");
  modal.innerHTML = `
    <div class="roster-panel">
      <button type="button" class="roster-close" aria-label="ปิด">×</button>
      <header class="roster-head">
        <p class="roster-eyebrow">CHAKKHAM STUDENT COUNCIL</p>
        <h2 id="rosterTitle">ทำเนียบ<em>สภานักเรียน</em></h2>
        <p class="roster-year"></p>
      </header>
      <div class="roster-body"></div>
    </div>

    <div class="roster-curtain" aria-hidden="true">
      <span class="roster-curtain-half left"></span>
      <span class="roster-curtain-half right"></span>
      <div class="roster-curtain-inner">
        <div class="rc-logo-stage">
          <span class="rc-ring"></span>
          <span class="rc-ring r2"></span>
          <div class="rc-logo-wrap">
            <img src="${esc(LOGO)}" alt="" decoding="async">
          </div>
        </div>
        <b>ทำเนียบคณะกรรมการสภานักเรียน</b>
        <i></i>
      </div>
    </div>`;
  document.body.appendChild(modal);

  const panel = modal.querySelector(".roster-panel");
  const body = modal.querySelector(".roster-body");
  const yearEl = modal.querySelector(".roster-year");
  const closeBtn = modal.querySelector(".roster-close");
  const curtain = modal.querySelector(".roster-curtain");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let lastFocus = null;
  let curtainTimer = null;
  let curtainDone = null;
  let token = 0;
  let isOpen = false;
  let renderedKey = "";

  // รูปโหลดไม่ได้ → ลบรูปออก จะเหลือตัวอักษรแรกของชื่อแทน
  body.addEventListener("error", e => {
    if (e.target && e.target.tagName === "IMG") e.target.remove();
  }, true);

  /* วาดเนื้อหาเฉพาะตอนข้อมูลเปลี่ยน ไม่วาดซ้ำทุกครั้งที่เปิด */
  function prepare() {
    const data = loadCouncil();
    const key = JSON.stringify(data);
    if (key === renderedKey) return;
    renderedKey = key;
    yearEl.textContent = data.year || "";
    body.innerHTML = render(data);
  }

  /* ถอดรหัสรูปให้เสร็จก่อนม่านเลื่อน */
  function decodeAll() {
    const jobs = Array.from(modal.querySelectorAll("img")).map(img =>
      img.decode ? img.decode().catch(() => {}) :
      img.complete ? Promise.resolve() :
      new Promise(r => { img.onload = img.onerror = r; })
    );
    return Promise.race([
      Promise.all(jobs),
      new Promise(r => setTimeout(r, DECODE_MAX_WAIT))
    ]);
  }

  let warmed = false;
  function warm() {
    if (warmed) return;
    warmed = true;
    prepare();
    decodeAll();
  }

  function openCurtain() {
    clearTimeout(curtainTimer);
    if (curtain.hidden || curtain.classList.contains("is-open")) return;
    curtain.classList.add("is-open");
    curtainDone = setTimeout(() => { curtain.hidden = true; }, reduceMotion ? 0 : 1100);
  }

  function heroVideo() { return document.querySelector(".hero-video"); }

  function open(trigger) {
    if (isOpen) return;
    isOpen = true;
    const my = ++token;
    lastFocus = trigger || null;

    prepare();

    // ปิดเมนูมือถือถ้าเปิดอยู่
    document.getElementById("navLinks")?.classList.remove("open");
    document.getElementById("menuToggle")?.setAttribute("aria-expanded", "false");

    clearTimeout(curtainTimer);
    clearTimeout(curtainDone);
    curtain.classList.remove("is-open");
    curtain.hidden = false;

    // ล็อกสกรอลล์ + ชดเชยความกว้าง scrollbar ไม่ให้หน้ากระตุก
    const sbw = window.innerWidth - document.documentElement.clientWidth;
    document.documentElement.style.overflow = "hidden";
    if (sbw > 0) document.body.style.paddingRight = sbw + "px";

    // หยุดวิดีโอ hero ด้านหลังให้เครื่องมีแรงเหลือ
    const v = heroVideo();
    if (v && !v.paused) { v.dataset.wasPlaying = "1"; v.pause(); }

    modal.hidden = false;
    panel.scrollTop = 0;
    closeBtn.focus({ preventScroll: true });

    // เปิดม่านเมื่อ "ค้างครบเวลา" และ "รูปพร้อม" ทั้งคู่
    const hold = new Promise(r => {
      curtainTimer = setTimeout(r, reduceMotion ? 0 : CURTAIN_HOLD);
    });
    Promise.all([hold, decodeAll()]).then(() => {
      if (my !== token || !isOpen) return;
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (my === token && isOpen) openCurtain();
      }));
    });
  }

  function close() {
    if (!isOpen) return;
    isOpen = false;
    token++;
    clearTimeout(curtainTimer);
    clearTimeout(curtainDone);
    modal.hidden = true;

    document.documentElement.style.overflow = "";
    document.body.style.paddingRight = "";

    const v = heroVideo();
    if (v && v.dataset.wasPlaying) {
      delete v.dataset.wasPlaying;
      v.play().catch(() => {});
    }
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  curtain.addEventListener("click", openCurtain); // กดที่ม่านเพื่อข้าม
  closeBtn.addEventListener("click", close);
  modal.addEventListener("click", e => { if (e.target === modal) close(); });
  document.addEventListener("keydown", e => {
    if (isOpen && e.key === "Escape") close();
  });
  document.addEventListener("click", e => {
    const t = e.target.closest("[data-roster-open]");
    if (t) { e.preventDefault(); open(t); }
  });

  // เริ่มเตรียมรูปล่วงหน้า ตอนชี้/แตะปุ่ม หรือตอนเบราว์เซอร์ว่าง
  const hint = e => { if (e.target.closest("[data-roster-open]")) warm(); };
  document.addEventListener("pointerover", hint, { passive: true });
  document.addEventListener("touchstart", hint, { passive: true });
if ("requestIdleCallback" in window) {
  requestIdleCallback(warm, { timeout: 3000 });
} else {
  setTimeout(warm, 3000);
}
})();
