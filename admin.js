/* =========================================================
   CKSC ADMIN (รวมเข้ากับหน้าเว็บหลัก + เชื่อม Firebase)
   - กดปุ่ม [data-admin-open] ในหน้าบ้าน -> ล็อกอิน Firebase Auth -> เปิดหลังบ้านทับหน้าเว็บ
   - ใช้ Shadow DOM จึงไม่ชนกับ style.css ของหน้าบ้าน
   - ต้องมี admin.css และ ckk.js (window.CKSC_DB) อยู่ข้าง index.html
   - แก้ไขเก็บชั่วคราวใน localStorage แล้วกด "🚀 เผยแพร่" เพื่อส่งขึ้น Firestore
========================================================= */
(function () {
  "use strict";

  const HOST_CSS = `
    :host {
      --navy: #09172a; --navy2: #122947; --navy-soft: #1a365d; --navy-tint: rgba(9,23,42,.04);
      --gold: #d4af37; --gold-dark: #97741d; --gold-hover: #b89128;
      --gold-gradient: linear-gradient(135deg,#ebd082 0%,#c69f3b 100%);
      --gold-soft: rgba(212,175,55,.14); --gold-border: rgba(198,159,59,.32);
      --paper: #f6f8fb; --paper-warm: #f9f8f4; --white: #ffffff;
      --ink: #162232; --ink-secondary: #334155; --muted: #64748b; --subtle: #94a3b8;
      --line: #e2e8f0; --line-soft: #f1f5f9;
      --success-bg: #ecfdf5; --success-text: #059669; --success-border: #a7f3d0;
      --warning-bg: #fffbeb; --warning-text: #b45309; --warning-border: #fde68a;
      --danger-bg: #fef2f2; --danger-text: #dc2626; --danger-border: #fecaca;
      --info-bg: #eff6ff; --info-text: #1d4ed8; --info-border: #bfdbfe;
      --shadow-xs: 0 1px 2px rgba(9,23,42,.03); --shadow-sm: 0 2px 8px rgba(9,23,42,.04);
      --shadow-md: 0 8px 24px rgba(9,23,42,.07); --shadow-lg: 0 20px 50px rgba(9,23,42,.16);
      --shadow-gold: 0 6px 18px rgba(197,155,50,.28);
      --radius-xs: 4px; --radius-sm: 6px; --radius-md: 10px; --radius-lg: 14px; --radius-xl: 18px;
      --thai: 'Anuphan','Bai Jamjuree','IBM Plex Sans Thai',sans-serif;
      --eng: 'Manrope',sans-serif;
      --login-navy: #162b49; --login-bg-top: #f8f6f0; --login-bg-bottom: #eef2f6;
      --login-gold: #c69f3b; --login-gold-text: #97741d;
      --login-gold-grad: linear-gradient(135deg,#ebd082 0%,#c69f3b 100%);
      --login-gold-ring: rgba(198,159,59,.16); --login-ink: #1e293b; --login-muted: #64748b;
      --login-line: #e2e8f0; --login-font-eng: 'Manrope',sans-serif;

      font-family: var(--thai);
      font-size: 16px;
      line-height: 1.55;
      color: var(--ink);
      letter-spacing: normal;
      text-align: left;
      -webkit-font-smoothing: antialiased;
    }
    .admin-body { min-height: 100%; background: var(--paper); font-family: var(--thai); color: var(--ink); line-height: 1.55; }
    .hidden { display: none !important; }
  `;

  let host = null, root = null, wrap = null;
  let dirty = false;            // มีการแก้ไขที่ยังไม่ได้กดเผยแพร่
  let escapeHandler = null;
  let appBuilt = false;

  // ---------------------------------------------------------
  // HOST (Shadow DOM)
  // ---------------------------------------------------------
  function ensureHost() {
    if (host) return;
    host = document.createElement("div");
    host.id = "cksc-admin-host";
    host.style.cssText = "position:fixed;inset:0;z-index:99999;overflow-y:auto;display:none;background:#f6f8fb;";
    root = host.attachShadow({ mode: "open" });

    const css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = "admin.css";
    css.onerror = () => alert("โหลด admin.css ไม่สำเร็จ ตรวจสอบว่าไฟล์ admin.css อยู่โฟลเดอร์เดียวกับ index.html");
    root.appendChild(css);

    const base = document.createElement("style");
    base.textContent = HOST_CSS;
    root.appendChild(base);

    wrap = document.createElement("div");
    root.appendChild(wrap);
    document.body.appendChild(host);

    root.addEventListener("click", e => {
      const sb = root.getElementById("sidebar"), mm = root.getElementById("mobileMenu");
      if (sb && mm && !sb.contains(e.target) && !mm.contains(e.target)) sb.classList.remove("open");
    });
  }

  async function openAdmin() {
    ensureHost();
    host.style.display = "block";
    document.documentElement.style.overflow = "hidden";
    const db = window.CKSC_DB;
    if (!db) { alert("ระบบฐานข้อมูลยังโหลดไม่เสร็จ ลองใหม่อีกครั้ง"); closeAdmin(); return; }
    wrap.innerHTML = '<div style="padding:60px;text-align:center;color:#64748b">กำลังตรวจสอบสถานะ…</div>';
    await db.ready;
    if (db.user()) await enterApp(); else renderLogin();
  }

  async function enterApp() {
    wrap.innerHTML = '<div style="padding:60px;text-align:center;color:#64748b">กำลังโหลดข้อมูลจาก Firebase…</div>';
    try { await window.CKSC_DB.pullAdminToLocal(); }
    catch (err) {
      console.error(err);
      alert("ดึงข้อมูลจาก Firebase ไม่สำเร็จ (" + (err.code || err.message) + ")\nจะใช้ข้อมูลในเครื่องแทน");
    }
    dirty = false;
    startApp();
  }

  async function closeAdmin() {
    if (!host) return;
    if (appBuilt && dirty && !confirm("มีการแก้ไขที่ยังไม่ได้กดเผยแพร่ ถ้าปิดตอนนี้จะหายไป ต้องการปิดหรือไม่?")) return;
    host.style.display = "none";
    document.documentElement.style.overflow = "";
    if (appBuilt) {
      try { await window.CKSC_DB.pullPublicToLocal(); } catch {}   // ล้างฉบับร่างออกจากแคชหน้าบ้าน
      appBuilt = false;
      location.reload();
    }
  }

  async function logout() {
    if (!confirm("ต้องการออกจากระบบผู้ดูแลหรือไม่?")) return;
    dirty = false;
    try { await window.CKSC_DB.logout(); } catch {}
    await closeAdmin();
  }

  // ---------------------------------------------------------
  // LOGIN
  // ---------------------------------------------------------
  function renderLogin() {
    appBuilt = false;
    wrap.innerHTML = `
      <div class="auth-login-overlay" style="position:absolute">
        <section class="auth-login-card">
          <div class="auth-brand">
           
          </div>
          <div class="auth-heading">
            <small>ADMINCKK</small>
            <h1>เข้าสู่ระบบสำหรับสภานักเรียน</h1>
            <p>กรุณากรอกอีเมลและรหัสผ่านเพื่อเข้าใช้งาน</p>
          </div>
          <form id="adminLoginForm">
            <div class="auth-field">
              <label for="adminEmail">อีเมลผู้ดูแลระบบ</label>
              <div class="auth-input-wrap"><input type="email" id="adminEmail" placeholder="กรอกอีเมล" autocomplete="username" required></div>
            </div>
            <div class="auth-field">
              <label for="adminPassword">รหัสผ่าน</label>
              <div class="auth-input-wrap auth-password-wrap">
                <input type="password" id="adminPassword" placeholder="กรอกรหัสผ่าน" autocomplete="current-password" required>
                <button type="button" class="auth-show-password" id="toggleAdminPassword">แสดงรหัสผ่าน</button>
              </div>
            </div>
            <div class="auth-error" id="adminLoginError" role="alert"></div>
            <button type="submit" class="auth-submit">เข้าสู่ระบบ →</button>
            <button type="button" class="admin-secondary" id="loginCancel" style="width:100%;margin-top:10px">กลับหน้าเว็บ</button>
          </form>
          <div class="auth-footer"><span>CK</span> · CHAKKHAM STUDENT COUNCIL</div>
        </section>
      </div>`;

    const $ = id => root.getElementById(id);
    const email = $("adminEmail"), password = $("adminPassword"), error = $("adminLoginError");
    const fail = msg => { error.textContent = msg; error.classList.add("show"); };

    $("toggleAdminPassword").addEventListener("click", () => {
      const hidden = password.type === "password";
      password.type = hidden ? "text" : "password";
      $("toggleAdminPassword").textContent = hidden ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน";
    });
    $("loginCancel").addEventListener("click", closeAdmin);

    $("adminLoginForm").addEventListener("submit", async e => {
      e.preventDefault();
      const btn = root.querySelector(".auth-submit");
      btn.disabled = true;
      try {
        await window.CKSC_DB.login(email.value.trim(), password.value);
        await enterApp();
      } catch (err) {
        const bad = ["auth/invalid-credential", "auth/wrong-password", "auth/user-not-found", "auth/invalid-email"];
        fail(bad.includes(err.code) ? "อีเมลหรือรหัสผ่านไม่ถูกต้อง กรุณาลองอีกครั้ง"
          : err.code === "auth/too-many-requests" ? "ลองผิดหลายครั้งเกินไป รอสักครู่แล้วลองใหม่"
          : "เข้าสู่ระบบไม่สำเร็จ: " + (err.code || err.message));
        password.value = "";
        password.focus();
        btn.disabled = false;
      }
    });
    email.focus();
  }

  // ---------------------------------------------------------
  // SHELL
  // ---------------------------------------------------------
  const SHELL = `
  <div class="admin-body">
    <aside class="sidebar" id="sidebar">
      <div class="admin-brand">
        <span class="admin-mark">
  <img src="polo.png" alt="CKSC Logo">
</span>
        <span><b>CKSC ADMIN</b><small>Student Council</small></span>
      </div>
      <p class="sidebar-label">เมนูหลัก</p>
<nav class="side-nav">
  <button class="side-link active" data-page="overview"><span>🏠</span> ภาพรวมระบบ</button>
  <button class="side-link" data-page="news"><span>📰</span> ข่าวประชาสัมพันธ์</button>
   <button class="side-link" data-page="calendar"><span>🗓️</span> ปฏิทินกิจกรรม</button>
  <button class="side-link" data-page="assembly"><span>🚩</span> การเข้าแถว</button>
  <button class="side-link" data-page="feedback"><span>💌</span> ข้อเสนอแนะ<i id="feedbackNavCount">0</i></button>
  <button class="side-link" data-page="members"><span>👑</span> คณะกรรมการ</button>
  <button class="side-link" data-page="settings"><span>⚙️</span> ตั้งค่าระบบ</button>
</nav>
      <div class="sidebar-bottom">
     
      </div>
    </aside>

    <div class="admin-main">
      <header class="admin-topbar">
        <button class="mobile-menu" id="mobileMenu" type="button" aria-label="เมนู">☰</button>
        <div class="breadcrumb">CKSC<span>/</span><b id="breadcrumbCurrent">OVERVIEW</b></div>
        <div class="topbar-right">
          <span class="system-status"><i></i>ONLINE</span>
          <span class="top-date" id="todayLabel"></span>
          <button class="view-site" id="closeAdmin" type="button"> กลับหน้าเว็บ</button>
          <button class="admin-logout" id="adminLogout" type="button">ออกจากระบบ</button>
        </div>
      </header>

      <main class="admin-content">
        <div class="page-heading">
          <div>
            <p class="page-eyebrow">ADMINISTRATION</p>
            <h1 id="pageTitle"></h1>
            <p id="pageSubtitle"></p>
          </div>
          <div id="pageActions">
            <button type="button" class="admin-primary" id="mainAction"><span id="mainActionText">สร้างข่าวใหม่</span></button>
          </div>
        </div>

 
               <div id="overviewPage">

          <div class="stat-grid">
            <div class="stat-card"><div class="stat-top"><span>📰 ข่าวทั้งหมด</span><b>🌷</b></div><strong id="newsCount">00</strong><small>NEWS ✨</small></div>
            <div class="stat-card"><div class="stat-top"><span>🎀 กิจกรรม</span><b>🌸</b></div><strong id="activityCount">00</strong><small>ACTIVITIES 💗</small></div>
            <div class="stat-card"><div class="stat-top"><span>💌 ข้อเสนอแนะ</span><b>💝</b></div><strong id="feedbackCount">00</strong><small>FEEDBACK 🧸</small></div>
            <div class="stat-card"><div class="stat-top"><span>📝 ฉบับร่าง</span><b>🖋️</b></div><strong id="draftCount">00</strong><small>DRAFTS 🌟</small></div>
          </div>

          <div class="dashboard-grid">
            <section class="panel">
              <div class="panel-heading">
                <div><small>RECENT</small><h3>รายการล่าสุด</h3></div>
                <button type="button" class="text-action" data-go="news">ดูทั้งหมด</button>
              </div>
              <div class="recent-list" id="recentItems"></div>
            </section>

            <section class="panel quick-panel">
              <div class="panel-heading">
                <div><small>🌷 QUICK ACTIONS</small><h3>ทางลัด</h3></div>
              </div>
              <button type="button" data-action="news"><b>📰</b><span>สร้างข่าวใหม่</span></button>
              <button type="button" data-go="calendar"><b>🗓️</b><span>จัดการปฏิทิน</span></button>
              <button type="button" data-go="assembly"><b>🚩</b><span>การเข้าแถว</span></button>
              <button type="button" data-action="activity"><b>🎀</b><span>เพิ่มกิจกรรม</span></button>
              <button type="button" data-go="feedback"><b>💌</b><span>ดูข้อเสนอแนะ</span></button>
            </section>
          </div>

        </div>


               <!-- CALENDAR -->
        <div id="calendarPage" class="hidden">
          <div class="calendar-admin-grid">
            <section class="panel">
              <div class="panel-heading"><div><small>CALENDAR</small><h3 id="calFormTitle">เพิ่มกิจกรรมในปฏิทิน</h3></div></div>
              <div class="panel-body">
                <form class="cal-form" id="calForm">
                  <input type="hidden" id="calEditDate"><input type="hidden" id="calEditIndex">
                  <label for="calDate">วันที่</label>
                  <input type="date" id="calDate" required>
                  <label for="calTitle">ชื่อกิจกรรม</label>
                  <input type="text" id="calTitle" required>
                  <label for="calLocation">สถานที่เข้าแถว</label>
                  <input type="text" id="calLocation" placeholder="เช่น สนามหน้าเสาธง">
                  <label for="calDesc">รายละเอียด</label>
                  <textarea id="calDesc" rows="3"></textarea>
                  <div style="display:flex;gap:8px;margin-top:12px">
                    <button type="submit" class="admin-primary" id="calSubmitBtn">＋ บันทึกกิจกรรม</button>
                    <button type="button" class="admin-secondary hidden" id="calCancelEdit">ยกเลิก</button>
                  </div>
                </form>
              </div>
            </section>
            <section class="panel">
              <div class="panel-heading">
                <div><small>EVENTS</small><h3>กิจกรรมในปฏิทิน</h3></div>
                <div class="table-tools">
                  <input type="month" id="calFilterMonth" aria-label="กรองเดือน">
                  <button type="button" class="admin-secondary" id="calExportBtn">โค้ดปฏิทิน</button>
                </div>
              </div>
              <div class="panel-body"><div class="cal-events-list" id="calEventsList"></div></div>
            </section>
          </div>

          <!-- HOLIDAYS (อยู่นอก grid) -->
          <section class="panel" style="margin-top:20px">
            <div class="panel-heading"><div><small>HOLIDAYS</small><h3>วันหยุด (แสดงเป็นจุดสีแดงในปฏิทิน)</h3></div></div>
            <div class="panel-body">
              <form class="cal-form" id="holForm">
                <label for="holDate">วันที่</label>
                <input type="date" id="holDate" required>
                <label for="holName">ชื่อวันหยุด</label>
                <input type="text" id="holName" placeholder="เช่น วันมาฆบูชา" required>
                <div style="margin-top:12px">
                  <button type="submit" class="admin-primary">＋ เพิ่มวันหยุด</button>
                </div>
              </form>
              <div class="cal-events-list" id="holList" style="margin-top:18px"></div>
            </div>
          </section>
        </div>

                <!-- ASSEMBLY -->
        <div id="assemblyPage" class="hidden">
          <section class="panel">
            <div class="panel-heading">
              <div><small>ASSEMBLY</small><h3>วันนี้เข้าแถวที่ไหน</h3></div>
            </div>
            <div class="panel-body">
              <div class="cal-form">
                <label for="asmPlace">สถานที่เข้าแถว</label>
                <input type="text" id="asmPlace" placeholder="เช่น สนามหน้าเสาธง / โรงยิม">
                <label for="asmNote">หมายเหตุ (ไม่บังคับ)</label>
                <input type="text" id="asmNote" placeholder="เช่น ฝนตก เปลี่ยนเข้าแถวในอาคาร">
                <div style="margin-top:12px">
                  <button type="button" class="admin-primary" id="asmSaveBtn">บันทึก</button>
                </div>
              </div>
            </div>
          </section>
        </div>

        <!-- MANAGEMENT TABLE -->
        <div id="managementPage" class="hidden">
          <section class="panel table-panel">
            <div class="panel-heading">
              <div><small id="tableEyebrow"></small><h3 id="managementTitle"></h3></div>
              <div class="table-tools">
                <input type="search" id="tableSearch" placeholder="ค้นหา...">
                <button type="button" class="admin-secondary" id="exportButton">ส่งออก CSV</button>
              </div>
            </div>
            <div class="table-wrap"><table><thead id="managementHead"></thead><tbody id="managementRows"></tbody></table></div>
            <div class="table-footnote" id="tableFootnote"></div>
          </section>
        </div>
      </main>
    </div>

    <!-- EDITOR MODAL -->
    <div class="modal-backdrop hidden" id="editorModal">
      <div class="editor-modal">
        <div class="modal-heading">
          <div><small>EDITOR</small><h2 id="modalTitle"></h2></div>
          <button type="button" id="closeModal" aria-label="ปิด">×</button>
        </div>
        <form id="editorForm">
          <label for="itemTitle" id="lblTitle">หัวข้อ</label>
          <input id="itemTitle" name="title" type="text" required>

          <label for="itemCategory">หมวดหมู่</label>
          <select id="itemCategory" name="category">
            <option>ประชาสัมพันธ์</option><option>ประกาศ</option><option>กิจกรรม</option>
            <option>ข่าวสาร</option><option>จิตอาสา</option><option>พี่สภาปั้นพอร์ต</option>
          </select>

          <label for="itemDescription" id="lblDesc">รายละเอียด</label>
          <textarea id="itemDescription" name="description" rows="4" required></textarea>

          <label for="itemDate" id="lblDate">วันที่</label>
          <input id="itemDate" name="date" type="date">

          <div id="endDateWrap" class="hidden">
            <label for="itemEndDate">วันสิ้นสุดรับสมัคร <span style="color:#94a3b8;font-weight:400">(ไม่บังคับ)</span></label>
            <input id="itemEndDate" type="date">
          </div>

          <label for="itemLink" id="lblLink">ลิงก์ปลายทาง (ไม่บังคับ)</label>
          <input id="itemLink" name="link" type="text" placeholder="https://... หรือ #activities">

          <label id="lblImages">รูปภาพ (สูงสุด 10 รูป รูปแรก = รูปปก)</label>

          <div style="display:flex;gap:8px">
            <input id="itemImageUrl" type="text" placeholder="ลิงก์รูป หรือชื่อไฟล์ เช่น ckk69.jpeg">
            <button type="button" class="admin-secondary" id="addImageUrlBtn" style="white-space:nowrap">เพิ่ม</button>
          </div>
          <div class="upload-dropzone" style="margin-top:10px">
            <strong>หรืออัปโหลดรูปจากเครื่อง</strong>
            <small>ระบบย่อรูปให้อัตโนมัติ (Firestore จำกัด 1MB รวมทุกข่าว แนะนำใช้ลิงก์รูป)</small>
            <input id="itemImageFile" type="file" accept="image/*" multiple style="margin-top:8px">
          </div>
          <div id="imageList" style="display:flex;flex-wrap:wrap;gap:12px;margin-top:12px"></div>

          <label class="check-label"><input type="checkbox" id="publishNow" checked> เผยแพร่ทันที (ไม่ติ๊ก = ฉบับร่าง)</label>

          <div class="modal-actions">
            <button type="button" class="admin-secondary" id="cancelModal">ยกเลิก</button>
            <button type="submit" class="admin-primary">บันทึก</button>
          </div>
        </form>
      </div>
    </div>

    <!-- CALENDAR EXPORT MODAL -->
    <div class="modal-backdrop hidden" id="calExportModal">
      <div class="editor-modal">
        <div class="modal-heading">
          <div><small>EXPORT</small><h2>โค้ดปฏิทิน</h2></div>
          <button type="button" id="closeCalExport" aria-label="ปิด">×</button>
        </div>
        <label for="calExportCode">calendarEvents</label>
        <textarea id="calExportCode" rows="12" readonly></textarea>
        <div class="modal-actions">
          <button type="button" class="admin-secondary" id="closeCalExportBtn">ปิด</button>
          <button type="button" class="admin-primary" id="copyCalCodeBtn">คัดลอก</button>
        </div>
      </div>
    </div>

    <div class="toast" id="toast"></div>
  </div>`;

  function startApp() {
    wrap.innerHTML = SHELL;
    appBuilt = true;
    initApp();
  }
   
  // ---------------------------------------------------------
  // APP
  // ---------------------------------------------------------
  function initApp() {
    const $ = id => root.getElementById(id);
    const $$ = sel => root.querySelectorAll(sel);

    const pub = window.CKSC_DATA || {};
    const STORE = {
      news: "cksc_news_v1",
      activities: "cksc_activities_v1",
      feedback: "cksc_feedback_v1",
      calendar: "chakkham_calendar_events",
      settings: "cksc_settings_v1"
    };

    const seedNews = [
      { id: "n1", title: "ติดตามข่าวสารและประกาศจากสภานักเรียน", category: "ประชาสัมพันธ์", date: "2026-12-09", link: "", description: "พื้นที่สำหรับประชาสัมพันธ์ข้อมูลสำคัญและข่าวสารที่นักเรียนควรรู้", image: "", status: "published" },
      { id: "n2", title: "กิจกรรมและโครงการที่กำลังจะเกิดขึ้น", category: "กิจกรรม", date: "2026-12-05", link: "#activities", description: "อัปเดตกิจกรรมใหม่ ๆ ที่เปิดโอกาสให้นักเรียนเข้ามามีส่วนร่วม", image: "", status: "published" },
      { id: "n3", title: "ช่องทางติดต่อและเสนอความคิดเห็น", category: "ประกาศ", date: "2026-12-01", link: "#feedback", description: "นักเรียนสามารถส่งข้อเสนอแนะเพื่อร่วมพัฒนาโรงเรียนได้", image: "", status: "published" }
    ];
    const seedActivities = [
      { id: "a1", title: "กิจกรรมจากสภานักเรียน", category: "กิจกรรม", date: "เร็ว ๆ นี้", description: "รอติดตามรายละเอียดเร็ว ๆ นี้", image: "", status: "กำลังเตรียมการ" },
      { id: "a2", title: "โครงการเพื่อส่วนรวม", category: "จิตอาสา", date: "เร็ว ๆ นี้", description: "รอติดตามรายละเอียดเร็ว ๆ นี้", image: "", status: "กำลังเตรียมการ" },
      { id: "a3", title: "กิจกรรมเปิดรับอาสาสมัคร", category: "กิจกรรม", date: "เร็ว ๆ นี้", description: "รอติดตามรายละเอียดเร็ว ๆ นี้", image: "", status: "กำลังเตรียมการ" }
    ];
    const seedCalendar = {
      "2026-12-09": { activities: [{ title: "กิจกรรมหน้าเสาธงประจำวัน", description: "แจ้งข่าวสารประจำสัปดาห์จากสภานักเรียน", location: "สนามฟุตบอลโรงเรียน" }] }
    };

    const readArr = (key, fallback) => {
      try { const v = JSON.parse(localStorage.getItem(key)); return Array.isArray(v) ? v : fallback; }
      catch { return fallback; }
    };
    const readObj = (key, fallback) => {
      try { const v = JSON.parse(localStorage.getItem(key)); return v && typeof v === "object" && !Array.isArray(v) ? v : fallback; }
      catch { return fallback; }
    };

    let news = readArr(STORE.news, pub.news || seedNews);
    let activities = readArr(STORE.activities, pub.activities || seedActivities);
    let feedback = readArr(STORE.feedback, []);
    let calendarEvents = readObj(STORE.calendar, pub.calendarEvents || seedCalendar);
    let settings = readObj(STORE.settings, pub.settings || {});
    let currentPage = "overview", editingId = null, editorType = "news", editorImages = [];

    $("itemImageUrl").type = "text";

    const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    const isSafeUrl = url => !url || /^(https?:\/\/|\.{0,2}\/|data:image\/)/i.test(url.trim()) || /^[\w\-./]+\.(jpe?g|png|webp|gif)$/i.test(url.trim());

    const MAX_IMAGES = 10;
    const coverOf = x => x?.image || (Array.isArray(x?.images) ? x.images[0] : "") || "";

    const showDate = v => {
      const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v || ""));
      return m ? `${m[3]}/${m[2]}/${Number(m[1]) + 543}` : String(v || "");
    };

    const config = {
      overview: ["ภาพรวมระบบ", "พื้นที่จัดการข้อมูลและขับเคลื่อนกิจกรรมของสภานักเรียน", "OVERVIEW", null, "สร้างข่าวใหม่"],
      news: ["ข่าวประชาสัมพันธ์", "สร้าง แก้ไข และจัดการข่าวสารของสภานักเรียน", "NEWS MANAGER", "news", "สร้างข่าวใหม่"],
      calendar: ["ปฏิทินกิจกรรม", "จัดการตารางกิจกรรมประจำวันและสถานที่เข้าแถวของโรงเรียน", "CALENDAR", null, ""],
     assembly: ["การเข้าแถว", "กำหนดสถานที่เข้าแถวของวันนี้", "ASSEMBLY", null, ""],
      feedback: ["ข้อเสนอแนะ", "รับฟังความคิดเห็นและข้อเสนอแนะจากนักเรียน", "FEEDBACK", null, "ตรวจสอบรายการ"],
      members: ["คณะกรรมการ", "จัดการรายชื่อ ตำแหน่ง และข้อมูลคณะกรรมการ", "COUNCIL MEMBERS", "member", "เพิ่มกรรมการ"],
      settings: ["ตั้งค่าระบบ", "จัดการข้อมูลพื้นฐานและการตั้งค่าของเว็บไซต์", "SETTINGS", null, "บันทึกการตั้งค่า"]
    };

    const demo = {
      registrations: [{ name: "ตัวอย่างข้อมูลผู้สมัคร", detail: "กิจกรรมจิตอาสา", date: "08/12/2569", status: "รอตรวจสอบ" }, { name: "ตัวอย่างข้อมูลผู้สมัคร", detail: "กิจกรรมประจำเดือน", date: "07/12/2569", status: "ตรวจสอบแล้ว" }],
      members: [{ name: "ประธานสภานักเรียน", detail: "คณะกรรมการ", date: "ปีการศึกษา 2569", status: "ใช้งาน" }, { name: "ฝ่ายประชาสัมพันธ์", detail: "คณะกรรมการ", date: "ปีการศึกษา 2569", status: "ใช้งาน" }],
      settings: [{ name: "ชื่อเว็บไซต์", detail: "Chakkham Student Council", date: "—", status: "ตั้งค่าแล้ว" }, { name: "ปีการศึกษา", detail: "2569", date: "—", status: "ตั้งค่าแล้ว" }]
    };

    function toast(message) {
      const el = $("toast");
      if (!el) return;
      el.textContent = message;
      el.classList.add("show");
      clearTimeout(toast.t);
      toast.t = setTimeout(() => el.classList.remove("show"), 3200);
    }
    function dateNowISO() {
      const d = new Date();
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    }
    function save() {
      try {
        localStorage.setItem(STORE.news, JSON.stringify(news));
        localStorage.setItem(STORE.activities, JSON.stringify(activities));
        localStorage.setItem(STORE.feedback, JSON.stringify(feedback));
        localStorage.setItem(STORE.calendar, JSON.stringify(calendarEvents));
        localStorage.setItem(STORE.settings, JSON.stringify(settings));
        dirty = true;
        return true;
      } catch {
        toast("บันทึกไม่สำเร็จ พื้นที่เก็บข้อมูลเต็ม ลองลบข่าวเก่าที่มีรูป หรือใช้ลิงก์รูปแทนการอัปโหลด");
        return false;
      }
    }

    // ---------- รูปภาพ ----------
    function renderImageList() {
      const list = $("imageList");
      if (!list) return;
      if (!editorImages.length) {
        list.innerHTML = '<p style="margin:0;color:#64748b;font-size:.85rem;">ยังไม่มีรูปภาพ</p>';
        return;
      }
      list.innerHTML = editorImages.map((src, i) => `
        <div style="position:relative;width:96px;">
          <img src="${esc(src)}" alt="รูปที่ ${i + 1}" style="width:96px;height:72px;object-fit:cover;border-radius:8px;display:block;border:2px solid ${i === 0 ? "#d6b46a" : "transparent"};">
          <span style="display:block;font-size:11px;margin-top:3px;color:#64748b;">${i === 0 ? "รูปปก" : "รูปที่ " + (i + 1)}</span>
          <button type="button" data-img-remove="${i}" aria-label="ลบรูป" style="position:absolute;top:-6px;right:-6px;width:22px;height:22px;border:0;border-radius:50%;background:#dc2626;color:#fff;cursor:pointer;line-height:1;">×</button>
          ${i > 0 ? `<button type="button" data-img-cover="${i}" style="font-size:11px;border:0;background:none;color:#b8923f;cursor:pointer;padding:0;">ตั้งเป็นปก</button>` : ""}
        </div>`).join("");
    }
    function addImage(src) {
      src = String(src || "").trim();
      if (!src) return false;
      if (!isSafeUrl(src)) { toast("ลิงก์รูปไม่ถูกต้อง ใช้ https://... หรือชื่อไฟล์ เช่น ckk69.jpeg"); return false; }
      if (editorImages.length >= MAX_IMAGES) { toast(`เพิ่มรูปได้สูงสุด ${MAX_IMAGES} รูปต่อข่าว`); return false; }
      editorImages.push(src);
      renderImageList();
      return true;
    }
    // ย่อรูปให้เล็ก เพราะ Firestore จำกัด ~1MB ต่อเอกสาร
    function compressImageFile(file, max = 960, quality = 0.7) {
      return new Promise((resolve, reject) => {
        const url = URL.createObjectURL(file), img = new Image();
        img.onload = () => {
          const s = Math.min(1, max / Math.max(img.width, img.height));
          const c = document.createElement("canvas");
          c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
          const ctx = c.getContext("2d");
          ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height);
          ctx.drawImage(img, 0, 0, c.width, c.height);
          URL.revokeObjectURL(url);
          resolve(c.toDataURL("image/jpeg", quality));
        };
        img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("read")); };
        img.src = url;
      });
    }

    // ---------- แสดงผลหลัก ----------
    function updateStats() {
      const calTotal = Object.values(calendarEvents).reduce((sum, d) => sum + (d?.activities?.length || 0), 0);
      const drafts = [...news, ...activities].filter(x => x.status === "draft").length;
      $("newsCount").textContent = String(news.length).padStart(2, "0");
      $("activityCount").textContent = String(calTotal || activities.length).padStart(2, "0");
      $("feedbackCount").textContent = String(feedback.length).padStart(2, "0");
      $("draftCount").textContent = String(drafts).padStart(2, "0");
      $("feedbackNavCount").textContent = String(feedback.length);
      renderRecent();
    }
    function renderRecent() {
      const recentEl = $("recentItems");
      if (!recentEl) return;
      const items = [...news.map(x => ({ ...x, kind: "ข่าว" })), ...activities.map(x => ({ ...x, kind: "กิจกรรม" })), ...feedback.map(x => ({ ...x, title: x.type, kind: "ความคิดเห็น" }))].slice(0, 5);
      recentEl.innerHTML = items.length ? items.map(x => `<div class="recent-row"><span class="recent-icon">${x.kind === "ข่าว" ? "▤" : x.kind === "กิจกรรม" ? "✳" : "✉"}</span><div><b>${esc(x.title)}</b><small>${esc(x.kind)} · ${esc(showDate(x.date) || "รายการใหม่")}${coverOf(x) ? (x.images?.length > 1 ? ` · ${x.images.length} รูป` : " · มีรูปภาพ") : ""}${x.link ? " · มีลิงก์" : ""}</small></div><span class="status-pill ${x.status === "draft" ? "draft" : ""}">${x.status === "draft" ? "ฉบับร่าง" : "บันทึกแล้ว"}</span></div>`).join("") : '<p class="empty-cell">ยังไม่มีรายการ</p>';
    }

    function goToPage(page) {
      if (!config[page]) return;
      currentPage = page;
      $$(".side-link").forEach(b => b.classList.toggle("active", b.dataset.page === page));
      $("pageTitle").innerHTML = esc(config[page][0]) + "<span>.</span>";
      $("pageSubtitle").textContent = config[page][1];
      $("breadcrumbCurrent").textContent = config[page][2];
      $("mainActionText").textContent = config[page][4];
      $("mainAction").classList.toggle("hidden", !config[page][3] && page !== "overview");

       $("overviewPage").classList.toggle("hidden", page !== "overview");
      $("calendarPage").classList.toggle("hidden", page !== "calendar");
      $("assemblyPage").classList.toggle("hidden", page !== "assembly");
      $("managementPage").classList.toggle("hidden", ["overview", "calendar", "assembly"].includes(page));
      $("sidebar").classList.remove("open");

        if (page === "calendar") { renderCalList(); renderHolList(); }
      else if (page === "assembly") loadAssembly();
      else if (page !== "overview") renderTable();
      host.scrollTop = 0;
    }

    function renderTable() {
      const headers = ["ชื่อรายการ", "หมวดหมู่ / รายละเอียด", "วันที่", "สถานะ", "จัดการ"];
      let rows;
      if (currentPage === "news") rows = news.map(x => ({ ...x, name: x.title, detail: x.category }));
      else if (currentPage === "activities") rows = activities.map(x => ({ ...x, name: x.title, detail: x.category || "กิจกรรม" }));
      else if (currentPage === "feedback") rows = feedback.map(x => ({ ...x, name: x.type, detail: x.message, date: x.date ? new Date(x.date).toLocaleDateString("th-TH") : "—", status: x.status || "รายการใหม่" }));
      else rows = demo[currentPage] || [];
      $("managementTitle").textContent = config[currentPage][0];
      $("tableEyebrow").textContent = config[currentPage][2];
      $("managementHead").innerHTML = `<tr>${headers.map(h => `<th>${h}</th>`).join("")}</tr>`;
      const q = $("tableSearch").value.trim().toLowerCase();
      const filtered = rows.filter(x => [x.name, x.detail, showDate(x.date), x.status].join(" ").toLowerCase().includes(q));
      const canEdit = ["news", "activities"].includes(currentPage), canDelete = canEdit || currentPage === "feedback";
      $("managementRows").innerHTML = filtered.length ? filtered.map(x => {
        const state = x.status === "draft" ? "ฉบับร่าง" : esc(x.status || "บันทึกแล้ว");
        const cover = coverOf(x);
        const thumb = cover && isSafeUrl(cover) ? `<img src="${esc(cover)}" alt="" style="width:40px;height:40px;object-fit:cover;border-radius:6px;vertical-align:middle;margin-right:10px;">` : "";
        return `<tr><td>${thumb}${esc(x.name)}</td><td title="${esc(x.detail)}">${esc(String(x.detail || "").slice(0, 65))}${String(x.detail || "").length > 65 ? "…" : ""}</td><td>${esc(showDate(x.date) || "—")}</td><td><span class="status-pill ${x.status === "draft" ? "draft" : ""}">${state}</span></td><td><div class="row-actions">${canEdit ? `<button data-edit="${esc(x.id)}">แก้ไข</button>` : ""}${canDelete ? `<button class="danger" data-delete="${esc(x.id)}">ลบ</button>` : ""}</div></td></tr>`;
      }).join("") : '<tr><td colspan="5" class="empty-cell">ไม่พบข้อมูล</td></tr>';
      $("tableFootnote").textContent = currentPage === "feedback"
        ? "ข้อเสนอแนะจากนักเรียนทุกเครื่อง (ดึงจาก Firebase ตอนเข้าหลังบ้าน)"
        : "แก้ไขเสร็จแล้วกด “🚀 เผยแพร่” เพื่อส่งขึ้นเว็บ";
    }

    // ---------- ปฏิทิน ----------
    const thaiMonthsCal = ["มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน", "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"];

    function renderCalList() {
      const container = $("calEventsList");
      const filterVal = $("calFilterMonth").value || "";
      container.innerHTML = "";
      const dates = Object.keys(calendarEvents).filter(d => !filterVal || d.startsWith(filterVal)).sort();

      if (!dates.length) {
        container.innerHTML = `<p style="text-align:center;color:#64748b;padding:24px;">ยังไม่มีกิจกรรมในเดือนที่เลือก</p>`;
        return;
      }
      dates.forEach(dateKey => {
        const dayObj = calendarEvents[dateKey];
        if (!dayObj?.activities?.length) return;
        const [y, m, d] = dateKey.split("-").map(Number);
        const card = document.createElement("div");
        card.className = "cal-day-card";
        card.innerHTML = `<div class="cal-day-header"><span>📅 ${d} ${thaiMonthsCal[m - 1]} ${y + 543}</span><span>${dayObj.activities.length} รายการ</span></div>`;
        dayObj.activities.forEach((act, idx) => {
          const row = document.createElement("div");
          row.className = "cal-act-row";
          row.innerHTML = `
            <div class="cal-act-info">
              <h4>${esc(act.title)}</h4>
              ${act.description ? `<p>${esc(act.description)}</p>` : ""}
              ${act.location ? `<span class="cal-loc-badge">📍 สถานที่เข้าแถว: ${esc(act.location)}</span>` : ""}
            </div>
            <div class="cal-act-btns">
              <button type="button" data-cal-edit="${esc(dateKey)}" data-cal-idx="${idx}">แก้ไข</button>
              <button type="button" class="del" data-cal-del="${esc(dateKey)}" data-cal-idx="${idx}">ลบ</button>
            </div>`;
          card.appendChild(row);
        });
        container.appendChild(card);
      });
    }

    function resetCalForm() {
      $("calForm").reset();
      $("calEditDate").value = "";
      $("calEditIndex").value = "";
      $("calFormTitle").textContent = "เพิ่มกิจกรรมในปฏิทิน";
      $("calSubmitBtn").textContent = "＋ บันทึกกิจกรรม";
      $("calCancelEdit").classList.add("hidden");
    }

    $("calForm").addEventListener("submit", e => {
      e.preventDefault();
      const dateVal = $("calDate").value;
      const oldDate = $("calEditDate").value;
      const editIdx = $("calEditIndex").value;
      const newAct = { title: $("calTitle").value.trim(), description: $("calDesc").value.trim(), location: $("calLocation").value.trim() };
      if (!dateVal || !newAct.title) return;

      if (oldDate !== "" && editIdx !== "") {
        if (oldDate === dateVal) {
          calendarEvents[dateVal].activities[Number(editIdx)] = newAct;
        } else {
          calendarEvents[oldDate].activities.splice(Number(editIdx), 1);
          if (!calendarEvents[oldDate].activities.length) delete calendarEvents[oldDate];
          if (!calendarEvents[dateVal]) calendarEvents[dateVal] = { activities: [] };
          calendarEvents[dateVal].activities.push(newAct);
        }
        toast("อัปเดตกิจกรรมเรียบร้อยแล้ว (อย่าลืมกดเผยแพร่)");
      } else {
        if (!calendarEvents[dateVal]) calendarEvents[dateVal] = { activities: [] };
        calendarEvents[dateVal].activities.push(newAct);
        toast("เพิ่มกิจกรรมใหม่เรียบร้อยแล้ว (อย่าลืมกดเผยแพร่)");
      }
      save();
      resetCalForm();
      renderCalList();
      updateStats();
    });

    $("calEventsList").addEventListener("click", e => {
      const editBtn = e.target.closest("[data-cal-edit]");
      const delBtn = e.target.closest("[data-cal-del]");

      if (editBtn) {
        const dateKey = editBtn.dataset.calEdit, idx = Number(editBtn.dataset.calIdx);
        const act = calendarEvents[dateKey]?.activities?.[idx];
        if (!act) return;
        $("calEditDate").value = dateKey;
        $("calEditIndex").value = idx;
        $("calDate").value = dateKey;
        $("calTitle").value = act.title;
        $("calLocation").value = act.location || "";
        $("calDesc").value = act.description || "";
        $("calFormTitle").textContent = "แก้ไขกิจกรรม";
        $("calSubmitBtn").textContent = "บันทึกการแก้ไข";
        $("calCancelEdit").classList.remove("hidden");
        $("calTitle").focus();
      }
      if (delBtn && confirm("ยืนยันการลบกิจกรรมนี้?")) {
        const dateKey = delBtn.dataset.calDel, idx = Number(delBtn.dataset.calIdx);
        calendarEvents[dateKey].activities.splice(idx, 1);
        if (!calendarEvents[dateKey].activities.length) delete calendarEvents[dateKey];
        save();
        renderCalList();
        updateStats();
        toast("ลบกิจกรรมเรียบร้อยแล้ว (อย่าลืมกดเผยแพร่)");
      }
    });

    $("calCancelEdit").addEventListener("click", resetCalForm);
    $("calFilterMonth").addEventListener("change", renderCalList);
    
    
    // ---------- วันหยุด ----------
    function renderHolList() {
      const box = $("holList");
      const hol = settings.holidays || {};
      const dates = Object.keys(hol).sort();
      box.innerHTML = dates.length
        ? dates.map(d => {
            const [y, m, day] = d.split("-").map(Number);
            return `<div class="cal-act-row">
              <div class="cal-act-info">
                <h4>🔴 ${day} ${thaiMonthsCal[m - 1]} ${y + 543}</h4>
                <p>${esc(hol[d])}</p>
              </div>
              <div class="cal-act-btns">
                <button type="button" class="del" data-hol-del="${esc(d)}">ลบ</button>
              </div>
            </div>`;
          }).join("")
        : '<p style="text-align:center;color:#64748b;padding:16px;">ยังไม่มีวันหยุด</p>';
    }

    $("holForm").addEventListener("submit", e => {
      e.preventDefault();
      const date = $("holDate").value;
      const name = $("holName").value.trim();
      if (!date || !name) return;
      settings.holidays = { ...(settings.holidays || {}), [date]: name };
      if (save()) {
        $("holForm").reset();
        renderHolList();
        toast("เพิ่มวันหยุดแล้ว (อย่าลืมกดเผยแพร่)");
      }
    });

    $("holList").addEventListener("click", e => {
      const btn = e.target.closest("[data-hol-del]");
      if (!btn || !confirm("ลบวันหยุดนี้หรือไม่?")) return;
      const next = { ...(settings.holidays || {}) };
      delete next[btn.dataset.holDel];
      settings.holidays = next;
      if (save()) { renderHolList(); toast("ลบวันหยุดแล้ว (อย่าลืมกดเผยแพร่)"); }
    });


        // ---------- การเข้าแถว ----------
    function loadAssembly() {
      const a = settings.assembly || {};
      $("asmPlace").value = a.place || "";
      $("asmNote").value = a.note || "";
    }
    $("asmSaveBtn").addEventListener("click", () => {
      settings.assembly = {
        place: $("asmPlace").value.trim(),
        note: $("asmNote").value.trim(),
        updated: new Date().toISOString()
      };
      if (save()) toast("บันทึกที่เข้าแถวแล้ว (อย่าลืมกดเผยแพร่)");
    });

    $("calExportBtn").addEventListener("click", () => {
      $("calExportCode").value = `const calendarEvents = ${JSON.stringify(calendarEvents, null, 2)};`;
      $("calExportModal").classList.remove("hidden");
    });
    const closeCalExport = () => $("calExportModal").classList.add("hidden");
    $("closeCalExport").addEventListener("click", closeCalExport);
    $("closeCalExportBtn").addEventListener("click", closeCalExport);
    $("copyCalCodeBtn").addEventListener("click", () => {
      const box = $("calExportCode");
      box.select();
      navigator.clipboard?.writeText(box.value);
      toast("คัดลอกโค้ด calendarEvents แล้ว");
    });




    const PF_CAT = "พี่สภาปั้นพอร์ต";
    const gray = t => ` <span style="color:#94a3b8;font-weight:400">${t}</span>`;
    function applyCategoryMode() {
      const pf = $("itemCategory").value === PF_CAT && editorType === "news";
      $("lblTitle").textContent = pf ? "ชื่อประกาศ" : "หัวข้อ";
      $("itemTitle").placeholder = pf ? "เช่น การแข่งขันโครงงานวิทยาศาสตร์ระดับประเทศ" : "";
      $("lblImages").textContent = pf ? "รูปโปสเตอร์ (สูงสุด 10 รูป รูปแรก = รูปปก)" : "รูปภาพ (สูงสุด 10 รูป รูปแรก = รูปปก)";
      $("lblDesc").textContent = pf ? "รายละเอียดและคุณสมบัติ" : "รายละเอียด";
      $("itemDescription").placeholder = pf ? "รายละเอียดโครงการ คุณสมบัติผู้สมัคร และเงื่อนไข..." : "";
      $("lblDate").innerHTML = pf ? "วันเปิดรับสมัคร" + gray("(ไม่บังคับ)") : "วันที่";
      $("endDateWrap").classList.toggle("hidden", !pf);
      $("lblLink").innerHTML = pf ? "ลิงก์สมัคร / เว็บไซต์ต้นทาง" + gray("(ไม่บังคับ)") : "ลิงก์ปลายทาง (ไม่บังคับ)";
      $("itemLink").placeholder = pf ? "https://..." : "https://... หรือ #activities";
    }
    $("itemCategory").addEventListener("change", applyCategoryMode);





    // ---------- ฟอร์มเพิ่ม/แก้ไขข่าวและกิจกรรม ----------
    function openEditor(type, id = null) {
      if (type !== "news" && type !== "activity") { toast("ส่วนนี้เป็นข้อมูลตัวอย่าง ยังไม่ได้เชื่อมฐานข้อมูล"); return; }
      editorType = type; editingId = id;
      $("editorModal").classList.remove("hidden");
      $("modalTitle").textContent = (type === "news" ? "ข่าวประชาสัมพันธ์" : "กิจกรรม") + (id ? " · แก้ไข" : " · สร้างใหม่");
      const item = (type === "news" ? news : activities).find(x => x.id === id);
      $("itemTitle").value = item?.title || "";
      $("itemCategory").value = item?.category || (type === "news" ? "ประชาสัมพันธ์" : "กิจกรรม");
      $("itemDescription").value = item?.description || "";
      $("itemDate").value = /^\d{4}-\d{2}-\d{2}$/.test(item?.date || "") ? item.date : "";
      $("itemLink").value = item?.link || "";
      $("itemEndDate").value = /^\d{4}-\d{2}-\d{2}$/.test(item?.endDate || "") ? item.endDate : "";
      applyCategoryMode();
      $("publishNow").checked = item ? item.status !== "draft" : true;
      editorImages = Array.isArray(item?.images) && item.images.length ? [...item.images] : (item?.image ? [item.image] : []);
      $("itemImageUrl").value = "";
      $("itemImageFile").value = "";
      renderImageList();
      $("itemTitle").focus();
    }
    function closeEditor() {
      $("editorModal").classList.add("hidden");
      $("editorForm").reset();
      editingId = null;
      editorImages = [];
      renderImageList();
    }
    function addFromUrlInput() {
      const v = $("itemImageUrl").value.trim();
      if (!v) return true;
      if (addImage(v)) { $("itemImageUrl").value = ""; return true; }
      return false;
    }
    function submitEditor(event) {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      const collection = editorType === "news" ? news : activities;
      if (!addFromUrlInput()) return;

      const dateInput = $("itemDate").value;
      let link = $("itemLink").value.trim();
      if (link && !/^(https?:\/\/|#|\/|\.\/|\.\.\/)/i.test(link)) {
        if (/^[\w-]+(\.[\w-]+)+/.test(link)) link = "https://" + link;
        else { toast("ลิงก์ไม่ถูกต้อง ใช้ https://... หรือ #ชื่อส่วน เช่น #activities"); return; }
      }

      const old = collection.find(x => x.id === editingId);
      const item = {
        ...old,
        id: editingId || `${editorType[0]}${Date.now()}`,
        title: String(data.get("title")).trim(),
        category: String(data.get("category")),
        description: String(data.get("description")).trim(),
        image: editorImages[0] && !editorImages[0].startsWith("data:") ? editorImages[0] : "",
        images: [...editorImages],
        date: dateInput || old?.date || dateNowISO(),
        link,
        status: $("publishNow").checked ? (editorType === "news" ? "published" : "กำลังเปิดรับสมัคร") : "draft"
      };
      if (!item.title || !item.description) return;
      const backup = [...collection];
      if (editingId) { const i = collection.findIndex(x => x.id === editingId); if (i >= 0) collection[i] = item; }
      else collection.unshift(item);
      if (save()) { closeEditor(); updateStats(); if (currentPage !== "overview") renderTable(); toast("บันทึกแล้ว กด “🚀 เผยแพร่” เพื่อส่งขึ้นเว็บ"); }
      else { collection.length = 0; collection.push(...backup); }
    }

    $("addImageUrlBtn").addEventListener("click", addFromUrlInput);
    $("itemImageUrl").addEventListener("keydown", e => {
      if (e.key === "Enter") { e.preventDefault(); addFromUrlInput(); }
    });
    $("itemImageFile").addEventListener("change", async e => {
      const files = [...e.target.files];
      e.target.value = "";
      for (const file of files) {
        if (!file.type.startsWith("image/")) { toast("ข้ามไฟล์ที่ไม่ใช่รูปภาพ"); continue; }
        try { addImage(await compressImageFile(file)); }
        catch { toast(`เปิดรูป ${file.name} ไม่ได้ ลองใช้ไฟล์ JPG หรือ PNG`); }
      }
    });
    $("imageList").addEventListener("click", e => {
      const rm = e.target.closest("[data-img-remove]"), cv = e.target.closest("[data-img-cover]");
      if (rm) editorImages.splice(Number(rm.dataset.imgRemove), 1);
      else if (cv) { const [x] = editorImages.splice(Number(cv.dataset.imgCover), 1); editorImages.unshift(x); }
      else return;
      renderImageList();
    });

    // ---------- ปุ่มต่าง ๆ ----------
    $$(".side-link").forEach(b => b.addEventListener("click", () => goToPage(b.dataset.page)));
    $$("[data-go]").forEach(b => b.addEventListener("click", () => goToPage(b.dataset.go)));
    $$("[data-action]").forEach(b => b.addEventListener("click", () => openEditor(b.dataset.action)));
    $("mainAction").addEventListener("click", () => {
      const type = config[currentPage]?.[3];
      if (type === "news" || type === "activity") openEditor(type);
      else if (currentPage === "overview") openEditor("news");
      else if (currentPage === "feedback") toast("เลือกข้อเสนอแนะจากตารางเพื่อตรวจสอบ");
      else toast("ส่วนนี้เป็นข้อมูลตัวอย่าง ยังไม่ได้เชื่อมฐานข้อมูล");
    });
    $("editorForm").addEventListener("submit", submitEditor);
    $("closeModal").addEventListener("click", closeEditor);
    $("cancelModal").addEventListener("click", closeEditor);
    $("editorModal").addEventListener("click", e => { if (e.target === $("editorModal")) closeEditor(); });
    $("calExportModal").addEventListener("click", e => { if (e.target === $("calExportModal")) closeCalExport(); });
    escapeHandler = () => { closeEditor(); closeCalExport(); };

    $("managementRows").addEventListener("click", async e => {
      const edit = e.target.closest("[data-edit]"), del = e.target.closest("[data-delete]");
      if (edit) openEditor(currentPage === "news" ? "news" : "activity", edit.dataset.edit);
      if (del && confirm("ลบรายการนี้หรือไม่? ลบแล้วกู้คืนไม่ได้")) {
        const id = del.dataset.delete;
        if (currentPage === "feedback") {
          try { await window.CKSC_DB.deleteFeedback(id); }
          catch (err) { toast("ลบไม่สำเร็จ: " + (err.code || err.message)); return; }
          feedback = feedback.filter(x => x.id !== id);
        }
        else if (currentPage === "news") news = news.filter(x => x.id !== id);
        else activities = activities.filter(x => x.id !== id);
        if (save()) { updateStats(); renderTable(); toast("ลบรายการเรียบร้อยแล้ว"); }
      }
    });
    $("tableSearch").addEventListener("input", renderTable);

    $("mobileMenu").addEventListener("click", e => { e.stopPropagation(); $("sidebar").classList.toggle("open"); });
    $("closeAdmin").addEventListener("click", closeAdmin);
    $("adminLogout").addEventListener("click", logout);

    $("exportButton").addEventListener("click", () => {
      const src = currentPage === "news" ? news : currentPage === "activities" ? activities : currentPage === "feedback" ? feedback : demo[currentPage] || [];
      const rows = src.map(({ image, images, ...rest }) => rest);
      if (!rows.length) { toast("ไม่มีข้อมูลสำหรับส่งออก"); return; }
      const keys = Object.keys(rows[0]);
      const csv = [keys.join(","), ...rows.map(r => keys.map(k => `"${String(r[k] ?? "").replace(/"/g, '""')}"`).join(","))].join("\n");
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }));
      a.download = `chakkham-${currentPage}.csv`; a.click(); URL.revokeObjectURL(a.href);
    });

    // ---------- เผยแพร่ (Firebase) / สำรอง / นำเข้า ----------
    function buildDataJs() {
      const live = list => list.filter(x => x.status !== "draft");
      return "window.CKSC_DATA = " + JSON.stringify({
        updated: new Date().toISOString(),
        settings,
        news: live(news),
        activities: live(activities),
        calendarEvents
      }, null, 2) + ";\n";
    }

    function parseImportedPayload(rawText) {
      const text = String(rawText || "").trim();
      if (!text) throw new Error("empty");
      const json = text.replace(/^\uFEFF*/, "").replace(/^window\.CKSC_DATA\s*=\s*/i, "").replace(/;\s*$/, "").trim();
      const p = JSON.parse(json);
      if (!p || typeof p !== "object") throw new Error("invalid");
      const obj = v => v && typeof v === "object" && !Array.isArray(v) ? v : null;
      return {
        news: Array.isArray(p.news) ? p.news : null,
        activities: Array.isArray(p.activities) ? p.activities : null,
        settings: obj(p.settings),
        calendarEvents: obj(p.calendarEvents)
      };
    }

    function applyImportedData(payload) {
      let changed = false;
      if (payload.news) { news = payload.news; changed = true; }
      if (payload.activities) { activities = payload.activities; changed = true; }
      if (payload.settings) { settings = { ...settings, ...payload.settings }; changed = true; }
      if (payload.calendarEvents) { calendarEvents = payload.calendarEvents; changed = true; }
      if (!changed) { toast("ไฟล์ไม่มีข้อมูลที่ใช้งานได้"); return; }
      if (save()) {
        updateStats();
        if (currentPage === "calendar") renderCalList();
        else if (currentPage !== "overview") renderTable();
        toast("นำเข้าข้อมูลเรียบร้อยแล้ว (กดเผยแพร่เพื่อส่งขึ้นเว็บ)");
      }
    }

    const actions = $("pageActions");

    const publishBtn = document.createElement("button");
    publishBtn.type = "button"; publishBtn.className = "admin-secondary";
    publishBtn.textContent = "🚀 เผยแพร่";
    publishBtn.title = "ส่งข้อมูลขึ้น Firebase ให้ผู้เข้าชมเห็นทันที";
    publishBtn.addEventListener("click", async () => {
      publishBtn.disabled = true;
      try {
        await window.CKSC_DB.pushAll({ news, activities, calendarEvents, settings });
        dirty = false;
        toast("เผยแพร่เรียบร้อยแล้ว ผู้เข้าชมจะเห็นข้อมูลใหม่ทันที");
      } catch (err) {
        toast("เผยแพร่ไม่สำเร็จ: " + (err.code === "permission-denied" ? "ไม่มีสิทธิ์เขียน (ตรวจ Firestore rules)" : (err.message || err.code)));
      } finally { publishBtn.disabled = false; }
    });

    const backupBtn = document.createElement("button");
    backupBtn.type = "button"; backupBtn.className = "admin-secondary";
    backupBtn.textContent = "⬇ สำรองข้อมูล";
    backupBtn.addEventListener("click", () => {
      const text = buildDataJs();
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([text], { type: "text/javascript;charset=utf-8" }));
      a.download = "data.js"; a.click(); URL.revokeObjectURL(a.href);
      toast("ดาวน์โหลดไฟล์สำรองแล้ว");
    });

    const importBtn = document.createElement("button");
    importBtn.type = "button"; importBtn.className = "admin-secondary";
    importBtn.textContent = "⬆ นำเข้า data.js / JSON";

    const importInput = document.createElement("input");
    importInput.type = "file"; importInput.className = "hidden";
    importInput.accept = ".js,.json,application/javascript,application/json,text/javascript";

    const mainBtn = $("mainAction");
    [publishBtn, backupBtn, importBtn].forEach(b => { b.style.marginRight = "10px"; actions.insertBefore(b, mainBtn); });
    actions.appendChild(importInput);

    importBtn.addEventListener("click", () => { importInput.value = ""; importInput.click(); });
    importInput.addEventListener("change", async e => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const payload = parseImportedPayload(await file.text());
        if (!confirm("นำเข้าข้อมูลจากไฟล์นี้ทับข้อมูลปัจจุบันหรือไม่? (ต้องกดเผยแพร่อีกครั้งจึงจะขึ้นเว็บ)")) return;
        applyImportedData(payload);
      } catch {
        toast("อ่านไฟล์ไม่ได้ กรุณาตรวจสอบว่าเป็นไฟล์ data.js หรือ JSON ที่ถูกต้อง");
      }
    });

    $("todayLabel").textContent = new Intl.DateTimeFormat("th-TH", { day: "numeric", month: "short", year: "numeric" }).format(new Date());
    goToPage("overview");
    updateStats();
  }

  // ---------------------------------------------------------
  // เชื่อมปุ่มในหน้าบ้าน
  // ---------------------------------------------------------
  document.addEventListener("click", e => {
    const trigger = e.target.closest("[data-admin-open]");
    if (!trigger) return;
    e.preventDefault();
    openAdmin().catch(err => { console.error("[CKSC admin] open error:", err); alert("เปิดหลังบ้านไม่สำเร็จ: " + err.message); });
  });
  document.addEventListener("keydown", e => {
    if (e.key !== "Escape" || !host || host.style.display !== "block") return;
    if (appBuilt) escapeHandler?.(); else closeAdmin();
  });
  if (location.hash === "#admin") window.addEventListener("load", () => openAdmin());
})();






















