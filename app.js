/* =========================================
   CKSC WEBSITE
   News / Gallery / Activities / Feedback
   (อ่านข้อมูลที่ ckk.js ซิงก์จาก Firebase ไว้ใน localStorage)
========================================= */

(function () {
  "use strict";
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => main());
  } else {
    main();
  }
})();

function main() {
  "use strict";

  const STORE = {
    news: "cksc_news_v1",
    activities: "cksc_activities_v1",
    feedback: "cksc_feedback_v1",
    calendar: "chakkham_calendar_events"
  };

  const published = window.CKSC_DATA || {};

  // =========================================
  // ข้อมูลตัวอย่าง (แสดงเมื่อยังไม่มีข้อมูล)
  // =========================================

  function poster(title, tag) {
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 600'>
      <defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>
        <stop offset='0' stop-color='#10243d'/><stop offset='1' stop-color='#091629'/>
      </linearGradient></defs>
      <rect width='800' height='600' fill='url(#g)'/>
      <text x='740' y='360' fill='#d6b46a' font-size='320' text-anchor='end' opacity='.14'>✳</text>
      <text x='60' y='90' fill='#d6b46a' font-family='sans-serif' font-size='22' letter-spacing='4'>${tag}</text>
      <rect x='60' y='440' width='70' height='4' fill='#d6b46a'/>
      <text x='60' y='510' fill='#ffffff' font-family='sans-serif' font-size='52' font-weight='700'>${title}</text>
    </svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  const FALLBACK_NEWS = [
    {
      title: "เปิดรับข้อเสนอแนะจากนักเรียนทุกระดับชั้น",
      category: "ประชาสัมพันธ์",
      date: "ตัวอย่าง",
      description: "สภานักเรียนเปิดช่องทางรับฟังความคิดเห็น เพื่อนำไปพัฒนาโรงเรียนร่วมกัน",
      link: "#feedback",
      image: poster("เสียงของนักเรียน", "CKSC · PUBLIC RELATIONS")
    },
    {
      title: "แนะนำคณะกรรมการสภานักเรียน",
      category: "ประชาสัมพันธ์",
      date: "ตัวอย่าง",
      description: "ทำความรู้จักทีมงานและบทบาทหน้าที่ของคณะกรรมการสภานักเรียนปีการศึกษานี้",
      link: "#about",
      image: poster("พบกับทีมสภานักเรียน", "CKSC · MEET THE TEAM")
    },
    {
      title: "ปฏิทินกิจกรรมของสภานักเรียน",
      category: "ประชาสัมพันธ์",
      date: "ตัวอย่าง",
      description: "รวมกำหนดการกิจกรรมและโครงการที่น่าสนใจตลอดภาคเรียน",
      link: "#activities",
      image: poster("ปฏิทินกิจกรรม", "CKSC · CALENDAR")
    },
    {
      title: "ประกาศ: ช่องทางติดต่อสภานักเรียน",
      category: "ประกาศ",
      date: "ตัวอย่าง",
      description: "นักเรียนสามารถติดต่อได้ที่ห้องสภานักเรียนในเวลาทำการ หรือส่งผ่านแบบฟอร์มในหน้านี้",
      link: "#contact",
      image: poster("ช่องทางติดต่อ", "CKSC · ANNOUNCEMENT")
    },
    {
      title: "โครงการจิตอาสาพัฒนาโรงเรียน",
      category: "กิจกรรม",
      date: "ตัวอย่าง",
      description: "ร่วมกันดูแลพื้นที่ส่วนกลางและสร้างบรรยากาศที่ดีให้โรงเรียนของเรา",
      image: poster("จิตอาสาพัฒนา", "CKSC · VOLUNTEER")
    },
    {
      title: "สรุปผลการดำเนินงานจากข้อเสนอแนะ",
      category: "ข่าวสาร",
      date: "ตัวอย่าง",
      description: "รายงานความคืบหน้าของเรื่องที่นักเรียนเสนอเข้ามา อย่างโปร่งใสและตรวจสอบได้",
      image: poster("รายงานความคืบหน้า", "CKSC · REPORT")
    }
  ];

  const FALLBACK_ACTIVITIES = [
    {
      title: "ประชุมสภานักเรียนประจำเดือน",
      date: "ทุกเดือน",
      status: "ประชุม",
      description: "รวบรวมประเด็นจากนักเรียนและติดตามความคืบหน้า"
    },
    {
      title: "โครงการจิตอาสาพัฒนาโรงเรียน",
      date: "ตลอดภาคเรียน",
      status: "เปิดรับสมัคร",
      description: "ร่วมดูแลสภาพแวดล้อมและพื้นที่ส่วนกลาง"
    },
    {
      title: "กิจกรรมรับฟังเสียงนักเรียน",
      date: "ตลอดภาคเรียน",
      status: "กิจกรรม",
      description: "เปิดโต๊ะรับข้อเสนอแนะและแลกเปลี่ยนความคิดเห็น"
    },
    {
      title: "นิทรรศการผลงานสภานักเรียน",
      date: "ปลายภาคเรียน",
      status: "เร็ว ๆ นี้",
      description: "สรุปผลงานและโครงการที่ผ่านมาให้ชุมชนโรงเรียนได้รับรู้"
    }
  ];

  // =========================================
  // HELPERS
  // =========================================

  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);
  }

  function readStorage(key) {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return Array.isArray(value) ? value : null;
    } catch {
      return null;
    }
  }

  function getData(key, publishedData, fallback) {
    // ข้อมูลจาก Firebase ที่ ckk.js ซิงก์ไว้ใน localStorage มาก่อนเสมอ
    const stored = readStorage(key);
    if (stored) return stored;
    if (Array.isArray(publishedData) && publishedData.length) return publishedData;
    return fallback || [];
  }

  function getImage(item) {
    if (!item || typeof item !== "object") return "";

    const value =
      item.image ||
      (Array.isArray(item.images) ? item.images[0] : "") ||
      item.imageUrl ||
      item.image_url ||
      item.cover ||
      "";

    const src = String(value).trim();

    if (!src) return "";

    const allowed =
      /^(https?:\/\/|\/|\.\/|\.\.\/|data:image\/)/i.test(src) ||
      /^[\wก-๙ .()\-/%]+\.(jpg|jpeg|png|webp|gif|avif)(\?.*)?$/i.test(src);

    return allowed ? src : "";
  }

  function getImages(item) {
    if (!item || typeof item !== "object") return [];
    const list = Array.isArray(item.images) ? item.images : [];
    const result = list.map(src => getImage({ image: src })).filter(Boolean);
    if (!result.length) {
      const one = getImage(item);
      if (one) result.push(one);
    }
    return result;
  }

  function getLink(item) {
    if (!item || typeof item !== "object") return "";

    const src = String(
      item.link || item.url || item.linkUrl || item.link_url || ""
    ).trim();

    if (!src) return "";

    return /^(https?:\/\/|#|\/|\.\/|\.\.\/)/i.test(src) ? src : "";
  }

  const SHORT_MONTHS = [
    "ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.",
    "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."
  ];

  function formatNewsDate(value) {
    const text = String(value || "");
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(text);

    if (!m) return text;

    const month = SHORT_MONTHS[Number(m[2]) - 1];
    if (!month) return text;

    return `${Number(m[3])} ${month} ${Number(m[1]) + 543}`;
  }

  function isVisible(item) {
    if (!item) return false;

    const status = String(item.status || "").toLowerCase();

    return status !== "draft" &&
           status !== "unpublished" &&
           status !== "hidden";
  }

  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(showToast.timer);

    showToast.timer = setTimeout(() => {
      toast.classList.remove("show");
    }, 2800);
  }

  function emptyMessage(message) {
    return `<p class="empty-state">${escapeHTML(message)}</p>`;
  }



  // =========================================
  // SCROLL REVEAL
  // =========================================

  let revealObserver = null;

  if ("IntersectionObserver" in window) {
    revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12
    });
  }

  function observeReveal(elements) {
    elements.forEach(element => {
      if (revealObserver) {
        revealObserver.observe(element);
      } else {
        element.classList.add("visible");
      }
    });
  }

  // =========================================
  // LOAD DATA
  // =========================================

  const news = getData(STORE.news, published.news, FALLBACK_NEWS).filter(isVisible);
  const activities = getData(STORE.activities, published.activities, FALLBACK_ACTIVITIES).filter(isVisible);

  // =========================================
  // IMAGE ERROR HANDLING
  // =========================================

  function handleImageErrors(container) {
    if (!container) return;

    container.querySelectorAll("img").forEach(img => {
      img.addEventListener("error", () => {
        const parent = img.closest(
          ".news-cover, .gallery-media, .activity-thumb-wrap"
        );

        if (parent) {
          parent.remove();
        } else {
          img.remove();
        }
      }, { once: true });
    });
  }

  // =========================================
  // NEWS
  // =========================================

  const newsGrid = document.getElementById("newsGrid");

  if (newsGrid) {
       const items = news.filter(n => n.category !== "พี่สภาปั้นพอร์ต").slice(0, 12);
    const NEWS_INITIAL = 2;
    let newsExpanded = false;

    if (!items.length) {
      newsGrid.innerHTML = emptyMessage(
        "ยังไม่มีข่าวประชาสัมพันธ์ในขณะนี้"
      );
    } else {
        newsGrid.innerHTML = items.map((item, index) => {
        const images = getImages(item);
        const image = images[0] || "";
        const extraCount = images.length - 1;
        const hasGallery = extraCount > 0;
        const link = getLink(item);
        const dateText = formatNewsDate(item.date);
        const external = /^https?:\/\//i.test(link);

        let open, close;

        if (hasGallery) {
          open = `<article class="news-card has-gallery reveal visible" data-news-index="${index}" role="button" tabindex="0" aria-label="ดูรูปเพิ่มเติม: ${escapeHTML(item.title || "")}">`;
          close = "</article>";
        } else if (link) {
          open = `<a class="news-card has-link reveal visible" href="${escapeHTML(link)}"${
            external ? ' target="_blank" rel="noopener noreferrer"' : ""
          }>`;
          close = "</a>";
        } else {
          open = `<article class="news-card reveal visible">`;
          close = "</article>";
        }

        const hint = hasGallery ? "ดูรูปเพิ่มเติม" : (link ? "ดูรายละเอียด " : "");

        return `
          ${open}

            ${image ? `
              <div class="news-cover">
                <img
                  src="${escapeHTML(image)}"
                  alt="${escapeHTML(item.title || "ข่าวประชาสัมพันธ์")}"
                  loading="lazy"
                >
                <span class="cover-type">${escapeHTML(item.category || "ข่าวสาร")}</span>
                <span class="cover-date">${escapeHTML(dateText)}</span>
              </div>
            ` : ""}

            <div class="news-body">

              <div class="news-meta">
                <span class="category-pill">${escapeHTML(item.category || "ข่าวสาร")}</span>
                <span>${escapeHTML(dateText)}</span>
              </div>

              <h3>${escapeHTML(item.title || "ไม่มีชื่อข่าว")}</h3>

              <p>${escapeHTML(item.description || "")}</p>

              ${hint ? `<span class="news-link-hint">${hasGallery ? `<span class="news-photo-count">+${extraCount} รูป</span>` : ""}${hint}</span>` : ""}

            </div>

          ${close}
        `;
      }).join("");
    }

    const newsStyle = document.createElement("style");
    newsStyle.textContent = `
      a.news-card{display:block;color:inherit;text-decoration:none;cursor:pointer}
      .news-card.has-gallery{cursor:pointer}
      a.news-card:hover,.news-card.has-gallery:hover{transform:translateY(-4px)}
      .news-card .news-cover{position:relative;overflow:hidden}
      .news-card .news-cover img{transition:transform .4s ease}
      a.news-card:hover .news-cover img,.news-card.has-gallery:hover .news-cover img{transform:scale(1.05)}
      .news-card.has-gallery:focus-visible{outline:2px solid #d6b46a;outline-offset:3px}
      .news-photo-count{display:inline-block;margin-right:8px;padding:2px 10px;border-radius:999px;background:rgba(184,146,63,.16);color:#b8923f;font-size:.8rem}
      .news-link-hint{display:inline-block;margin-top:12px;font-weight:600;color:#b8923f;font-size:.9rem}
      .news-lightbox{position:fixed;inset:0;z-index:1000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(5,12,24,.88)}
      .news-lightbox[hidden]{display:none}
      .nlb-panel{position:relative;width:min(920px,100%);max-height:100%;overflow:hidden;background:#0d1d33;color:#fff;border-radius:18px;box-shadow:0 24px 70px rgba(0,0,0,.55)}
      .nlb-bg{position:absolute;inset:-50px;background-size:cover;background-position:center;filter:blur(32px) brightness(.42) saturate(1.25);transition:background-image .3s}
      .nlb-scroll{position:relative;overflow:auto;max-height:calc(100vh - 32px);max-height:calc(100dvh - 32px)}
      .nlb-close{position:absolute;top:10px;right:10px;z-index:3;width:38px;height:38px;border:0;border-radius:50%;background:rgba(9,22,41,.8);color:#fff;font-size:1.5rem;line-height:1;cursor:pointer}
      .nlb-stage{position:relative;display:flex;align-items:center;justify-content:center;background:rgba(5,12,24,.28);min-height:200px}
      .nlb-img{display:block;max-width:100%;max-height:60vh;object-fit:contain}
      .nlb-nav{position:absolute;top:50%;transform:translateY(-50%);width:42px;height:42px;border:0;border-radius:50%;background:rgba(9,22,41,.75);color:#fff;font-size:1.6rem;line-height:1;cursor:pointer}
      .nlb-prev{left:10px}.nlb-next{right:10px}
      .nlb-counter{position:absolute;left:12px;bottom:10px;padding:3px 10px;border-radius:999px;background:rgba(9,22,41,.75);font-size:.78rem}
      .nlb-thumbs{display:flex;gap:8px;padding:10px 14px;overflow-x:auto}
      .nlb-thumbs button{flex:0 0 auto;width:64px;height:48px;padding:0;border:2px solid transparent;border-radius:8px;overflow:hidden;background:none;cursor:pointer;opacity:.6}
      .nlb-thumbs button.active{border-color:#d6b46a;opacity:1}
      .nlb-thumbs img{width:100%;height:100%;object-fit:cover;display:block}
      .nlb-info{margin:6px 16px 16px;padding:20px 22px 24px;border-radius:16px;background:#fff;color:#1e293b;box-shadow:0 10px 30px rgba(0,0,0,.28)}
      .nlb-meta{color:#b8923f;font-weight:600}
      .nlb-title{margin:6px 0 8px;font-size:1.3rem;color:#091629}
      .nlb-desc{margin:0;color:#475569;line-height:1.7;white-space:pre-line}
      .nlb-link{display:inline-block;margin-top:16px;padding:10px 20px;border-radius:999px;background:#d6b46a;color:#091629;font-weight:700;text-decoration:none}
      .nlb-link[hidden]{display:none}
    `;
    document.head.appendChild(newsStyle);

    const lb = document.createElement("div");
    lb.className = "news-lightbox";
    lb.hidden = true;
    lb.setAttribute("role", "dialog");
    lb.setAttribute("aria-modal", "true");
    lb.innerHTML = `
      <div class="nlb-panel">
        <div class="nlb-bg"></div>
        <button type="button" class="nlb-close" aria-label="ปิด">×</button>
        <div class="nlb-scroll">
        <div class="nlb-stage">
          <button type="button" class="nlb-nav nlb-prev" aria-label="รูปก่อนหน้า">‹</button>
          <img class="nlb-img" alt="">
          <button type="button" class="nlb-nav nlb-next" aria-label="รูปถัดไป">›</button>
          <span class="nlb-counter"></span>
        </div>
        <div class="nlb-thumbs"></div>
        <div class="nlb-info">
          <small class="nlb-meta"></small>
          <h3 class="nlb-title"></h3>
          <p class="nlb-desc"></p>
          <a class="nlb-link" hidden>เปิด</a>
        </div>
        </div>
      </div>
    `;
    document.body.appendChild(lb);

    const q = sel => lb.querySelector(sel);
    let lbImages = [];
    let lbIndex = 0;
    let lbLastFocus = null;

    function lbShow(i) {
      if (!lbImages.length) return;
      lbIndex = (i + lbImages.length) % lbImages.length;
      q(".nlb-img").src = lbImages[lbIndex];
      q(".nlb-bg").style.backgroundImage = `url(${JSON.stringify(lbImages[lbIndex])})`;
      q(".nlb-counter").textContent = `${lbIndex + 1} / ${lbImages.length}`;
      q(".nlb-thumbs").querySelectorAll("button").forEach((b, n) => {
        b.classList.toggle("active", n === lbIndex);
      });
      const multi = lbImages.length > 1;
      lb.querySelectorAll(".nlb-nav").forEach(b => { b.style.display = multi ? "" : "none"; });
    }

    function lbOpen(item, trigger) {
      lbImages = getImages(item);
      if (!lbImages.length) return;
      lbLastFocus = trigger || null;

      q(".nlb-thumbs").innerHTML = lbImages.map((src, n) => `
        <button type="button" aria-label="รูปที่ ${n + 1}"><img src="${escapeHTML(src)}" alt=""></button>
      `).join("");

      q(".nlb-meta").textContent = [item.category, formatNewsDate(item.date)].filter(Boolean).join(" · ");
      q(".nlb-title").textContent = item.title || "";
      q(".nlb-desc").textContent = item.description || "";

      const link = getLink(item);
      const a = q(".nlb-link");
      if (link) {
        a.href = link;
        if (/^https?:\/\//i.test(link)) {
          a.target = "_blank";
          a.rel = "noopener noreferrer";
        } else {
          a.removeAttribute("target");
          a.removeAttribute("rel");
        }
        a.hidden = false;
      } else {
        a.hidden = true;
      }

      lb.hidden = false;
      document.body.style.overflow = "hidden";
      lbShow(0);
      q(".nlb-close").focus();
    }

    function lbClose() {
      lb.hidden = true;
      document.body.style.overflow = "";
      q(".nlb-img").removeAttribute("src");
      q(".nlb-bg").style.backgroundImage = "";
      lbLastFocus?.focus?.();
    }

    q(".nlb-close").addEventListener("click", lbClose);
    q(".nlb-prev").addEventListener("click", () => lbShow(lbIndex - 1));
    q(".nlb-next").addEventListener("click", () => lbShow(lbIndex + 1));
    q(".nlb-thumbs").addEventListener("click", e => {
      const b = e.target.closest("button");
      if (!b) return;
      lbShow([...q(".nlb-thumbs").children].indexOf(b));
    });
    q(".nlb-link").addEventListener("click", () => {
      if (!q(".nlb-link").target) lbClose();
    });
    lb.addEventListener("click", e => { if (e.target === lb) lbClose(); });
    document.addEventListener("keydown", e => {
      if (lb.hidden) return;
      if (e.key === "Escape") lbClose();
      else if (e.key === "ArrowLeft") lbShow(lbIndex - 1);
      else if (e.key === "ArrowRight") lbShow(lbIndex + 1);
    });

    newsGrid.addEventListener("click", e => {
      const card = e.target.closest("[data-news-index]");
      if (card) lbOpen(items[Number(card.dataset.newsIndex)], card);
    });
    newsGrid.addEventListener("keydown", e => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const card = e.target.closest("[data-news-index]");
      if (!card) return;
      e.preventDefault();
      lbOpen(items[Number(card.dataset.newsIndex)], card);
    });


        window.CKSC_openNews = lbOpen;
        handleImageErrors(newsGrid);
    observeReveal(newsGrid.querySelectorAll(".reveal"));
 // จำกัดโชว์ 2 ข่าว + ปุ่มดูเพิ่มเติม
    const moreBtn = document.getElementById("newsMore");
    const moreText = document.getElementById("newsMoreText");
    function applyNewsLimit() {
      const cards = [...newsGrid.querySelectorAll(".news-card")];
      cards.forEach((c, i) => { c.hidden = !newsExpanded && i >= NEWS_INITIAL; });
      if (moreBtn) {
        moreBtn.hidden = cards.length <= NEWS_INITIAL;
        moreBtn.classList.toggle("open", newsExpanded);
        if (moreText) moreText.textContent = newsExpanded ? "ย่อกลับ" : "ดูเพิ่มเติม";
      }
    }
    moreBtn?.addEventListener("click", () => { newsExpanded = !newsExpanded; applyNewsLimit(); });
    applyNewsLimit();
  }
    



  // =========================================
  // GALLERY
  // =========================================

  const galleryGrid = document.getElementById("galleryGrid");

  if (galleryGrid) {
    let galleryItems = news
      .filter(item => {
        const category = String(item.category || "").trim();
        return category === "ประชาสัมพันธ์" && getImage(item);
      })
      .slice(0, 3);

    if (!galleryItems.length) {
      galleryItems = news.filter(item => getImage(item)).slice(0, 3);
    }

    if (!galleryItems.length) {
      galleryGrid.innerHTML = emptyMessage(
        "ยังไม่มีรูปภาพประชาสัมพันธ์"
      );
    } else {
      function makeGalleryCard(item, index, featured) {
        const image = getImage(item);

        return `
          <figure class="gallery-card ${featured ? "gallery-featured" : ""} reveal visible">

            <div class="gallery-media">
              <img
                src="${escapeHTML(image)}"
                alt="${escapeHTML(item.title || "ภาพประชาสัมพันธ์")}"
                loading="lazy"
              >

              <span class="gallery-badge">
                ${escapeHTML(item.category || "GALLERY")}
              </span>
            </div>

            <figcaption class="gallery-caption">
              <small>
                ${String(index + 1).padStart(2, "0")}
                / ${escapeHTML(formatNewsDate(item.date) || "CKSC")}
              </small>

              <h3>${escapeHTML(item.title || "ภาพประชาสัมพันธ์")}</h3>

              ${featured && item.description ? `
                <p>${escapeHTML(item.description)}</p>
              ` : ""}
            </figcaption>

          </figure>
        `;
      }

      const featured = galleryItems[0];
      const sideItems = galleryItems.slice(1);

      galleryGrid.innerHTML =
        makeGalleryCard(featured, 0, true) +
        (sideItems.length
          ? `<div class="gallery-side">
              ${sideItems.map((item, index) =>
                makeGalleryCard(item, index + 1, false)
              ).join("")}
             </div>`
          : "");

      handleImageErrors(galleryGrid);
      observeReveal(galleryGrid.querySelectorAll(".reveal"));
    }
  }

  // =========================================
  // ACTIVITIES
  // =========================================

  const activityList = document.getElementById("activityList");

  if (activityList) {
    const items = activities.slice(0, 10);

    if (!items.length) {
      activityList.innerHTML = emptyMessage(
        "ยังไม่มีกิจกรรมในขณะนี้"
      );
    } else {
      activityList.innerHTML = items.map((item, index) => {
        const image = getImage(item);

        return `
          <article class="activity-item reveal visible">

            <span>${String(index + 1).padStart(2, "0")}</span>

            ${image ? `
              <img
                class="activity-thumb"
                src="${escapeHTML(image)}"
                alt="${escapeHTML(item.title || "กิจกรรม")}"
                loading="lazy"
              >
            ` : ""}

            <div>
              <small>${escapeHTML(item.status || "ACTIVITY")}</small>
              <h4>${escapeHTML(item.title || "กิจกรรม")}</h4>
              <p>
                ${escapeHTML(formatNewsDate(item.date))}
                ${item.description ? " · " + escapeHTML(item.description) : ""}
              </p>
            </div>

            <b>↗</b>

          </article>
        `;
      }).join("");
    }

    handleImageErrors(activityList);
    observeReveal(activityList.querySelectorAll(".reveal"));
  }

  // =========================================
  // MOBILE MENU
  // =========================================

  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");

  menuToggle?.addEventListener("click", () => {
    if (!navLinks) return;

    const isOpen = navLinks.classList.toggle("open");

    menuToggle.setAttribute(
      "aria-expanded",
      String(isOpen)
    );
  });

  navLinks?.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      menuToggle?.setAttribute("aria-expanded", "false");
    });
  });

  document.addEventListener("click", event => {
    if (!navLinks || !menuToggle) return;

    if (
      !navLinks.contains(event.target) &&
      !menuToggle.contains(event.target)
    ) {
      navLinks.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    }
  });

  observeReveal(document.querySelectorAll(".reveal"));

  // =========================================
  // ACTIVE NAV LINK
  // =========================================

  const sections = document.querySelectorAll("main section[id]");
  const navItems = document.querySelectorAll(".nav-link");

  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;

        navItems.forEach(link => {
          link.classList.toggle(
            "active",
            link.getAttribute("href") === "#" + entry.target.id
          );
        });
      });
    }, {
      rootMargin: "-35% 0px -55% 0px"
    });

    sections.forEach(section => {
      sectionObserver.observe(section);
    });
  }

  // =========================================
  // BACK TO TOP
  // =========================================

  const backTop = document.getElementById("backTop");

  window.addEventListener("scroll", () => {
    backTop?.classList.toggle(
      "show",
      window.scrollY > 450
    );
  }, { passive: true });

  backTop?.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  });

  // =========================================
  // THAI YEAR
  // =========================================

  const year = document.getElementById("year");

  if (year) {
    year.textContent = new Date().getFullYear() + 543;
  }

  // =========================================
  // FEEDBACK
  // =========================================

  function formatDate(iso) {
    const d = new Date(iso);
    return isNaN(d) ? "" : d.toLocaleDateString("th-TH", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  }

  function getFeedback() {
    const local = readStorage(STORE.feedback) || [];
    const fromData = Array.isArray(published.feedback)
      ? published.feedback
      : [];

    const seen = new Set();

    return [...local, ...fromData]
      .filter(item => item && item.id && !seen.has(item.id) && seen.add(item.id))
      .filter(isVisible)
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }

  function renderFeedback() {
    const list = document.getElementById("feedbackList");
    if (!list) return;

    const all = getFeedback();
    const total = document.getElementById("feedbackTotal");

    if (total) {
      total.textContent = all.length + " ความคิดเห็น";
    }

    list.innerHTML = all.length
      ? all.slice(0, 12).map(item => `
          <article class="wall-card">
            <div class="wall-top">
              <span class="category-pill">${escapeHTML(item.type || "ความคิดเห็น")}</span>
              <small>${escapeHTML(formatDate(item.date))}</small>
            </div>
            <p>${escapeHTML(item.message)}</p>
            <div class="wall-by">— นักเรียนไม่ประสงค์ออกนาม</div>
          </article>
        `).join("")
      : emptyMessage("ยังไม่มีความคิดเห็น มาเป็นคนแรกที่ส่งเสียงถึงสภานักเรียน");
  }

 const feedbackForm = document.getElementById("feedbackForm");

// กันกดรัว ๆ ต่อเครื่อง (ตัวกันจริงอยู่ที่ Firestore ด้านล่าง)
const DEVICE_MAX_PER_DAY = 1;
const DEVICE_COOLDOWN_MS =  24 * 60 * 60 * 1000;

function readDeviceLog() {
  const today = new Date().toISOString().slice(0, 10);
  let log;
  try { log = JSON.parse(localStorage.getItem("cksc_fb_log")) || {}; } catch { log = {}; }
  if (log.day !== today) log = { day: today, count: 0, last: 0 };
  return log;
}

function deviceBlockedReason() {
  const log = readDeviceLog();
  if (Date.now() - log.last < DEVICE_COOLDOWN_MS) return "กรุณารอสักครู่ก่อนส่งอีกครั้ง";
  if (log.count >= DEVICE_MAX_PER_DAY) return "วันนี้ส่งครบจำนวนแล้ว กรุณาลองใหม่พรุ่งนี้";
  return "";
}

function markDeviceSent() {
  const log = readDeviceLog();
  log.count++;
  log.last = Date.now();
  try { localStorage.setItem("cksc_fb_log", JSON.stringify(log)); } catch {}
}

feedbackForm?.addEventListener("submit", async event => {
  event.preventDefault();

  const form = event.currentTarget;
  const data = new FormData(form);
  const formMessage = document.getElementById("formMessage");
  const submitBtn = form.querySelector(".submit-button");
  const say = text => { if (formMessage) formMessage.textContent = text; };

  // ช่องดักบอท: ถ้ามีค่า แกล้งทำเป็นสำเร็จแต่ไม่ส่งจริง
  if (String(data.get("website") || "").trim()) {
    form.reset();
    say("ส่งความคิดเห็นเรียบร้อยแล้ว ขอบคุณที่ร่วมพัฒนาโรงเรียน");
    return;
  }

  const type = String(data.get("type") || "").trim();
  const message = String(data.get("message") || "").trim();

  if (!type || !message) {
    say("กรุณาเลือกหัวข้อและกรอกรายละเอียด");
    return;
  }

  const blocked = deviceBlockedReason();
  if (blocked) { say(blocked); return; }

  if (typeof window.CKSC_sendFeedback !== "function") {
    say("ระบบยังโหลดไม่เสร็จ กรุณาลองใหม่อีกครั้ง");
    return;
  }

  submitBtn && (submitBtn.disabled = true);
  say("กำลังส่ง...");

  try {
    await window.CKSC_sendFeedback({ type, message: message.slice(0, 500) });
    markDeviceSent();
    form.reset();
    say("ส่งความคิดเห็นเรียบร้อยแล้ว ขอบคุณที่ร่วมพัฒนาโรงเรียน");
    showToast("ส่งความคิดเห็นเรียบร้อย");
  } catch (error) {
    console.error("Feedback error:", error);
    say(
      error && error.message === "daily-limit"
        ? "วันนี้สภานักเรียนรับความคิดเห็นครบแล้ว กรุณาลองใหม่พรุ่งนี้"
        : "ส่งไม่สำเร็จ กรุณาลองใหม่อีกครั้ง"
    );
  } finally {
    submitBtn && (submitBtn.disabled = false);
  }
});

  renderFeedback();
  initHeroSlider();
  initCalendar();
}

