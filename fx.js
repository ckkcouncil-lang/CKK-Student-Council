(function () {
  "use strict";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canHover = matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (reduce) return;

  /* 1) Splash เปิดม่านหรู (แสดงครั้งเดียวต่อแท็บ) */
  if (!sessionStorage.getItem("cksc_splash")) {
    sessionStorage.setItem("cksc_splash", "1");
    const s = document.createElement("div");
    s.className = "splash";
    s.innerHTML = `
      <div class="splash-curtain left"></div>
      <div class="splash-curtain right"></div>
      <div class="splash-inner">
        <span class="splash-ring"></span>
        <span class="splash-ring"></span>
        <div class="splash-logo-wrap"><img src="logodyc.png" alt=""></div>
        <b>CHAKKHAM STUDENT COUNCIL</b>
      </div>`;
    document.body.appendChild(s);
    document.documentElement.style.overflow = "hidden";
    setTimeout(() => {
      s.classList.add("hide");
      document.documentElement.style.overflow = "";
      setTimeout(() => s.remove(), 1400);
    }, 2200);
  }

  /* 2) แถบความคืบหน้า (ลื่นไหลด้วย transform แทน width) */
  const bar = document.createElement("div");
  bar.className = "scroll-progress";
  document.body.appendChild(bar);
  addEventListener("scroll", () => {
    const h = document.documentElement;
    const progress = h.scrollTop / (h.scrollHeight - h.clientHeight || 1);
    bar.style.transform = `scaleX(${progress})`;
  }, { passive: true });

  /* 3) เคอร์เซอร์เรืองแสงนุ่มนวล (Lerp Motion) */
  if (canHover) {
    const g = document.createElement("div");
    g.className = "cursor-glow";
    document.body.appendChild(g);
    let tx = 0, ty = 0, cx = 0, cy = 0;
    addEventListener("mousemove", e => {
      tx = e.clientX; ty = e.clientY;
      g.classList.add("on");
    }, { passive: true });
    document.addEventListener("mouseleave", () => g.classList.remove("on"));

    const loop = () => {
      cx += (tx - cx) * 0.12;
      cy += (ty - cy) * 0.12;
      g.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  /* 4) การ์ดเอียง 3 มิติ + ขอบทองตามเมาส์ + คืนรูปอัตโนมัติ */
  if (canHover) {
    let activeCard = null;
    document.addEventListener("mousemove", e => {
      const card = e.target.closest && e.target.closest(".news-card");
      if (activeCard && activeCard !== card) {
        activeCard.classList.remove("tilting");
        activeCard.style.transform = "";
      }
      activeCard = card;
      if (!card) return;

      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      card.classList.add("tilting");
      card.style.transform = `perspective(900px) rotateX(${(0.5 - py) * 8}deg) rotateY(${(px - 0.5) * 10}deg) translateY(-6px)`;
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    }, { passive: true });

    /* 5) ปุ่มแม่เหล็ก (Magnetic Buttons) */
    document.querySelectorAll(".button-gold, .nav-cta").forEach(btn => {
      btn.addEventListener("mousemove", e => {
        const r = btn.getBoundingClientRect();
        const dx = (e.clientX - r.left - r.width / 2) * 0.22;
        const dy = (e.clientY - r.top - r.height / 2) * 0.22;
        btn.style.transform = `translate(${dx}px, ${dy}px)`;
      });
      btn.addEventListener("mouseleave", () => {
        btn.style.transform = "";
      });
    });
  }

  /* 6) ละอองทองลอยแบบมีมิติชัด-เบลอ (Bokeh Sparkles) */
  const hero = document.querySelector(".hero");
  if (hero) {
    const box = document.createElement("div");
    box.className = "sparkles";
    const n = innerWidth < 760 ? 14 : 26;
    for (let i = 0; i < n; i++) {
      const sp = document.createElement("span");
      const isBokeh = Math.random() > 0.7;
      sp.className = isBokeh ? "sparkle bokeh" : "sparkle";
      sp.style.left = Math.random() * 100 + "%";
      sp.style.top = 25 + Math.random() * 70 + "%";
      sp.style.setProperty("--d", 4 + Math.random() * 5 + "s");
      sp.style.setProperty("--drift", (Math.random() - 0.5) * 40 + "px");
      sp.style.animationDelay = Math.random() * 5 + "s";
      const sz = isBokeh ? 8 + Math.random() * 8 : 3 + Math.random() * 4;
      sp.style.width = sp.style.height = sz + "px";
      box.appendChild(sp);
    }
    hero.appendChild(box);
  }

  /* 7) Scroll Reveal (ทยอยแสดงเนื้อหาเมื่อเลื่อนถึง) */
  const revealTargets = document.querySelectorAll(".section-heading, .news-card, .about-grid > *");
  revealTargets.forEach(el => el.classList.add("reveal-up"));
  const io = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealTargets.forEach(el => io.observe(el));
})();