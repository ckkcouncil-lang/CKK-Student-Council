(function () {
  "use strict";

  /* ===== แก้ข้อมูลตรงนี้ ===== */
  const LOGO = "logodyc.png"; // โลโก้บนม่าน (เปลี่ยนเป็น polo.png ได้ถ้าต้องการ)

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
          { name: "น้ำเเหนือ ศรีนาคำ", role: "ประธานคณะสีชมพู", photo: "DSC_6060.JPG" },
          { name: "ชื่อ-นามสกุล", role: "ประธานคณะสีฟ้า", photo: "DSC_6133.JPG" },
          { name: "ชื่อ-นามสกุล", role: "ประธานคณะสีแดง", photo: "DSC_6075.JPG" },
          { name: "ชื่อ-นามสกุล", role: "ประธานคณะสีเขียว", photo: "DSC_6076.JPG" },
          { name: "ชื่อ-นามสกุล", role: "ประธานคณะม่วง", photo: "DSC_6545.JPG" }
        ]
      },
      {
        title: "ฝ่าย",
        members: [
          { name: "ชื่อ-นามสกุล", role: "หัวหน้าฝ่าย", photo: "" },
          { name: "ชื่อ-นามสกุล", role: "กรรมการ", photo: "" }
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
          ${photo ? `<img src="${esc(photo)}" alt="${esc(name)}" loading="lazy">` : ""}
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
        <h2๐ id="rosterTitle">ทำเนียบ<em>สภานักเรียน</em></h2>
        
        <p class="roster-year"></p>
      </header>
      <div class="roster-body"></div>
    </div>

    <div class="roster-curtain" aria-hidden="true">
      <span class="roster-curtain-half left"></span>
      <span class="roster-curtain-half right"></span>
      <div class="roster-curtain-inner">
        <img src="${esc(LOGO)}" alt="">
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

  // รูปโหลดไม่ได้ → ลบรูปออก จะเหลือตัวอักษรแรกของชื่อแทน
  body.addEventListener("error", e => {
    if (e.target && e.target.tagName === "IMG") e.target.remove();
  }, true);

  function openCurtain() {
    clearTimeout(curtainTimer);
    if (curtain.classList.contains("is-open")) return;
    curtain.classList.add("is-open");
    curtainDone = setTimeout(() => { curtain.hidden = true; }, reduceMotion ? 0 : 1100);
  }

  function open(trigger) {
    const data = loadCouncil();
    yearEl.textContent = data.year || "";
    body.innerHTML = render(data);
    lastFocus = trigger || null;

    // ปิดเมนูมือถือถ้าเปิดอยู่
    document.getElementById("navLinks")?.classList.remove("open");
    document.getElementById("menuToggle")?.setAttribute("aria-expanded", "false");

    clearTimeout(curtainTimer);
    clearTimeout(curtainDone);
    curtain.classList.remove("is-open");
    curtain.hidden = false;

    modal.hidden = false;
    document.body.style.overflow = "hidden";
    panel.scrollTop = 0;
    closeBtn.focus({ preventScroll: true });

    // ค้างม่านไว้2 วินาที แล้วเปิดออก
    curtainTimer = setTimeout(openCurtain, reduceMotion ? 0 : 2000);
  }

  function close() {
    clearTimeout(curtainTimer);
    clearTimeout(curtainDone);
    modal.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  curtain.addEventListener("click", openCurtain); // กดที่ม่านเพื่อข้าม
  closeBtn.addEventListener("click", close);
  modal.addEventListener("click", e => { if (e.target === modal) close(); });
  document.addEventListener("keydown", e => {
    if (!modal.hidden && e.key === "Escape") close();
  });
  document.addEventListener("click", e => {
    const t = e.target.closest("[data-roster-open]");
    if (t) { e.preventDefault(); open(t); }
  });
})();