/* ==============================
   HERO AUTO SLIDER
============================== */

function initHeroSlider() {
  const slides = document.querySelectorAll(".hero-slide");
  const dotsContainer = document.getElementById("heroDots");
  const counter = document.getElementById("heroCounter");

  if (!slides.length || !dotsContainer) return;

  let currentSlide = 0;
  let sliderInterval;

  dotsContainer.innerHTML = "";
  slides.forEach((slide, index) => {
    const dot = document.createElement("button");
    dot.className = "hero-dot";
    dot.type = "button";
    dot.setAttribute("aria-label", `ไปยังภาพที่ ${index + 1}`);

    dot.addEventListener("click", () => {
      showSlide(index);
      restartSlider();
    });

    dotsContainer.appendChild(dot);
  });

  const dots = dotsContainer.querySelectorAll(".hero-dot");

  function showSlide(index) {
    slides[currentSlide].classList.remove("active");
    if (dots[currentSlide]) dots[currentSlide].classList.remove("active");

    currentSlide = index;

    slides[currentSlide].classList.add("active");
    if (dots[currentSlide]) dots[currentSlide].classList.add("active");

    if (counter) {
      counter.textContent =
        `${String(currentSlide + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`;
    }
  }

  function nextSlide() {
    showSlide((currentSlide + 1) % slides.length);
  }

  function startSlider() {
    clearInterval(sliderInterval);
    sliderInterval = setInterval(nextSlide, 3000);
  }

  function restartSlider() {
    clearInterval(sliderInterval);
    startSlider();
  }

  showSlide(0);
  startSlider();
}

