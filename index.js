  /* ── LOGIN SYSTEM ── */
  const USERS = {
    'Adrian':   { password: 'pass123', fullName: 'Adrian Marques',             initials: 'AM' },
    'Gerald':   { password: 'pass123', fullName: 'Gerald Young',               initials: 'GY' },
    'Jonathan': { password: 'pass123', fullName: 'Jonathan Rafael',            initials: 'JR' },
    'Thomson':  { password: 'pass123', fullName: 'Thomson Keinnencaro Winata', initials: 'TKW' },
    'Alfaz':    { password: 'pass123', fullName: 'Mohamad Alfaz Bhuiyan',      initials: 'MAB' },
  };

  // Kredensial admin — harus sama dengan ADMIN_USERS di admin.html (Admin Dashboard)
  const ADMIN_CREDENTIALS = { username: 'admin', password: 'admin123' };
  const ADMIN_DASHBOARD_URL = 'admin.html';

  let currentUser = null;
  let userBooked = false;
  let userQueueNum = 'A-12';

  // Booking state
  let selectedDoc = { name: 'Dr. Siti Rahayu', spec: 'Umum' };
  let selectedDate = null;
  let selectedTime = null;

  function fillLogin(user, pass) {
    document.getElementById('loginUsername').value = user;
    document.getElementById('loginPassword').value = pass;
    document.getElementById('loginUsername').focus();
  }

  function doLogin() {
    const uInput = document.getElementById('loginUsername').value.trim();
    const pInput = document.getElementById('loginPassword').value;
    const err = document.getElementById('loginError');
    err.classList.remove('show');

    // Login sebagai Admin -> arahkan ke Admin Dashboard (admin.html)
    if (uInput.toLowerCase() === ADMIN_CREDENTIALS.username && pInput === ADMIN_CREDENTIALS.password) {
      window.location.href = ADMIN_DASHBOARD_URL;
      return;
    }

    const user = USERS[uInput];
    if (user && user.password === pInput) {
      currentUser = { username: uInput, ...user };
      document.getElementById('loginPage').classList.add('hidden');
      applyUserState();
    } else {
      err.classList.add('show');
      document.getElementById('loginUsername').classList.add('error');
      document.getElementById('loginPassword').classList.add('error');
      setTimeout(() => {
        document.getElementById('loginUsername').classList.remove('error');
        document.getElementById('loginPassword').classList.remove('error');
      }, 1000);
    }
  }

  function doLogout() {
    currentUser = null;
    userBooked = false;
    document.getElementById('loginPage').classList.remove('hidden');
    document.getElementById('userChip').classList.remove('visible');
    document.getElementById('navCta').style.display = '';
    document.getElementById('loginUsername').value = '';
    document.getElementById('loginPassword').value = '';
    document.getElementById('loginError').classList.remove('show');
    // reset confirm panel
    document.getElementById('confirmPatientName').textContent = '—';
    document.getElementById('confirmBtn').textContent = '✓ Konfirmasi Booking';
    document.getElementById('confirmBtn').style.background = '';
    document.getElementById('confirmBtn').style.pointerEvents = '';
    document.getElementById('waitFeedback').style.display = 'none';
    // reset live queue
    renderInitialQueue();
    // reset booking state
    selectedDoc = { name: 'Dr. Siti Rahayu', spec: 'Umum' };
    selectedDate = null;
    selectedTime = null;
    userQueueNum = 'A-12';
    switchTab(0);
  }

  function applyUserState() {
    if (!currentUser) return;
    document.getElementById('userChipAvatar').textContent = currentUser.initials;
    document.getElementById('userChipName').textContent = currentUser.fullName;
    document.getElementById('userChip').classList.add('visible');
    document.getElementById('navCta').style.display = 'none';
    document.getElementById('confirmPatientName').innerHTML = '<strong>' + currentUser.fullName + '</strong>';
  }

  // Enter key support
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !document.getElementById('loginPage').classList.contains('hidden')) {
      doLogin();
    }
  });

  /* ── BOOKING FLOW ── */
  function switchTab(idx) {
    document.querySelectorAll('.step-tab').forEach((t, i) => t.classList.toggle('active', i === idx));
    document.querySelectorAll('.mockup-panel').forEach((p, i) => p.classList.toggle('active', i === idx));
    if (idx === 2 && currentUser) {
      document.getElementById('confirmPatientName').innerHTML = '<strong>' + currentUser.fullName + '</strong>';
    }
  }

  function selectDoc(el) {
    document.querySelectorAll('.doc-card').forEach(d => d.classList.remove('selected'));
    el.classList.add('selected');
    selectedDoc = { name: el.dataset.name, spec: el.dataset.spec };
    // Switch live queue monitor to show the selected doctor's queue immediately
    switchLiveQueueDoctor(selectedDoc.name);
    // Reassign queue number based on selected doctor
    assignUserQueueNum();
  }

  function goToSchedule() {
    // Update schedule header label
    document.getElementById('scheduleDocLabel').textContent = selectedDoc.name;
    // Build date grid (today + next 7 days)
    buildDateGrid();
    // Build time grid
    buildTimeGrid();
    switchTab(2);
  }

  const DAY_NAMES = ['Min','Sen','Sel','Rab','Kam','Jum','Sab'];
  const MONTH_NAMES = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agt','Sep','Okt','Nov','Des'];

  function buildDateGrid() {
    const grid = document.getElementById('dateGrid');
    grid.innerHTML = '';
    const today = new Date();
    for (let i = 0; i < 8; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      const dayName = DAY_NAMES[d.getDay()];
      const dateLabel = d.getDate() + ' ' + MONTH_NAMES[d.getMonth()];
      const btn = document.createElement('div');
      btn.className = 'date-btn' + (i === 0 ? ' selected' : '');
      btn.innerHTML = `<span class="db-day">${dayName}</span>${dateLabel}`;
      btn.dataset.date = formatDateFull(d);
      if (i === 0 && !selectedDate) selectedDate = btn.dataset.date;
      btn.onclick = () => selectDateBtn(btn);
      grid.appendChild(btn);
    }
    if (!selectedDate) selectedDate = document.querySelector('.date-btn.selected')?.dataset.date;
  }

  function formatDateFull(d) {
    return DAY_NAMES[d.getDay()] + ', ' + d.getDate() + ' ' + MONTH_NAMES[d.getMonth()] + ' ' + d.getFullYear();
  }

  function selectDateBtn(el) {
    document.querySelectorAll('.date-btn').forEach(b => b.classList.remove('selected'));
    el.classList.add('selected');
    selectedDate = el.dataset.date;
  }

  const ALL_TIMES = ['08:00','08:30','09:00','09:30','10:00','10:30','13:00','13:30','14:00','14:30','15:00','15:30'];
  const FULL_TIMES = ['08:00','08:30','13:30']; // slots that are already full

  function buildTimeGrid() {
    const grid = document.getElementById('timeGrid');
    grid.innerHTML = '';
    selectedTime = null;
    ALL_TIMES.forEach((t, i) => {
      const isFull = FULL_TIMES.includes(t);
      const btn = document.createElement('div');
      btn.className = 'time-btn' + (isFull ? ' full' : '');
      btn.textContent = t;
      if (!isFull) {
        btn.onclick = () => selectTime(btn);
        if (t === '09:00' && !selectedTime) {
          btn.classList.add('selected');
          selectedTime = t;
        }
      }
      grid.appendChild(btn);
    });
  }

  function selectTime(el) {
    if (el.classList.contains('full')) return;
    document.querySelectorAll('.time-btn').forEach(t => t.classList.remove('selected'));
    el.classList.add('selected');
    selectedTime = el.textContent;
  }

  function goToConfirm() {
    const selDate = document.querySelector('.date-btn.selected');
    const selTime = document.querySelector('.time-btn.selected');
    if (!selDate) { alert('Silakan pilih tanggal terlebih dahulu.'); return; }
    if (!selTime) { alert('Silakan pilih jam terlebih dahulu.'); return; }
    selectedDate = selDate.dataset.date;
    selectedTime = selTime.textContent;

    // Assign queue number based on selected doctor
    assignUserQueueNum();

    // Fill confirmation card
    document.getElementById('confirmDocName').textContent = selectedDoc.name;
    document.getElementById('confirmSpec').textContent = selectedDoc.spec;
    document.getElementById('confirmDate').textContent = selectedDate;
    document.getElementById('confirmTime').textContent = selectedTime + ' WIB';
    document.getElementById('confirmQueueNum').textContent = userQueueNum;
    if (currentUser) {
      document.getElementById('confirmPatientName').innerHTML = '<strong>' + currentUser.fullName + '</strong>';
    }
    // Update live queue monitor to reflect booked doctor
    switchLiveQueueDoctor(selectedDoc.name);

    // Hide wait feedback until confirmed
    document.getElementById('waitFeedback').style.display = 'none';
    document.getElementById('confirmBtn').textContent = '✓ Konfirmasi Booking';
    document.getElementById('confirmBtn').style.background = '';
    document.getElementById('confirmBtn').style.pointerEvents = '';

    switchTab(3);
  }

  function confirmBooking() {
    const btn = document.getElementById('confirmBtn');
    btn.textContent = '✓ Booking Dikonfirmasi!';
    btn.style.background = 'var(--teal-400)';
    btn.style.pointerEvents = 'none';
    userBooked = true;
    notifNextUpFired = false;
    notifTurnFired   = false;

    // Estimate wait time based on queue position in the selected doctor's queue
    const q = DOCTOR_QUEUES[selectedDoc.name];
    const idx = doctorIdx[selectedDoc.name];
    const userNum = parseInt(userQueueNum.split('-')[1]);
    const servingNum = parseInt(q.patients[idx].num.split('-')[1]);
    const aheadCount = Math.max(0, userNum - servingNum - 1);
    const estimateMnt = aheadCount * 10; // 10 menit per antrian

    const estimateStr = estimateMnt < 60 ? estimateMnt + ' menit' :
      Math.floor(estimateMnt/60) + ' jam ' + (estimateMnt%60 > 0 ? (estimateMnt%60) + ' menit' : '');

    // Show wait feedback
    const wf = document.getElementById('waitFeedback');
    document.getElementById('waitFeedbackText').textContent =
      'Anda berada di posisi ke-' + (aheadCount + 1) + ' dalam antrian. ' +
      'Estimasi menunggu sekitar ' + estimateStr + ' sebelum dipanggil.';
    wf.style.display = 'block';

    // Toast notification
    const userName = currentUser ? currentUser.fullName : 'Anda';
    document.getElementById('toastMessage').textContent =
      'Halo ' + userName + '! Nomor antrian Anda telah ditetapkan. Pantau posisi di Live Queue.';
    document.getElementById('toastQueueNum').textContent = userQueueNum;
    const toast = document.getElementById('bookingToast');
    toast.classList.add('show');

    // Inject into live queue
    setTimeout(() => injectUserIntoLiveQueue(), 400);
    setTimeout(() => { toast.classList.remove('show'); }, 5000);

    // Simpan booking appointment
    const appointmentData = {
      queue: userQueueNum,
      clinic: selectedKlinikName || 'Klinik MedQueue',
      doctor: selectedDoc.name,
      date: selectedDate || 'Hari ini',
      time: selectedTime || '-',
      patient: currentUser ? currentUser.fullName : 'Pasien'
    };

    try {
      const oldAppointments = JSON.parse(localStorage.getItem('medqueueAppointments') || '[]');
      oldAppointments.unshift(appointmentData);
      localStorage.setItem('medqueueAppointments', JSON.stringify(oldAppointments));
    } catch (e) {
      // localStorage tidak tersedia (mis. preview sandbox) — lanjutkan tanpa menyimpan riwayat
    }

    renderAppointments();

    // Show reminder notif segera setelah booking
    document.getElementById('notifReminderMsg').textContent =
      'Nomor antrian ' + userQueueNum + ' untuk ' + selectedDoc.name +
      '. Estimasi tunggu ±' + estimateStr + '. Pantau posisi di Live Queue.';
    setTimeout(() => showNotif('notifReminderToast', 8000), 1200);
  }

  