(function () {
  "use strict";
  const PF_CAT = "พี่สภาปั้นพอร์ต";
  const INITIAL = 2;   // จำนวนข่าวที่โชว์ก่อนกด "ดูเพิ่มเติม" (แก้เลขนี้ได้)
  const MAX = 18;      // จำนวนข่าวสูงสุดที่โชว์เมื่อกดดูเพิ่มเติม

  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));

  function poster(title, tag) {
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 600'>
      <defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>
        <stop offset='0' stop-color='#183457'/><stop offset='1' stop-color='#091629'/>
      </linearGradient></defs>
      <rect width='800' height='600' fill='url(#g)'/>
      <text x='740' y='360' fill='#d6b46a' font-size='320' text-anchor='end' opacity='.14'>✳</text>
      <text x='60' y='90' fill='#d6b46a' font-family='sans-serif' font-size='22' letter-spacing='4'>${tag}</text>
      <rect x='60' y='440' width='70' height='4' fill='#d6b46a'/>
      <text x='60' y='510' fill='#ffffff' font-family='sans-serif' font-size='48' font-weight='700'>${title}</text>
    </svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  const SAMPLES = [
    {
      title: "เริ่มปั้นพอร์ตอย่างไรดี? 5 ขั้นตอนสำหรับมือใหม่",
      category: PF_CAT,
      date: "ตัวอย่าง",
      description: "ค้นหาสิ่งที่ชอบ เลือกกิจกรรม เก็บผลงานอย่างเป็นระบบ และเรียบเรียงให้พร้อมยื่นสมัคร พี่สภาจะมาแนะนำทีละขั้น",
      link: "#contact",
      image: poster("เริ่มปั้นพอร์ต 5 ขั้นตอน", "CKSC · PORTFOLIO GUIDE")
    },
    {
      title: "รวมค่ายและโครงการเปิดรับสมัคร สำหรับสร้างผลงาน",
      category: PF_CAT,
      date: "ตัวอย่าง",
      description: "ติดตามประกาศค่าย กิจกรรมของมหาวิทยาลัย และการแข่งขันที่เปิดรับสมัคร พร้อมวิธีนำไปใส่ในพอร์ตโฟลิโอ",
      link: "#feedback",
      image: poster("ค่าย · มหาวิทยาลัย · เวทีแข่งขัน", "CKSC · OPEN CALL")
    }
  ];

  function readNews() {
    try {
      const v = JSON.parse(localStorage.getItem("cksc_news_v1"));
      if (Array.isArray(v)) return v;
    } catch {}
    const d = window.CKSC_DATA && window.CKSC_DATA.news;
    return Array.isArray(d) ? d : [];
  }

  const visible = x => x && !["draft", "unpublished", "hidden"].includes(String(x.status || "").toLowerCase());

  const imagesOf = item => {
    const out = (Array.isArray(item.images) ? item.images : []).filter(Boolean);
    if (!out.length && item.image) out.push(item.image);
    return out;
  };

  const linkOf = item => {
    const s = String(item.link || "").trim();
    return /^(https?:\/\/|#|\/|\.\/|\.\.\/)/i.test(s) ? s : "";
  };

  const SHORT_MONTHS = ["ม.ค.","ก.พ.","มี.ค.","เม.ย.","พ.ค.","มิ.ย.","ก.ค.","ส.ค.","ก.ย.","ต.ค.","พ.ย.","ธ.ค."];
  function fmtDate(v) {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(v || ""));
    return m ? `${Number(m[3])} ${SHORT_MONTHS[Number(m[2]) - 1]} ${Number(m[1]) + 543}` : String(v || "");
  }

  let items = [];
  let expanded = false;

  function card(item, i) {
    const imgs = imagesOf(item);
    const image = imgs[0] || "";
    const extra = imgs.length - 1;
    const link = linkOf(item);
    const date = fmtDate(item.date);
    const external = /^https?:\/\//i.test(link);

    let open, close;
    if (extra > 0) {
      open = `<article class="news-card has-gallery" data-pf-index="${i}" role="button" tabindex="0">`;
      close = "</article>";
    } else if (link) {
      open = `<a class="news-card has-link" href="${esc(link)}"${external ? ' target="_blank" rel="noopener noreferrer"' : ""}>`;
      close = "</a>";
    } else {
      open = `<article class="news-card">`;
      close = "</article>";
    }
    const hint = extra > 0 ? "ดูรูปเพิ่มเติม" : (link ? "ดูรายละเอียด " : "");

    return `${open}
      ${image ? `<div class="news-cover">
        <img src="${esc(image)}" alt="${esc(item.title)}" loading="lazy">
        <span class="cover-type">พี่สภาปั้นพอร์ต</span>
        <span class="cover-date">${esc(date)}</span>
      </div>` : ""}
      <div class="news-body">
        <div class="news-meta">
          <span class="category-pill">${esc(item.category || PF_CAT)}</span>
          <span>${esc(date)}</span>
        </div>
        <h3>${esc(item.title)}</h3>
        <p>${esc(item.description || "")}</p>
        ${hint ? `<span class="news-link-hint">${extra > 0 ? `<span class="news-photo-count">+${extra} รูป</span>` : ""}${hint}</span>` : ""}
      </div>
    ${close}`;
  }

  function render() {
    const grid = document.getElementById("portfolioGrid");
    if (!grid) return;

    const real = readNews().filter(n => n.category === PF_CAT && visible(n));
    items = (real.length ? real : SAMPLES).slice(0, MAX);

    const shown = expanded ? items : items.slice(0, INITIAL);
    grid.innerHTML = shown.map((item, i) => card(item, i)).join("");

    grid.querySelectorAll("img").forEach(img =>
      img.addEventListener("error", () => (img.closest(".news-cover") || img).remove(), { once: true }));

    const btn = document.getElementById("pfMore");
    if (btn) {
      btn.hidden = items.length <= INITIAL;   // มีข่าวเกินที่โชว์ ปุ่มถึงจะขึ้น
      btn.classList.toggle("open", expanded);
      const t = document.getElementById("pfMoreText");
      if (t) t.textContent = expanded ? "ย่อกลับ" : "ดูเพิ่มเติม";
    }
  }

  function bind() {
    const grid = document.getElementById("portfolioGrid");
    const btn = document.getElementById("pfMore");

    btn?.addEventListener("click", () => { expanded = !expanded; render(); });

    if (!grid) return;
    const open = card => {
      if (typeof window.CKSC_openNews === "function")
        window.CKSC_openNews(items[Number(card.dataset.pfIndex)], card);
    };
    grid.addEventListener("click", e => {
      const c = e.target.closest("[data-pf-index]");
      if (c) open(c);
    });
    grid.addEventListener("keydown", e => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const c = e.target.closest("[data-pf-index]");
      if (!c) return;
      e.preventDefault();
      open(c);
    });
  }

  // ตัวหนังสือขยับ: พิมพ์ทีละตัว -> ค้าง -> ลบ -> วนซ้ำ
  function typing() {
    const el = document.getElementById("pfTyping");
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const text = el.textContent.trim();
    const chars = window.Intl && Intl.Segmenter
      ? [...new Intl.Segmenter("th", { granularity: "grapheme" }).segment(text)].map(s => s.segment)
      : Array.from(text);

    let i = 0, dir = 1;
    el.textContent = "";
    (function tick() {
      i += dir;
      el.textContent = chars.slice(0, i).join("");
      let delay = dir > 0 ? 130 : 60;
      if (i >= chars.length) { dir = -1; delay = 2600; }
      else if (i <= 0) { dir = 1; delay = 500; }
      setTimeout(tick, delay);
    })();
  }

  function init() { render(); bind(); typing(); }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
  window.addEventListener("load", () => setTimeout(render, 800));
  window.addEventListener("cksc:data", render);
})();
  function rangeText(item) {
    const s = fmtDate(item.date), e = fmtDate(item.endDate);
    if (item.endDate && item.date && s !== "ตัวอย่าง") return `รับสมัคร ${s} – ${e}`;
    if (item.endDate) return `ปิดรับสมัคร ${e}`;
    return s;
  }
  