/* ==============================
   CKSC SCHOOL CALENDAR
============================== */

function initCalendar() {
  const DEFAULT_CALENDAR_EVENTS = {
    "2026-12-09": {
      activities: [
        {
          title: "กิจกรรมวันพ่อแห่งชาติ",
          description: "กิจกรรมพิเศษภายในโรงเรียน",
          location: "สนามหน้าเสาธง"
        }
      ]
    },
    "2026-12-15": {
      activities: [
        {
          title: "กิจกรรมประชุมสภานักเรียน",
          description: "การประชุมและวางแผนกิจกรรม",
          location: "ห้องประชุม"
        }
      ]
    },
    "2026-12-18": {
      activities: [
        {
          title: "กิจกรรมพิเศษของโรงเรียน",
          description: "รายละเอียดกิจกรรม",
          location: "หอประชุม"
        }
      ]
    }
  };

  function loadCalendarEvents() {
    // ข้อมูลจาก Firebase ที่ ckk.js ซิงก์ไว้ใน localStorage มาก่อนเสมอ
    try {
      const localCal = JSON.parse(localStorage.getItem("chakkham_calendar_events"));
      if (localCal && typeof localCal === "object" && !Array.isArray(localCal)) {
        return localCal;
      }
    } catch {}

    const remoteCal = window.CKSC_DATA?.calendarEvents;
    if (remoteCal && typeof remoteCal === "object" && !Array.isArray(remoteCal)) {
      return remoteCal;
    }

    return DEFAULT_CALENDAR_EVENTS;
  }

   const calendarEvents = loadCalendarEvents();

  // ---------- วันหยุด (ตั้งค่าที่หลังบ้าน แสดงเป็นจุดสีแดง) ----------
  function loadHolidays() {
    try {
      const s = JSON.parse(localStorage.getItem("cksc_settings_v1"));
      if (s?.holidays && typeof s.holidays === "object") return s.holidays;
    } catch {}
    return window.CKSC_DATA?.settings?.holidays || {};
  }

  function getHoliday(key) {
    return loadHolidays()[key] || "";
  }

  const calendarDays = document.getElementById("calendarDays");
  const calendarMonth = document.getElementById("calendarMonth");
  const selectedDate = document.getElementById("selectedDate");
  const selectedActivities = document.getElementById("selectedActivities");

  const thaiMonths = [
    "มกราคม", "กุมภาพันธ์", "มีนาคม",
    "เมษายน", "พฤษภาคม", "มิถุนายน",
    "กรกฎาคม", "สิงหาคม", "กันยายน",
    "ตุลาคม", "พฤศจิกายน", "ธันวาคม"
  ];

  let currentDate = new Date(2026, 11, 1);
  let activeDate = calendarEvents["2026-12-09"]
    ? "2026-12-09"
    : (Object.keys(calendarEvents).sort()[0] || "2026-12-09");

  function dateKey(year, month, day) {
    return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  }

  function renderCalendar() {
    if (!calendarDays || !calendarMonth) return;

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const firstDay = new Date(year, month, 1).getDay();
    const lastDate = new Date(year, month + 1, 0).getDate();

    calendarMonth.textContent = `${thaiMonths[month]} ${year + 543}`;
    calendarDays.innerHTML = "";

    for (let i = 0; i < firstDay; i++) {
      const empty = document.createElement("div");
      empty.className = "calendar-day empty";
      calendarDays.appendChild(empty);
    }

    for (let day = 1; day <= lastDate; day++) {
      const key = dateKey(year, month, day);
      const button = document.createElement("button");
      button.type = "button";
      button.className = "calendar-day";

      if (key === activeDate) {
        button.classList.add("selected");
      }

      const today = new Date();
      if (
        day === today.getDate() &&
        month === today.getMonth() &&
        year === today.getFullYear()
      ) {
        button.classList.add("today");
      }

      const number = document.createElement("span");
      number.textContent = day;
      button.appendChild(number);

           const event = calendarEvents[key];
      const hasEvent = event && Array.isArray(event.activities) && event.activities.length;
      const holiday = getHoliday(key);

      if (hasEvent || holiday) {
        const dots = document.createElement("span");
        dots.className = "calendar-dots";

        if (hasEvent) {
          const dot = document.createElement("span");
          dot.className = "calendar-event-dot";
          dots.appendChild(dot);
        }
        if (holiday) {
          const red = document.createElement("span");
          red.className = "calendar-holiday-dot";
          dots.appendChild(red);
          button.title = holiday;
        }
        button.appendChild(dots);
      }

      button.addEventListener("click", () => {
        activeDate = key;
        renderCalendar();
        renderSelectedDate();
      });

      calendarDays.appendChild(button);
    }
  }


  function renderSelectedDate() {
    if (!selectedDate || !selectedActivities) return;

    const [year, month, day] = activeDate.split("-").map(Number);
    selectedDate.textContent = `${day} ${thaiMonths[month - 1]} ${year + 543}`;

    const event = calendarEvents[activeDate];
    selectedActivities.innerHTML = "";

    const holiday = getHoliday(activeDate);
    if (holiday) {
      const hCard = document.createElement("div");
      hCard.className = "activity-card holiday-card";
      const hTitle = document.createElement("h4");
      hTitle.textContent = holiday;
      const hText = document.createElement("p");
      hText.textContent = "วันหยุด";
      hCard.append(hTitle, hText);
      selectedActivities.appendChild(hCard);
    }

    if (!event || !Array.isArray(event.activities)) return;

    event.activities.forEach(activity => {
      const card = document.createElement("div");
      card.className = "activity-card";

      const title = document.createElement("h4");
      title.textContent = activity.title;
      card.appendChild(title);

      if (activity.description) {
        const description = document.createElement("p");
        description.textContent = activity.description;
        card.appendChild(description);
      }

      if (activity.location) {
        const location = document.createElement("div");
        location.className = "activity-location";

        const icon = document.createElement("i");
        icon.className = "fa-solid fa-location-dot";

        const locationText = document.createElement("span");
        locationText.textContent = `สถานที่เข้าแถว: ${activity.location}`;

        location.append(icon, locationText);
        card.appendChild(location);
      }

      selectedActivities.appendChild(card);
    });
  }

  document.getElementById("prevMonth")?.addEventListener("click", () => {
    currentDate.setMonth(currentDate.getMonth() - 1);
    activeDate = dateKey(currentDate.getFullYear(), currentDate.getMonth(), 1);
    renderCalendar();
    renderSelectedDate();
  });

  document.getElementById("nextMonth")?.addEventListener("click", () => {
    currentDate.setMonth(currentDate.getMonth() + 1);
    activeDate = dateKey(currentDate.getFullYear(), currentDate.getMonth(), 1);
    renderCalendar();
    renderSelectedDate();
  });

  window.addEventListener("storage", e => {
    if (e.key === "chakkham_calendar_events") {
      const updated = JSON.parse(e.newValue || "{}");
      Object.keys(calendarEvents).forEach(k => delete calendarEvents[k]);
      Object.assign(calendarEvents, updated);
      renderCalendar();
      renderSelectedDate();
    }
  });

  renderCalendar();
  renderSelectedDate();
}




const { defineSecret } = require("firebase-functions/params");

const BOT_TOKEN = defineSecret("8732327586:AAFWiZKxUn98Kn6uNH2ud8Bzo9UvJfbiMnQ");
const CHAT_ID = defineSecret("-1005930708514");

exports.notifyFeedback = onDocumentCreated(
  {
    document: "feedback/{id}",
    secrets: [BOT_TOKEN, CHAT_ID],
    region: "asia-southeast1" // ต้องตรงกับตำแหน่งของ Firestore (ดูในหน้า Firestore Console)
  },
  async (event) => {
    const data = event.data && event.data.data();
    if (!data) return;

    const text =
      "📩 ความคิดเห็นใหม่ถึงสภานักเรียน\n" +
      "หัวข้อ: " + String(data.type || "-").slice(0, 60) + "\n\n" +
      String(data.message || "").slice(0, 500);

    const res = await fetch(
      "https://api.telegram.org/bot" + BOT_TOKEN.value() + "/sendMessage",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: CHAT_ID.value(), text })
      }
    );

    if (!res.ok) {
      console.error("Telegram error", res.status, await res.text());
    }
  }
);