/* ── APPOINTMENT STORAGE ── */
function renderAppointments() {
  const wrap = document.getElementById('appointmentList');
  const section = document.getElementById('appointmentHistory');
  if (!wrap || !section) return;

  let data = [];
  try {
    data = JSON.parse(localStorage.getItem('medqueueAppointments') || '[]');
  } catch (e) {
    // localStorage tidak tersedia (mis. preview sandbox) — anggap belum ada riwayat
  }

  if (data.length === 0) {
    section.style.display = 'none';
    return;
  }

  section.style.display = 'block';

  wrap.innerHTML = data.map(item => `
    <div style="background:#fff;border:1px solid #E2E8F0;border-radius:20px;padding:20px;box-shadow:0 8px 24px rgba(0,0,0,0.05);">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
        <div style="font-size:14px;font-weight:800;color:#2563EB;">${item.queue}</div>
        <div style="background:#DCFCE7;color:#166534;padding:4px 10px;border-radius:999px;font-size:11px;font-weight:700;">
          Confirmed
        </div>
      </div>

      <div style="font-size:16px;font-weight:800;color:#0F172A;margin-bottom:6px;">
        ${item.clinic}
      </div>

      <div style="font-size:13px;color:#475569;line-height:1.7;">
        👨‍⚕️ ${item.doctor}<br>
        📅 ${item.date}<br>
        ⏰ ${item.time}<br>
        👤 ${item.patient}
      </div>
    </div>
  `).join('');
}


/* ── QUEUE NOTIFICATIONS ── */
  function closeNotif(id) {
    document.getElementById(id).classList.remove('show');
  }

  function showNotif(id, duration) {
    const el = document.getElementById(id);
    el.classList.add('show');
    setTimeout(() => el.classList.remove('show'), duration || 8000);
  }

  // Flags agar notif tidak muncul berkali-kali
  let notifNextUpFired = false;
  let notifTurnFired = false;

  /**
   * Dipanggil setiap kali advanceQueue() berjalan.
   * Cek posisi antrian user relatif ke nomor yang sedang dilayani.
   *  - selisih 1 (antrian tepat di depan user) → notif "Sebentar Lagi"
   *  - selisih 0 (nomor user sedang dilayani)  → notif "Giliran Anda"
   */
  function checkLiveQueueNotifications() {
    if (!userBooked || !currentUser || !selectedDoc) return;

    const docName = selectedDoc.name;
    const q = DOCTOR_QUEUES[docName];
    if (!q) return;

    const idx = doctorIdx[docName];
    const servingNum = parseInt(q.patients[idx].num.split('-')[1]);
    const userNum    = parseInt(userQueueNum.split('-')[1]);
    const gap = userNum - servingNum; // berapa antrian lagi sebelum giliran user

    // gap == 1  → antrian tepat sebelum user sedang dilayani
    if (gap === 1 && !notifNextUpFired) {
      notifNextUpFired = true;
      document.getElementById('notifNextUpMsg').textContent =
        'Nomor ' + q.patients[idx].num + ' sedang dilayani oleh ' + docName +
        '. Nomor Anda (' + userQueueNum + ') adalah berikutnya — segera bersiap!';
      showNotif('notifNextUpToast', 12000);
    }

    // gap == 0  → nomor user sekarang yang dipanggil
    if (gap === 0 && !notifTurnFired) {
      notifTurnFired = true;
      closeNotif('notifNextUpToast'); // tutup notif "sebentar lagi" jika masih terbuka
      document.getElementById('notifTurnMsg').textContent =
        'Nomor antrian ' + userQueueNum + ' dipanggil untuk ' + docName +
        '. Segera menuju ruang periksa!';
      showNotif('notifTurnToast', 15000);
      triggerUserTurn();
    }
  }

  function triggerUserTurn() {
    if (!currentUser || !userBooked || !selectedDoc) return;
    const q = DOCTOR_QUEUES[selectedDoc.name];
    const idx = doctorIdx[selectedDoc.name];
    // Force user's queue number as currently serving
    document.getElementById('liveCurrentNum').textContent = userQueueNum;
    document.getElementById('liveCurrentName').textContent = currentUser.fullName;
    // Remove user from waiting list and show remaining queue
    const waiting = q.patients.filter(p => p.name !== currentUser.fullName).slice(idx + 1, idx + 4);
    renderWaitingList(waiting, null, q.spec);
  }

  /* ── SCROLL REVEAL ── */
  const reveals = document.querySelectorAll('.reveal');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((e, i) => {
      if (e.isIntersecting) {
        setTimeout(() => e.target.classList.add('visible'), (i % 4) * 80);
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.1 });
  reveals.forEach(r => observer.observe(r));

  /* ── COUNT-UP STATS ── */
  function countUp(el, target, suffix, duration) {
    let start = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start = Math.min(start + step, target);
      el.textContent = Math.floor(start);
      if (start >= target) clearInterval(timer);
    }, 16);
  }

  const statsObs = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
      countUp(document.getElementById('cnt1'), 65, '%', 1200);
      countUp(document.getElementById('cnt2'), 50, '+', 1400);
      countUp(document.getElementById('cnt3'), 10, 'k', 1600);
      countUp(document.getElementById('cnt4'), 24, '/7', 800);
      statsObs.disconnect();
    }
  });
  statsObs.observe(document.querySelector('.stats-strip'));

  /* ── LIVE QUEUE SIMULATION ── */

  // Per-doctor queue data — prefix matches each doctor's queue letter
  const DOCTOR_QUEUES = {
    'Dr. Siti Rahayu': {
      spec: 'Umum', prefix: 'A',
      patients: [
        { name: 'Ahmad Fauzi',     num: 'A-05' },
        { name: 'Budi Kurniawan',  num: 'A-06' },
        { name: 'Gerald Young',    num: 'A-07' },
        { name: 'Dewi Ratnasari',  num: 'A-08' },
        { name: 'Eko Prasetyo',    num: 'A-09' },
        { name: 'Fitri Handayani', num: 'A-10' },
        { name: 'Gunawan Putra',   num: 'A-11' },
      ]
    },
    'Dr. Ahmad Rizky': {
      spec: 'Gigi', prefix: 'B',
      patients: [
        { name: 'Hendra Wijaya',   num: 'B-03' },
        { name: 'Indah Lestari',   num: 'B-04' },
        { name: 'Joko Susanto',    num: 'B-05' },
        { name: 'Kartika Putri',   num: 'B-06' },
        { name: 'Luki Pranata',    num: 'B-07' },
        { name: 'Mega Sari',       num: 'B-08' },
      ]
    },
    'Dr. Maya Dewi': {
      spec: 'Anak', prefix: 'C',
      patients: [
        { name: 'Nanda Permata',   num: 'C-02' },
        { name: 'Oscar Pratama',   num: 'C-03' },
        { name: 'Putri Anggraini', num: 'C-04' },
        { name: 'Rizal Hakim',     num: 'C-05' },
        { name: 'Sari Utami',      num: 'C-06' },
      ]
    },
    'Dr. Budi Santoso': {
      spec: 'Kulit', prefix: 'D',
      patients: [
        { name: 'Toni Wahyudi',    num: 'D-04' },
        { name: 'Umi Kalsum',      num: 'D-05' },
        { name: 'Vina Kurnia',     num: 'D-06' },
        { name: 'Wahyu Setiawan',  num: 'D-07' },
        { name: 'Xenia Rahayu',    num: 'D-08' },
        { name: 'Yudi Santoso',    num: 'D-09' },
      ]
    }
  };

  // Track per-doctor current serving index separately
  const doctorIdx = {
    'Dr. Siti Rahayu': 0,
    'Dr. Ahmad Rizky':  0,
    'Dr. Maya Dewi':    0,
    'Dr. Budi Santoso': 0,
  };

  // Active doctor for live queue display (starts as Dr. Siti Rahayu)
  let activeQueueDoctor = 'Dr. Siti Rahayu';

  // Shorthand getters for the currently displayed queue
  function getActiveQueue() { return DOCTOR_QUEUES[activeQueueDoctor]; }
  function getActiveIdx()   { return doctorIdx[activeQueueDoctor]; }

  // Assign user queue number based on selected doctor prefix
  function assignUserQueueNum() {
    if (!selectedDoc) return;
    const q = DOCTOR_QUEUES[selectedDoc.name];
    if (!q) return;
    const lastNum = parseInt(q.patients[q.patients.length - 1].num.split('-')[1]);
    userQueueNum = q.prefix + '-' + String(lastNum + 1).padStart(2, '0');
    document.getElementById('confirmQueueNum').textContent = userQueueNum;
  }

  function getEstimateMnt(position) { return position * 10; }

  function formatEstimate(mnt) {
    if (mnt < 60) return '~' + mnt + ' mnt';
    const h = Math.floor(mnt / 60);
    const m = mnt % 60;
    return '~' + h + 'j ' + (m > 0 ? m + 'mnt' : '');
  }

  function renderWaitingList(waiting, highlightName, spec) {
    const wl = document.getElementById('liveWaitingList');
    const docSpec = spec || (selectedDoc ? selectedDoc.spec : 'Umum');
    wl.innerHTML = waiting.map((p, i) => {
      const isUser = highlightName && p.name === highlightName;
      const estimateMnt = getEstimateMnt(i + 1);
      const nameHtml = isUser
        ? '<strong style="font-weight:900;font-size:14px;">' + p.name + '</strong>'
        : p.name;
      const userLabel = isUser
        ? ' <span style="font-size:10px;background:#16A34A;color:#fff;border-radius:100px;padding:1px 7px;font-weight:700;margin-left:4px;">Anda</span>'
        : '';
      return `
        <div class="waiting-item incoming${isUser ? ' user-slot' : ''}">
          <div class="w-num">${p.num}</div>
          <div class="w-info">
            <div class="w-name">${nameHtml}${userLabel}</div>
            <div class="w-doc">${docSpec}</div>
          </div>
          <div class="w-time">${formatEstimate(estimateMnt)}</div>
        </div>`;
    }).join('');
  }

  // Switch the Live Queue monitor to show a specific doctor's queue
  function switchLiveQueueDoctor(docName) {
    const q = DOCTOR_QUEUES[docName];
    if (!q) return;
    activeQueueDoctor = docName;
    const idx = doctorIdx[docName];
    const serving = q.patients[idx];
    document.getElementById('liveCurrentNum').textContent = serving.num;
    document.getElementById('liveCurrentName').textContent = serving.name;
    document.getElementById('monitorDocLabel').textContent = docName;

    const waiting = q.patients.slice(idx + 1, idx + 4);
    const highlightName = userBooked && currentUser && selectedDoc && selectedDoc.name === docName
      ? currentUser.fullName : null;
    renderWaitingList(waiting, highlightName, q.spec);

    const cap = waiting.length;
    document.getElementById('capText').textContent = cap + ' / 15';
    document.getElementById('capBar').style.width = Math.round((cap / 15) * 100) + '%';
  }

  function renderInitialQueue() {
    switchLiveQueueDoctor('Dr. Siti Rahayu');
  }

  function injectUserIntoLiveQueue() {
    if (!currentUser || !selectedDoc) return;
    const docName = selectedDoc.name;
    const q = DOCTOR_QUEUES[docName];
    if (!q) return;

    // Remove previous user entry if any (e.g. re-booking)
    const existingIdx = q.patients.findIndex(p => p.name === currentUser.fullName);
    if (existingIdx !== -1) q.patients.splice(existingIdx, 1);

    // Push user at the end of the doctor's queue
    q.patients.push({ name: currentUser.fullName, num: userQueueNum });

    // Switch live monitor to the booked doctor
    activeQueueDoctor = docName;
    switchLiveQueueDoctor(docName);
  }

  function advanceQueue() {
    // Advance each doctor's queue forward only — never loop back
    Object.keys(DOCTOR_QUEUES).forEach(docName => {
      const q = DOCTOR_QUEUES[docName];
      const maxIdx = q.patients.length - 1;
      if (doctorIdx[docName] < maxIdx) {
        doctorIdx[docName]++;
      }
    });

    // Re-render whichever doctor is currently displayed
    const q = getActiveQueue();
    const idx = getActiveIdx();
    const serving = q.patients[idx];
    document.getElementById('liveCurrentNum').textContent = serving.num;
    document.getElementById('liveCurrentName').textContent = serving.name;

    const waiting = q.patients.slice(idx + 1, idx + 4);
    const highlightName = userBooked && currentUser && selectedDoc && selectedDoc.name === activeQueueDoctor
      ? currentUser.fullName : null;
    renderWaitingList(waiting, highlightName, q.spec);

    const cap = waiting.length;
    document.getElementById('capText').textContent = cap + ' / 15';
    document.getElementById('capBar').style.width = Math.round((cap / 15) * 100) + '%';

    document.getElementById('heroNowServing').textContent = serving.num;
    // heroAhead = antrian di depan user (atau sisa antrian jika belum booking)
    if (userBooked && selectedDoc && selectedDoc.name === activeQueueDoctor) {
      const userNum    = parseInt(userQueueNum.split('-')[1]);
      const servingNum = parseInt(serving.num.split('-')[1]);
      document.getElementById('heroAhead').textContent = Math.max(0, userNum - servingNum - 1);
    } else {
      document.getElementById('heroAhead').textContent = Math.max(0, q.patients.length - idx - 2);
    }

    // Check if user's queue is approaching or is now being served
    checkLiveQueueNotifications();
  }

  renderInitialQueue();
  setInterval(advanceQueue, 5000);

  /* ── KLINIK FILTER ── */
  function filterKlinik(tag, btn) {
    // Update active button
    document.querySelectorAll('.klinik-filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    // Show/hide cards
    document.querySelectorAll('#klinikGrid .klinik-card').forEach(card => {
      const tags = card.dataset.tags || '';
      if (tag === 'semua' || tags.includes(tag)) {
        card.classList.remove('hidden');
      } else {
        card.classList.add('hidden');
      }
    });
  }

  /* ── KLINIK MINI SELECT (dalam booking mockup) ── */
  let selectedKlinikName = 'Klinik Sehat Bersama';

  function selectKlinik(el) {
    document.querySelectorAll('.klinik-mini-card').forEach(c => c.classList.remove('selected'));
    el.classList.add('selected');
    selectedKlinikName = el.dataset.klinik;
    document.getElementById('bookingKlinikLabel').textContent = selectedKlinikName;
    document.getElementById('confirmKlinik').textContent = selectedKlinikName;
  }

  /* ── TOMBOL "DAFTAR ANTRIAN" dari section klinik ── */
  function pilihKlinikDariSection(namaKlinik, btnEl) {
    // Jika belum login, scroll ke solusi dan buka booking mockup
    if (!currentUser) {
      showLoginPromptToast();
      return;
    }

    // Update semua tombol — reset dulu, lalu tandai yang dipilih
    document.querySelectorAll('.klinik-select-btn').forEach(b => {
      b.classList.remove('selected-clinic');
      b.innerHTML = '📋 Daftar Antrian';
    });
    btnEl.classList.add('selected-clinic');
    btnEl.innerHTML = '✅ Dipilih';

    // Sync ke booking mockup — pilih klinik yang sesuai di mini grid
    selectedKlinikName = namaKlinik;
    document.getElementById('bookingKlinikLabel').textContent = namaKlinik;
    document.getElementById('confirmKlinik').textContent = namaKlinik;
    document.querySelectorAll('.klinik-mini-card').forEach(c => {
      c.classList.toggle('selected', c.dataset.klinik === namaKlinik);
    });

    // Scroll ke section solusi (booking mockup) dan buka di tab pertama
    switchTab(0);
    document.getElementById('solusi').scrollIntoView({ behavior: 'smooth', block: 'start' });

    // Tampilkan notif singkat
    showKlinikPickedToast(namaKlinik);
  }

  /* ── TOMBOL "LANJUT" dari panel klinik ke panel dokter ── */
  function goToDoctor() {
    if (!selectedKlinikName) {
      showAlertModal('Pilih Klinik', 'Silakan pilih klinik terlebih dahulu.');
      return;
    }
    document.getElementById('bookingKlinikLabel').textContent = selectedKlinikName;
    switchTab(1);
  }

  /* ── TOAST "Silakan Login" ── */
  function showLoginPromptToast() {
    const existing = document.getElementById('loginPromptToast');
    if (existing) existing.remove();

    const t = document.createElement('div');
    t.id = 'loginPromptToast';
    t.style.cssText = `
      position:fixed;bottom:32px;left:50%;transform:translateX(-50%);
      z-index:7000;background:#fff;border-radius:16px;
      box-shadow:0 20px 60px rgba(0,0,0,0.15);overflow:hidden;
      animation:toastIn 0.4s cubic-bezier(0.34,1.56,0.64,1);
      min-width:320px;max-width:420px;
    `;
    t.innerHTML = `
      <div style="height:4px;background:linear-gradient(90deg,#2563EB,#1D9E75)"></div>
      <div style="padding:16px 20px;display:flex;align-items:center;gap:14px;">
        <div style="width:40px;height:40px;background:#EFF6FF;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0;">🔐</div>
        <div>
          <div style="font-size:14px;font-weight:800;color:#1E40AF;margin-bottom:3px;">Login Diperlukan</div>
          <div style="font-size:13px;color:#475569;">Silakan masuk ke akun MedQueue Anda untuk mendaftar antrian.</div>
        </div>
      </div>
    `;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 4000);
  }

  /* ── TOAST "Klinik dipilih" ── */
  function showKlinikPickedToast(nama) {
    const existing = document.getElementById('klinikPickedToast');
    if (existing) existing.remove();

    const t = document.createElement('div');
    t.id = 'klinikPickedToast';
    t.style.cssText = `
      position:fixed;bottom:32px;left:50%;transform:translateX(-50%);
      z-index:7000;background:#fff;border-radius:16px;
      box-shadow:0 20px 60px rgba(0,0,0,0.12);overflow:hidden;
      animation:toastIn 0.4s cubic-bezier(0.34,1.56,0.64,1);
      min-width:320px;max-width:420px;
    `;
    t.innerHTML = `
      <div style="height:4px;background:linear-gradient(90deg,#22C55E,#16A34A)"></div>
      <div style="padding:16px 20px;display:flex;align-items:center;gap:14px;">
        <div style="width:40px;height:40px;background:#DCFCE7;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0;">🏥</div>
        <div>
          <div style="font-size:14px;font-weight:800;color:#166534;margin-bottom:3px;">Klinik Dipilih!</div>
          <div style="font-size:13px;color:#475569;"><b>${nama}</b> telah dipilih. Lanjutkan pilih dokter &amp; jadwal di bawah.</div>
        </div>
      </div>
    `;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 4000);
  }

  /* ── MODAL ALERT SEDERHANA ── */
  function showAlertModal(title, msg) {
    const existing = document.getElementById('alertModal');
    if (existing) existing.remove();

    const overlay = document.createElement('div');
    overlay.id = 'alertModal';
    overlay.style.cssText = `
      position:fixed;inset:0;z-index:8000;background:rgba(0,0,0,0.4);
      display:flex;align-items:center;justify-content:center;padding:20px;
    `;
    overlay.innerHTML = `
      <div style="background:#fff;border-radius:20px;padding:32px 28px;max-width:360px;width:100%;
        box-shadow:0 32px 80px rgba(0,0,0,0.2);animation:loginFadeIn 0.3s ease;text-align:center;">
        <div style="font-size:36px;margin-bottom:12px;">⚠️</div>
        <div style="font-size:17px;font-weight:800;color:#0F172A;margin-bottom:8px;">${title}</div>
        <div style="font-size:14px;color:#475569;margin-bottom:24px;line-height:1.6;">${msg}</div>
        <button onclick="document.getElementById('alertModal').remove()"
          style="background:#2563EB;color:#fff;border:none;padding:12px 32px;border-radius:8px;
          font-size:14px;font-weight:700;cursor:pointer;width:100%;font-family:inherit;">
          OK, Mengerti
        </button>
      </div>
    `;
    overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });
    document.body.appendChild(overlay);
  }

  /* ── DETAIL KLINIK MODAL ── */
  const KLINIK_DETAIL = {
    'Klinik Sehat Bersama': {
      icon: '🏥', address: 'Jl. Kebon Jeruk No. 12, Jakarta Barat',
      jam: 'Senin–Minggu, 00:00–24:00', telp: '(021) 555-0101',
      dokter: ['Dr. Siti Rahayu (Umum)', 'Dr. Ahmad Rizky (Gigi)', 'Dr. Maya Dewi (Anak)', 'Dr. Budi Santoso (Kulit)'],
      fasilitas: ['Poli Umum', 'Poli Gigi', 'Poli Anak', 'Poli Kulit', 'Apotek', 'Lab Dasar'],
      rating: '4.8', antrian: '12 pasien hari ini'
    },
    'Klinik Mitra Husada': {
      icon: '🦷', address: 'Jl. Sudirman No. 88, Jakarta Selatan',
      jam: 'Senin–Sabtu, 08:00–20:00', telp: '(021) 555-0202',
      dokter: ['Dr. Ahmad Rizky (Gigi)', 'Dr. Budi Santoso (Kulit)'],
      fasilitas: ['Poli Gigi', 'Poli Kulit', 'Rontgen Gigi', 'Apotek'],
      rating: '4.6', antrian: '8 pasien hari ini'
    },
    'Klinik Tumbuh Kembang': {
      icon: '👶', address: 'Jl. Pramuka No. 45, Jakarta Timur',
      jam: 'Senin–Sabtu, 07:00–21:00', telp: '(021) 555-0303',
      dokter: ['Dr. Maya Dewi (Anak)', 'Dr. Siti Rahayu (Umum)', 'Dr. Rina Lestari (Anak)'],
      fasilitas: ['Poli Anak', 'Poli Umum', 'Imunisasi', 'Konsultasi Gizi', 'Apotek'],
      rating: '4.9', antrian: '18 pasien hari ini'
    },
    'Klinik Kulit & Estetika Plus': {
      icon: '✨', address: 'Jl. Gatot Subroto No. 7, Jakarta Pusat',
      jam: 'Senin–Minggu, 00:00–24:00', telp: '(021) 555-0404',
      dokter: ['Dr. Budi Santoso (Kulit)', 'Dr. Rina Dermawan (Estetika)'],
      fasilitas: ['Poli Kulit', 'Poli Umum', 'Perawatan Estetika', 'Laser Kulit', 'Apotek'],
      rating: '4.7', antrian: '9 pasien hari ini'
    },
    'Klinik Harmoni Medika': {
      icon: '🏨', address: 'Jl. Mangga Dua Raya No. 3, Jakarta Utara',
      jam: 'Senin–Minggu, 00:00–24:00', telp: '(021) 555-0505',
      dokter: ['Dr. Siti Rahayu (Umum)', 'Dr. Ahmad Rizky (Gigi)', 'Dr. Maya Dewi (Anak)', 'Dr. Budi Santoso (Kulit)', 'Dr. Hendra (Umum)'],
      fasilitas: ['Poli Umum', 'Poli Gigi', 'Poli Anak', 'Poli Kulit', 'IGD 24 Jam', 'Apotek', 'Lab'],
      rating: '4.5', antrian: '22 pasien hari ini'
    },
    'Klinik Bina Sehat': {
      icon: '🌿', address: 'Jl. TB Simatupang No. 22, Jakarta Selatan',
      jam: 'Senin–Jumat, 08:00–17:00, Sabtu 08:00–12:00', telp: '(021) 555-0606',
      dokter: ['Dr. Maya Dewi (Anak)', 'Dr. Ahmad Rizky (Gigi)'],
      fasilitas: ['Poli Anak', 'Poli Gigi', 'Konsultasi Tumbuh Kembang', 'Apotek'],
      rating: '4.8', antrian: '6 pasien hari ini'
    }
  };

  function lihatDetailKlinik(namaKlinik) {
    const d = KLINIK_DETAIL[namaKlinik];
    if (!d) return;

    const existing = document.getElementById('klinikDetailModal');
    if (existing) existing.remove();

    const overlay = document.createElement('div');
    overlay.id = 'klinikDetailModal';
    overlay.style.cssText = `
      position:fixed;inset:0;z-index:8000;background:rgba(0,0,0,0.5);
      display:flex;align-items:center;justify-content:center;padding:20px;overflow-y:auto;
    `;

    const dokterList = d.dokter.map(doc => `<li style="padding:4px 0;font-size:13px;color:#475569;">👩‍⚕️ ${doc}</li>`).join('');
    const fasilitasList = d.fasilitas.map(f => `<span style="background:#EFF6FF;color:#2563EB;border:1px solid #BFDBFE;border-radius:100px;padding:3px 10px;font-size:11px;font-weight:700;">${f}</span>`).join(' ');

    overlay.innerHTML = `
      <div style="background:#fff;border-radius:24px;padding:0;max-width:480px;width:100%;
        box-shadow:0 32px 80px rgba(0,0,0,0.25);animation:loginFadeIn 0.3s ease;overflow:hidden;">
        <!-- Header -->
        <div style="background:linear-gradient(135deg,#2563EB,#0C447C);padding:28px 28px 24px;position:relative;">
          <button onclick="document.getElementById('klinikDetailModal').remove()"
            style="position:absolute;top:16px;right:16px;background:rgba(255,255,255,0.15);border:none;
            color:#fff;width:32px;height:32px;border-radius:50%;cursor:pointer;font-size:16px;
            display:flex;align-items:center;justify-content:center;">✕</button>
          <div style="font-size:40px;margin-bottom:10px;">${d.icon}</div>
          <div style="font-size:20px;font-weight:800;color:#fff;margin-bottom:4px;">${namaKlinik}</div>
          <div style="font-size:13px;color:rgba(255,255,255,0.7);">📍 ${d.address}</div>
          <div style="display:flex;gap:12px;margin-top:12px;">
            <span style="background:rgba(255,255,255,0.15);color:#fff;border-radius:100px;padding:4px 12px;font-size:12px;font-weight:700;">⭐ ${d.rating}</span>
            <span style="background:rgba(34,197,94,0.25);color:#4ADE80;border-radius:100px;padding:4px 12px;font-size:12px;font-weight:700;">🟢 ${d.antrian}</span>
          </div>
        </div>
        <!-- Body -->
        <div style="padding:24px 28px;">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:20px;">
            <div style="background:#F8FAFC;border-radius:12px;padding:14px;">
              <div style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.5px;margin-bottom:6px;">JAM OPERASIONAL</div>
              <div style="font-size:13px;font-weight:600;color:#0F172A;">🕐 ${d.jam}</div>
            </div>
            <div style="background:#F8FAFC;border-radius:12px;padding:14px;">
              <div style="font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.5px;margin-bottom:6px;">TELEPON</div>
              <div style="font-size:13px;font-weight:600;color:#0F172A;">📞 ${d.telp}</div>
            </div>
          </div>
          <div style="margin-bottom:16px;">
            <div style="font-size:12px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.5px;margin-bottom:10px;">DOKTER TERSEDIA</div>
            <ul style="list-style:none;padding:0;margin:0;">${dokterList}</ul>
          </div>
          <div style="margin-bottom:20px;">
            <div style="font-size:12px;font-weight:700;color:#94A3B8;text-transform:uppercase;letter-spacing:0.5px;margin-bottom:10px;">FASILITAS</div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;">${fasilitasList}</div>
          </div>
          <button onclick="
            document.getElementById('klinikDetailModal').remove();
            const btn = [...document.querySelectorAll('.klinik-select-btn')].find(b => b.closest('.klinik-card')?.querySelector('.klinik-name')?.textContent === '${namaKlinik.replace(/'/g,"\\'")}');
            pilihKlinikDariSection('${namaKlinik.replace(/'/g,"\\'")}', btn || document.querySelector('.klinik-select-btn'));
          " style="width:100%;background:#2563EB;color:#fff;border:none;padding:14px;border-radius:10px;
            font-size:15px;font-weight:700;cursor:pointer;font-family:inherit;transition:background 0.2s;"
            onmouseover="this.style.background='#185FA5'" onmouseout="this.style.background='#2563EB'">
            📋 Daftar Antrian di Klinik Ini
          </button>
        </div>
      </div>
    `;
    overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });
    document.body.appendChild(overlay);
  }

  // Tambahkan tombol "Detail" ke setiap klinik-card secara dinamis
  document.querySelectorAll('#klinikGrid .klinik-card').forEach(card => {
    const namaEl = card.querySelector('.klinik-name');
    if (!namaEl) return;
    const nama = namaEl.textContent.trim();
    const meta = card.querySelector('.klinik-meta');
    if (!meta) return;

    // Tambahkan wrapper tombol
    const btnWrapper = document.createElement('div');
    btnWrapper.style.cssText = 'display:flex;gap:8px;margin-top:4px;';

    // Tombol Detail
    const detailBtn = document.createElement('button');
    detailBtn.className = 'klinik-select-btn';
    detailBtn.style.cssText = 'flex:0 0 auto;width:auto;padding:9px 14px;background:var(--gray-100);color:var(--gray-600);border-color:var(--gray-200);';
    detailBtn.innerHTML = '🔍 Detail';
    detailBtn.addEventListener('mouseover', () => { detailBtn.style.background = '#E2E8F0'; });
    detailBtn.addEventListener('mouseout', () => { detailBtn.style.background = 'var(--gray-100)'; });
    detailBtn.onclick = (e) => { e.stopPropagation(); lihatDetailKlinik(nama); };

    // Ambil tombol daftar yang sudah ada
    const daftarBtn = card.querySelector('.klinik-select-btn');
    if (daftarBtn) {
      const parent = daftarBtn.parentNode;
      btnWrapper.appendChild(detailBtn);
      btnWrapper.appendChild(daftarBtn);
      parent.insertBefore(btnWrapper, daftarBtn.nextSibling);
      // Jadikan daftar flex:1
      daftarBtn.style.flex = '1';
    }
  });

  /* ── CTA BUTTON: "Mulai Sekarang" dan "Mulai Gunakan MedQueue" ── */
  document.querySelectorAll('.nav-cta, .cta-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      if (!currentUser) {
        e.preventDefault();
        // Scroll ke solusi tapi tampilkan hint scroll ke section booking
        document.getElementById('solusi').scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  /* ── NAV LINK: Login support untuk klinik CTA ── */
  // Pastikan enter di login juga bekerja
  document.getElementById('loginPassword').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') doLogin();
  });
  document.getElementById('loginUsername').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') doLogin();
  });

  /* ── DOCTOR SELECTOR SWITCH (Live Queue monitor tabs) ── */
  // Tambahkan tab dokter ke bawah monitor widget
  (function buildMonitorDocTabs() {
    const widget = document.querySelector('.monitor-widget');
    if (!widget) return;

    const tabsDiv = document.createElement('div');
    tabsDiv.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;margin-top:16px;';

    Object.keys(DOCTOR_QUEUES).forEach((docName, i) => {
      const q = DOCTOR_QUEUES[docName];
      const btn = document.createElement('button');
      btn.style.cssText = `
        flex:1;min-width:80px;padding:7px 8px;border-radius:8px;border:1px solid rgba(255,255,255,0.1);
        background:${i === 0 ? 'rgba(37,99,235,0.6)' : 'rgba(255,255,255,0.05)'};
        color:${i === 0 ? '#fff' : 'rgba(255,255,255,0.5)'};
        font-size:11px;font-weight:700;cursor:pointer;transition:all 0.2s;font-family:inherit;
      `;
      btn.dataset.docName = docName;
      btn.innerHTML = `${q.spec}<br><span style="font-size:10px;font-weight:500;opacity:0.75;">${docName.replace('Dr. ','Dr.')}</span>`;
      btn.onclick = () => {
        tabsDiv.querySelectorAll('button').forEach(b => {
          b.style.background = 'rgba(255,255,255,0.05)';
          b.style.color = 'rgba(255,255,255,0.5)';
          b.style.borderColor = 'rgba(255,255,255,0.1)';
        });
        btn.style.background = 'rgba(37,99,235,0.6)';
        btn.style.color = '#fff';
        btn.style.borderColor = 'rgba(37,99,235,0.5)';
        switchLiveQueueDoctor(docName);
      };
      tabsDiv.appendChild(btn);
    });

    widget.appendChild(tabsDiv);
  })();

renderAppointments();