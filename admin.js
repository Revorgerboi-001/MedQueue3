/* ══════════════════════════════════════════════════════════════
   AUTH
   ══════════════════════════════════════════════════════════════ */
const ADMIN_USERS = {
  'admin': { password: 'admin123', name: 'Administrator', initials: 'AD' }
};

let adminUser = null;

function fillAdmin(u, p) {
  document.getElementById('adminUser').value = u;
  document.getElementById('adminPass').value = p;
}

function doAdminLogin() {
  const u = document.getElementById('adminUser').value.trim();
  const p = document.getElementById('adminPass').value;
  const err = document.getElementById('adminLoginError');
  err.classList.remove('show');

  const user = ADMIN_USERS[u];
  if (user && user.password === p) {
    adminUser = { username: u, ...user };
    document.getElementById('adminLoginPage').classList.add('hidden');
    document.getElementById('adminShell').classList.add('visible');
    document.getElementById('sidebarName').textContent = adminUser.name;
    document.getElementById('sidebarAvatar').textContent = adminUser.initials;
    document.getElementById('pengaturanAdminName').value = adminUser.name;
    document.getElementById('pengaturanUsername').value = adminUser.username;
    initDashboard();
  } else {
    err.classList.add('show');
    ['adminUser','adminPass'].forEach(id => {
      const el = document.getElementById(id);
      el.classList.add('error');
      setTimeout(() => el.classList.remove('error'), 800);
    });
  }
}

document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !document.getElementById('adminLoginPage').classList.contains('hidden')) {
    doAdminLogin();
  }
  if (e.key === 'Escape') {
    closeModal();
    closeConfirm();
  }
});

function doAdminLogout() {
  adminUser = null;
  document.getElementById('adminShell').classList.remove('visible');
  document.getElementById('adminLoginPage').classList.remove('hidden');
  document.getElementById('adminUser').value = '';
  document.getElementById('adminPass').value = '';
}

/* ══════════════════════════════════════════════════════════════
   SIDEBAR / NAV
   ══════════════════════════════════════════════════════════════ */
function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
  document.getElementById('sidebarOverlay').classList.toggle('visible');
}
function closeSidebar() {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('sidebarOverlay').classList.remove('visible');
}

function showPage(name, btn) {
  document.querySelectorAll('.page-section').forEach(s => s.classList.remove('active'));
  document.getElementById('page-' + name).classList.add('active');
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  if (btn) btn.classList.add('active');
  document.getElementById('topbarTitle').textContent =
    { dashboard:'Dashboard', antrian:'Kelola Antrian', booking:'Booking Masuk',
      pasien:'Data Pasien', dokter:'Dokter & Jadwal', klinik:'Klinik',
      laporan:'Laporan & Statistik', pengaturan:'Pengaturan' }[name] || name;
  closeSidebar();
  setTimeout(() => {
    document.querySelectorAll('#page-' + name + ' .reveal').forEach(el => el.classList.add('visible'));
  }, 50);
}

function navToAntrian() {
  const btn = document.querySelectorAll('.nav-item')[1];
  showPage('antrian', btn);
}

/* ══════════════════════════════════════════════════════════════
   DATA (in-memory state, persisted via window.storage)
   ══════════════════════════════════════════════════════════════ */
const DEFAULT_DATA = {
  antrian: [
    { num:'A-29', name:'Ahmad Fauzi', init:'AF', doc:'Dr. Siti Rahayu', spec:'Umum', jam:'08:00', status:'serving' },
    { num:'A-30', name:'Budi Kurniawan', init:'BK', doc:'Dr. Siti Rahayu', spec:'Umum', jam:'08:30', status:'waiting' },
    { num:'A-31', name:'Gerald Young', init:'GY', doc:'Dr. Siti Rahayu', spec:'Umum', jam:'09:00', status:'waiting' },
    { num:'B-14', name:'Dewi Kartika', init:'DK', doc:'Dr. Ahmad Rizky', spec:'Gigi', jam:'08:00', status:'serving' },
    { num:'B-15', name:'Thomson Winata', init:'TW', doc:'Dr. Ahmad Rizky', spec:'Gigi', jam:'08:30', status:'waiting' },
    { num:'C-07', name:'Maya Sari', init:'MS', doc:'Dr. Maya Dewi', spec:'Anak', jam:'09:00', status:'waiting' },
    { num:'C-08', name:'Jonathan Rafael', init:'JR', doc:'Dr. Maya Dewi', spec:'Anak', jam:'09:30', status:'waiting' },
    { num:'A-32', name:'Rizky Hidayat', init:'RH', doc:'Dr. Siti Rahayu', spec:'Umum', jam:'09:30', status:'waiting' },
    { num:'D-03', name:'Alfaz Bhuiyan', init:'AB', doc:'Dr. Budi Santoso', spec:'Kulit', jam:'10:00', status:'waiting' },
    { num:'B-16', name:'Siti Aminah', init:'SA', doc:'Dr. Ahmad Rizky', spec:'Gigi', jam:'09:00', status:'waiting' },
    { num:'A-33', name:'Hendra Putra', init:'HP', doc:'Dr. Siti Rahayu', spec:'Umum', jam:'10:00', status:'waiting' },
    { num:'E-02', name:'Rina Melati', init:'RM', doc:'Dr. Hendra Wijaya', spec:'Umum', jam:'10:30', status:'waiting' },
  ],
  booking: [
    { name:'Adrian Marques', init:'AM', doc:'Dr. Siti Rahayu', tgl:'Rabu, 17 Jun 2026', jam:'09:00', klinik:'Klinik Sehat Bersama', status:'confirmed' },
    { name:'Dewi Kartika', init:'DK', doc:'Dr. Ahmad Rizky', tgl:'Rabu, 17 Jun 2026', jam:'10:30', klinik:'Klinik Medika Utama', status:'pending' },
    { name:'Rizky Hidayat', init:'RH', doc:'Dr. Maya Dewi', tgl:'Kamis, 18 Jun 2026', jam:'08:00', klinik:'Klinik Sehat Bersama', status:'pending' },
    { name:'Siti Aminah', init:'SA', doc:'Dr. Budi Santoso', tgl:'Kamis, 18 Jun 2026', jam:'09:30', klinik:'RS Pelita Husada', status:'confirmed' },
    { name:'Budi Kurniawan', init:'BK', doc:'Dr. Siti Rahayu', tgl:'Jumat, 19 Jun 2026', jam:'08:30', klinik:'Klinik Bina Sehat', status:'cancelled' },
  ],
  pasien: [
    { name:'Adrian Marques', init:'AM', username:'Adrian', visits:7, last:'15 Jun 2026', status:'active' },
    { name:'Gerald Young', init:'GY', username:'Gerald', visits:3, last:'10 Jun 2026', status:'active' },
    { name:'Jonathan Rafael', init:'JR', username:'Jonathan', visits:5, last:'12 Jun 2026', status:'active' },
    { name:'Thomson Winata', init:'TW', username:'Thomson', visits:2, last:'8 Jun 2026', status:'active' },
    { name:'Alfaz Bhuiyan', init:'AB', username:'Alfaz', visits:4, last:'14 Jun 2026', status:'active' },
    { name:'Dewi Kartika', init:'DK', username:'dewikartika', visits:1, last:'17 Jun 2026', status:'active' },
    { name:'Rizky Hidayat', init:'RH', username:'rizkyhidayat', visits:6, last:'5 Jun 2026', status:'inactive' },
    { name:'Maya Sari', init:'MS', username:'mayasari', visits:9, last:'16 Jun 2026', status:'active' },
  ],
  dokter: [
    { name:'Dr. Siti Rahayu', init:'SR', spec:'Umum', klinik:'Klinik Sehat Bersama', jadwal:'Sen–Sab 08:00–15:00', pasien:18, status:'active' },
    { name:'Dr. Ahmad Rizky', init:'AR', spec:'Gigi', klinik:'Klinik Medika Utama', jadwal:'Sen–Jum 08:00–14:00', pasien:12, status:'active' },
    { name:'Dr. Maya Dewi', init:'MD', spec:'Anak', klinik:'RS Pelita Husada', jadwal:'Sen–Sab 09:00–16:00', pasien:9, status:'active' },
    { name:'Dr. Budi Santoso', init:'BS', spec:'Kulit', klinik:'Klinik Aesthetic Plus', jadwal:'Sen–Min 08:00–20:00', pasien:6, status:'active' },
    { name:'Dr. Hendra Wijaya', init:'HW', spec:'Umum', klinik:'Klinik Harmoni Medika', jadwal:'Sen–Jum 07:00–16:00', pasien:2, status:'off' },
  ],
  klinik: [
    { icon:'🏥', name:'Klinik Sehat Bersama', address:'Jl. Kebon Sirih No. 7, Jakarta Pusat', status:'open', rating:'4.9', antrian:18 },
    { icon:'💊', name:'Klinik Medika Utama', address:'Jl. Sudirman No. 45, Jakarta Selatan', status:'open', rating:'4.7', antrian:12 },
    { icon:'🏨', name:'RS Pelita Husada', address:'Jl. Gatot Subroto No. 18, Jakarta Selatan', status:'open', rating:'4.7', antrian:22 },
    { icon:'✨', name:'Klinik Aesthetic Plus', address:'Jl. Kemang Raya No. 12, Jakarta Selatan', status:'open', rating:'4.7', antrian:9 },
    { icon:'🏨', name:'Klinik Harmoni Medika', address:'Jl. Mangga Dua Raya No. 3, Jakarta Utara', status:'busy', rating:'4.5', antrian:22 },
    { icon:'🌿', name:'Klinik Bina Sehat', address:'Jl. TB Simatupang No. 22, Jakarta Selatan', status:'open', rating:'4.8', antrian:6 },
  ],
  activity: [
    { dot:'blue', html:'<strong>Ahmad Fauzi</strong> mendaftar antrian Dr. Siti Rahayu', time:'2 menit lalu' },
    { dot:'green', html:'<strong>A-28</strong> selesai dilayani Dr. Ahmad Rizky', time:'5 menit lalu' },
    { dot:'amber', html:'<strong>Dewi Kartika</strong> membatalkan booking pukul 10:00', time:'11 menit lalu' },
    { dot:'blue', html:'<strong>Thomson W.</strong> mendaftar antrian Dr. Maya Dewi', time:'18 menit lalu' },
    { dot:'green', html:'<strong>A-24</strong> selesai dilayani Dr. Siti Rahayu', time:'24 menit lalu' },
    { dot:'red', html:'Sistem: Notifikasi gagal dikirim ke <strong>Rizky H.</strong>', time:'32 menit lalu' },
  ],
};

let ANTRIAN_DATA = [];
let BOOKING_DATA = [];
let PASIEN_DATA = [];
let DOKTER_DATA = [];
let KLINIK_DATA = [];
let ACTIVITY_DATA = [];

function cloneDefaults() {
  return JSON.parse(JSON.stringify(DEFAULT_DATA));
}

function loadState(d) {
  ANTRIAN_DATA = d.antrian;
  BOOKING_DATA = d.booking;
  PASIEN_DATA = d.pasien;
  DOKTER_DATA = d.dokter;
  KLINIK_DATA = d.klinik;
  ACTIVITY_DATA = d.activity;
}

async function persistState() {
  try {
    await window.storage.set('medqueue-admin-data', JSON.stringify({
      antrian: ANTRIAN_DATA, booking: BOOKING_DATA, pasien: PASIEN_DATA,
      dokter: DOKTER_DATA, klinik: KLINIK_DATA, activity: ACTIVITY_DATA
    }), false);
  } catch (e) {
    console.error('Gagal menyimpan data', e);
  }
}

async function loadInitialState() {
  try {
    const res = await window.storage.get('medqueue-admin-data', false);
    if (res && res.value) {
      loadState(JSON.parse(res.value));
      return;
    }
  } catch (e) {
    // key doesn't exist yet — use defaults
  }
  loadState(cloneDefaults());
}

function logActivity(dot, html) {
  ACTIVITY_DATA.unshift({ dot, html, time: 'Baru saja' });
  ACTIVITY_DATA = ACTIVITY_DATA.slice(0, 8);
  renderActivityFeed();
}

function initialsFromName(name) {
  return name.trim().split(/\s+/).slice(0,2).map(w => w[0]).join('').toUpperCase();
}

/* ══════════════════════════════════════════════════════════════
   RENDER: ANTRIAN
   ══════════════════════════════════════════════════════════════ */
function populateDokterFilter() {
  const sel = document.getElementById('antrianFilterDokter');
  const current = sel.value;
  sel.innerHTML = '<option value="">Semua Dokter</option>' +
    DOKTER_DATA.map(d => `<option value="${d.name}">${d.name}</option>`).join('');
  sel.value = current;
}

function renderAntrian() {
  populateDokterFilter();
  const search = (document.getElementById('antrianSearch').value || '').toLowerCase();
  const fDoc = document.getElementById('antrianFilterDokter').value;
  const fStatus = document.getElementById('antrianFilterStatus').value;

  const filtered = ANTRIAN_DATA.filter(r =>
    (!search || r.name.toLowerCase().includes(search) || r.num.toLowerCase().includes(search)) &&
    (!fDoc || r.doc === fDoc) &&
    (!fStatus || r.status === fStatus)
  );

  const tbody = document.getElementById('antrianTbody');
  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6"><div class="empty-state"><div class="empty-state-icon">🔢</div><h3>Tidak ada antrian</h3><p>Tidak ditemukan data yang cocok dengan filter ini.</p></div></td></tr>`;
  } else {
    tbody.innerHTML = filtered.map((r) => {
      const i = ANTRIAN_DATA.indexOf(r);
      return `
      <tr>
        <td><span style="font-weight:800;color:var(--blue-600);font-size:14px;">${r.num}</span></td>
        <td>
          <div style="display:flex;align-items:center;gap:10px;">
            <div class="td-avatar">${r.init}</div>
            <div>
              <div class="td-name">${r.name}</div>
              <div class="td-sub">${r.spec}</div>
            </div>
          </div>
        </td>
        <td style="font-size:13px;color:var(--gray-600);">${r.doc}</td>
        <td style="font-size:13px;font-weight:600;">${r.jam}</td>
        <td>
          ${r.status === 'serving'
            ? '<span class="badge green">🟢 Dilayani</span>'
            : '<span class="badge blue">⏳ Menunggu</span>'}
        </td>
        <td>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            ${r.status === 'waiting' ? `<button class="action-btn success" onclick="callNext(${i})">▶ Panggil</button>` : `<button class="action-btn" onclick="finishServing(${i})">✓ Selesai</button>`}
            <button class="action-btn danger" onclick="confirmCancelQueue(${i})">✕ Batal</button>
          </div>
        </td>
      </tr>
    `;
    }).join('');
  }
  updateAntrianBadge();
  renderLiveQueue();
}

function updateAntrianBadge() {
  document.getElementById('antrianBadge').textContent =
    ANTRIAN_DATA.filter(a => a.status === 'waiting').length;
}

function callNext(i) {
  ANTRIAN_DATA[i].status = 'serving';
  logActivity('green', `<strong>${ANTRIAN_DATA[i].num}</strong> mulai dilayani ${ANTRIAN_DATA[i].doc}`);
  renderAntrian();
  persistState();
  showToast(`▶ ${ANTRIAN_DATA[i].name} dipanggil! (${ANTRIAN_DATA[i].num})`, 'blue');
}

function callNextGlobal() {
  const idx = ANTRIAN_DATA.findIndex(a => a.status === 'waiting');
  if (idx === -1) {
    showToast('Tidak ada antrian yang menunggu', 'amber');
    return;
  }
  callNext(idx);
}

function finishServing(i) {
  const item = ANTRIAN_DATA[i];
  logActivity('green', `<strong>${item.num}</strong> selesai dilayani ${item.doc}`);
  ANTRIAN_DATA.splice(i, 1);
  renderAntrian();
  persistState();
  showToast(`✅ ${item.name} selesai dilayani`, 'green');
}

function confirmCancelQueue(i) {
  const item = ANTRIAN_DATA[i];
  openConfirm({
    icon: '❌',
    title: 'Batalkan Antrian?',
    msg: `Antrian ${item.num} milik ${item.name} akan dibatalkan.`,
    action: () => {
      ANTRIAN_DATA.splice(i, 1);
      logActivity('red', `Antrian <strong>${item.num}</strong> (${item.name}) dibatalkan admin`);
      renderAntrian();
      persistState();
      showToast('❌ Antrian dibatalkan', 'red');
    }
  });
}

/* ══════════════════════════════════════════════════════════════
   RENDER: BOOKING
   ══════════════════════════════════════════════════════════════ */
function renderBooking() {
  const search = (document.getElementById('bookingSearch').value || '').toLowerCase();
  const fStatus = document.getElementById('bookingFilterStatus').value;

  const filtered = BOOKING_DATA.filter(r =>
    (!search || r.name.toLowerCase().includes(search) || r.doc.toLowerCase().includes(search)) &&
    (!fStatus || r.status === fStatus)
  );

  const tbody = document.getElementById('bookingTbody');
  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6"><div class="empty-state"><div class="empty-state-icon">📅</div><h3>Tidak ada booking</h3><p>Tidak ditemukan data yang cocok dengan filter ini.</p></div></td></tr>`;
  } else {
    tbody.innerHTML = filtered.map((r) => {
      const i = BOOKING_DATA.indexOf(r);
      return `
      <tr>
        <td>
          <div style="display:flex;align-items:center;gap:10px;">
            <div class="td-avatar">${r.init}</div>
            <div class="td-name">${r.name}</div>
          </div>
        </td>
        <td style="font-size:13px;color:var(--gray-600);">${r.doc}</td>
        <td>
          <div style="font-size:13px;font-weight:600;">${r.jam}</div>
          <div style="font-size:11px;color:var(--gray-400);">${r.tgl}</div>
        </td>
        <td style="font-size:12px;color:var(--gray-600);">${r.klinik}</td>
        <td>${statusBookingBadge(r.status)}</td>
        <td>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            ${r.status === 'pending' ? `<button class="action-btn success" onclick="approveBooking(${i})">✓ Konfirm</button>` : ''}
            <button class="action-btn" onclick="openModal('booking-edit', ${i})">✏ Edit</button>
            ${r.status !== 'cancelled' ? `<button class="action-btn danger" onclick="confirmCancelBooking(${i})">✕</button>` : ''}
          </div>
        </td>
      </tr>
    `;
    }).join('');
  }
  updateBookingBadge();
}

function statusBookingBadge(s) {
  if (s === 'confirmed') return '<span class="badge green">✓ Dikonfirmasi</span>';
  if (s === 'pending') return '<span class="badge amber">⏳ Menunggu</span>';
  if (s === 'cancelled') return '<span class="badge red">✕ Dibatal</span>';
  return '';
}

function updateBookingBadge() {
  document.getElementById('bookingBadge').textContent =
    BOOKING_DATA.filter(b => b.status === 'pending').length;
}

function approveBooking(i) {
  BOOKING_DATA[i].status = 'confirmed';
  logActivity('green', `Booking <strong>${BOOKING_DATA[i].name}</strong> dikonfirmasi`);
  renderBooking();
  persistState();
  showToast(`✅ Booking ${BOOKING_DATA[i].name} dikonfirmasi!`, 'green');
}

function confirmCancelBooking(i) {
  const item = BOOKING_DATA[i];
  openConfirm({
    icon: '❌',
    title: 'Batalkan Booking?',
    msg: `Booking ${item.name} pada ${item.tgl} akan dibatalkan.`,
    action: () => {
      BOOKING_DATA[i].status = 'cancelled';
      logActivity('amber', `Booking <strong>${item.name}</strong> dibatalkan`);
      renderBooking();
      persistState();
      showToast('❌ Booking dibatalkan', 'red');
    }
  });
}

/* ══════════════════════════════════════════════════════════════
   RENDER: PASIEN
   ══════════════════════════════════════════════════════════════ */
function renderPasien() {
  const search = (document.getElementById('pasienSearch').value || '').toLowerCase();
  const fStatus = document.getElementById('pasienFilterStatus').value;

  const filtered = PASIEN_DATA.filter(r =>
    (!search || r.name.toLowerCase().includes(search) || r.username.toLowerCase().includes(search)) &&
    (!fStatus || r.status === fStatus)
  );

  const tbody = document.getElementById('pasienTbody');
  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6"><div class="empty-state"><div class="empty-state-icon">👥</div><h3>Tidak ada pasien</h3><p>Tidak ditemukan data yang cocok dengan filter ini.</p></div></td></tr>`;
  } else {
    tbody.innerHTML = filtered.map((r) => {
      const i = PASIEN_DATA.indexOf(r);
      return `
      <tr>
        <td>
          <div style="display:flex;align-items:center;gap:10px;">
            <div class="td-avatar">${r.init}</div>
            <div class="td-name">${r.name}</div>
          </div>
        </td>
        <td style="font-size:13px;color:var(--gray-600);">@${r.username}</td>
        <td style="font-weight:700;color:var(--blue-700);">${r.visits}x</td>
        <td style="font-size:13px;color:var(--gray-400);">${r.last}</td>
        <td>${r.status === 'active' ? '<span class="badge green">Aktif</span>' : '<span class="badge gray">Tidak Aktif</span>'}</td>
        <td>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button class="action-btn" onclick="openDetail('pasien', ${i})">Detail</button>
            <button class="action-btn" onclick="openModal('pasien-edit', ${i})">Edit</button>
            ${r.status === 'active'
              ? `<button class="action-btn danger" onclick="toggleBlokirPasien(${i})">Blokir</button>`
              : `<button class="action-btn success" onclick="toggleBlokirPasien(${i})">Aktifkan</button>`}
          </div>
        </td>
      </tr>
    `;
    }).join('');
  }
}

function toggleBlokirPasien(i) {
  const item = PASIEN_DATA[i];
  if (item.status === 'active') {
    openConfirm({
      icon: '🚫',
      title: 'Blokir Pasien?',
      msg: `Akun ${item.name} akan dinonaktifkan dan tidak bisa membuat booking baru.`,
      action: () => {
        item.status = 'inactive';
        renderPasien();
        persistState();
        showToast(`🚫 ${item.name} diblokir`, 'red');
      }
    });
  } else {
    item.status = 'active';
    renderPasien();
    persistState();
    showToast(`✅ ${item.name} diaktifkan kembali`, 'green');
  }
}

/* ══════════════════════════════════════════════════════════════
   RENDER: DOKTER
   ══════════════════════════════════════════════════════════════ */
function renderDokter() {
  const search = (document.getElementById('dokterSearch').value || '').toLowerCase();
  const fStatus = document.getElementById('dokterFilterStatus').value;

  const filtered = DOKTER_DATA.filter(r =>
    (!search || r.name.toLowerCase().includes(search) || r.spec.toLowerCase().includes(search)) &&
    (!fStatus || r.status === fStatus)
  );

  const tbody = document.getElementById('dokterTbody');
  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7"><div class="empty-state"><div class="empty-state-icon">👩‍⚕️</div><h3>Tidak ada dokter</h3><p>Tidak ditemukan data yang cocok dengan filter ini.</p></div></td></tr>`;
  } else {
    tbody.innerHTML = filtered.map((r) => {
      const i = DOKTER_DATA.indexOf(r);
      return `
      <tr>
        <td>
          <div style="display:flex;align-items:center;gap:10px;">
            <div class="td-avatar" style="background:var(--teal-400);color:#fff;">${r.init}</div>
            <div class="td-name">${r.name}</div>
          </div>
        </td>
        <td><span class="doc-spec-chip">${r.spec}</span></td>
        <td style="font-size:12px;color:var(--gray-600);">${r.klinik}</td>
        <td style="font-size:12px;color:var(--gray-400);">${r.jadwal}</td>
        <td style="font-weight:700;color:var(--blue-700);">${r.pasien}</td>
        <td>${r.status === 'active' ? '<span class="badge green">Aktif</span>' : '<span class="badge gray">Off</span>'}</td>
        <td>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button class="action-btn" onclick="openDetail('dokter', ${i})">Jadwal</button>
            <button class="action-btn" onclick="openModal('dokter-edit', ${i})">Edit</button>
            <button class="action-btn danger" onclick="confirmDeleteDokter(${i})">Hapus</button>
          </div>
        </td>
      </tr>
    `;
    }).join('');
  }
}

function confirmDeleteDokter(i) {
  const item = DOKTER_DATA[i];
  openConfirm({
    icon: '🗑️',
    title: 'Hapus Dokter?',
    msg: `${item.name} akan dihapus dari daftar dokter MedQueue.`,
    action: () => {
      DOKTER_DATA.splice(i, 1);
      renderDokter();
      renderBebanDokter();
      persistState();
      showToast(`🗑️ ${item.name} dihapus`, 'red');
    }
  });
}

/* ══════════════════════════════════════════════════════════════
   RENDER: KLINIK
   ══════════════════════════════════════════════════════════════ */
function renderKlinik() {
  const search = (document.getElementById('klinikSearch').value || '').toLowerCase();
  const fStatus = document.getElementById('klinikFilterStatus').value;

  const filtered = KLINIK_DATA.filter(k =>
    (!search || k.name.toLowerCase().includes(search) || k.address.toLowerCase().includes(search)) &&
    (!fStatus || k.status === fStatus)
  );

  const grid = document.getElementById('klinikAdminGrid');
  if (filtered.length === 0) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><div class="empty-state-icon">🏥</div><h3>Tidak ada klinik</h3><p>Tidak ditemukan data yang cocok dengan filter ini.</p></div>`;
    return;
  }

  const statusLabel = { open:'Buka', busy:'Ramai', closed:'Tutup' };
  const statusColor = { open:'green', busy:'amber', closed:'red' };

  grid.innerHTML = filtered.map((k) => {
    const i = KLINIK_DATA.indexOf(k);
    return `
    <div class="klinik-admin-card">
      <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px;margin-bottom:14px;">
        <div style="display:flex;align-items:center;gap:12px;">
          <div style="font-size:28px;">${k.icon}</div>
          <div>
            <div style="font-size:14px;font-weight:800;color:var(--blue-900);">${k.name}</div>
            <div style="font-size:11px;color:var(--gray-400);margin-top:2px;">${k.address}</div>
          </div>
        </div>
        <span class="badge ${statusColor[k.status]}">${statusLabel[k.status]}</span>
      </div>
      <div style="display:flex;gap:10px;margin-bottom:14px;">
        <div style="flex:1;background:var(--gray-50);border-radius:8px;padding:10px;text-align:center;">
          <div style="font-size:16px;font-weight:800;color:var(--blue-700);">${k.antrian}</div>
          <div style="font-size:10px;color:var(--gray-400);font-weight:600;margin-top:2px;">Antrian Hari Ini</div>
        </div>
        <div style="flex:1;background:var(--gray-50);border-radius:8px;padding:10px;text-align:center;">
          <div style="font-size:16px;font-weight:800;color:var(--blue-700);">⭐ ${k.rating}</div>
          <div style="font-size:10px;color:var(--gray-400);font-weight:600;margin-top:2px;">Rating</div>
        </div>
      </div>
      <div style="display:flex;gap:8px;">
        <button class="action-btn" style="flex:1;" onclick="openDetail('klinik', ${i})">Detail</button>
        <button class="action-btn" style="flex:1;" onclick="openModal('klinik-edit', ${i})">Edit</button>
        <button class="action-btn danger" onclick="confirmDeleteKlinik(${i})">Hapus</button>
      </div>
    </div>
  `;
  }).join('');
}

function confirmDeleteKlinik(i) {
  const item = KLINIK_DATA[i];
  openConfirm({
    icon: '🗑️',
    title: 'Hapus Klinik?',
    msg: `${item.name} akan dihapus dari daftar klinik mitra MedQueue.`,
    action: () => {
      KLINIK_DATA.splice(i, 1);
      renderKlinik();
      persistState();
      showToast(`🗑️ ${item.name} dihapus`, 'red');
    }
  });
}

/* ══════════════════════════════════════════════════════════════
   DASHBOARD WIDGETS
   ══════════════════════════════════════════════════════════════ */
function renderLiveQueue() {
  const list = document.getElementById('liveQueueList');
  const active = ANTRIAN_DATA.slice(0, 6);
  if (active.length === 0) {
    list.innerHTML = `<div class="empty-state"><div class="empty-state-icon">🔢</div><h3>Tidak ada antrian</h3><p>Semua pasien sudah dilayani hari ini.</p></div>`;
  } else {
    list.innerHTML = active.map(r => `
      <div class="queue-row">
        <div class="queue-avatar">${r.init}</div>
        <div>
          <div class="queue-patient-name">${r.name}</div>
          <div class="queue-patient-doc">${r.doc}</div>
        </div>
        <div style="display:flex;align-items:center;gap:8px;margin-left:auto;">
          <span class="queue-status-badge ${r.status}">${r.status === 'serving' ? '🟢 Dilayani' : '⏳ Menunggu'}</span>
          <span class="queue-num">${r.num}</span>
        </div>
      </div>
    `).join('');
  }
  document.getElementById('liveWaitingCount').textContent =
    ANTRIAN_DATA.filter(a => a.status === 'waiting').length + ' menunggu';
}

function renderActivityFeed() {
  const list = document.getElementById('activityFeedList');
  list.innerHTML = ACTIVITY_DATA.map(a => `
    <div class="activity-item">
      <div class="activity-dot ${a.dot}"></div>
      <div>
        <div class="activity-text">${a.html}</div>
        <div class="activity-time">${a.time}</div>
      </div>
    </div>
  `).join('');
}

function renderBebanDokter() {
  const list = document.getElementById('bebanDokterList');
  const max = Math.max(...DOKTER_DATA.map(d => d.pasien), 1);
  const colorCycle = ['blue','teal','blue','amber','amber'];
  list.innerHTML = DOKTER_DATA.map((d, idx) => `
    <div class="progress-bar-row">
      <div class="pb-meta"><span class="pb-label">${d.name}</span><span class="pb-val">${d.pasien} pasien</span></div>
      <div class="pb-track"><div class="pb-fill ${colorCycle[idx % colorCycle.length]}" style="width:${Math.round((d.pasien/max)*100)}%"></div></div>
    </div>
  `).join('');
}

function renderDistribusiDokter() {
  const list = document.getElementById('distribusiDokterList');
  const total = DOKTER_DATA.reduce((s,d) => s + d.pasien, 0) || 1;
  const colorCycle = ['blue','teal','blue','amber','amber'];
  list.innerHTML = DOKTER_DATA.map((d, idx) => {
    const pct = Math.round((d.pasien/total)*100);
    return `
    <div class="progress-bar-row">
      <div class="pb-meta"><span class="pb-label">${d.name} (${d.spec})</span><span class="pb-val">${pct}%</span></div>
      <div class="pb-track"><div class="pb-fill ${colorCycle[idx % colorCycle.length]}" style="width:${pct}%"></div></div>
    </div>
  `;
  }).join('');
}

function renderPerformaKlinik() {
  const list = document.getElementById('performaKlinikList');
  const sorted = [...KLINIK_DATA].sort((a,b) => parseFloat(b.rating) - parseFloat(a.rating));
  const colorCycle = ['blue','teal','blue','amber','amber'];
  list.innerHTML = sorted.map((k, idx) => `
    <div class="progress-bar-row">
      <div class="pb-meta"><span class="pb-label">${k.name}</span><span class="pb-val">⭐ ${k.rating}</span></div>
      <div class="pb-track"><div class="pb-fill ${colorCycle[idx % colorCycle.length]}" style="width:${parseFloat(k.rating)/5*100}%"></div></div>
    </div>
  `).join('');
}

/* ── BAR CHARTS ── */
const WEEKLY = [
  { day:'Sen', val:32 }, { day:'Sel', val:45 }, { day:'Rab', val:47 },
  { day:'Kam', val:38 }, { day:'Jum', val:52 }, { day:'Sab', val:28 }, { day:'Min', val:14 }
];
const MONTHLY = [
  { label:'Jan', val:890 }, { label:'Feb', val:940 }, { label:'Mar', val:1020 },
  { label:'Apr', val:980 }, { label:'Mei', val:1180 }, { label:'Jun', val:1248 }
];

function buildBarChart(elId, data, labelKey, valKey) {
  const el = document.getElementById(elId);
  if (!el) return;
  const max = Math.max(...data.map(d => d[valKey]));
  el.innerHTML = data.map(d => {
    const h = Math.round((d[valKey] / max) * 85);
    const isPeak = d[valKey] === max;
    return `
      <div class="bar-col">
        <div class="bar-fill ${isPeak ? 'peak' : ''}" style="height:${h}%;"></div>
        <div class="bar-label">${d[labelKey]}</div>
      </div>
    `;
  }).join('');
}

/* ══════════════════════════════════════════════════════════════
   GLOBAL SEARCH (topbar)
   ══════════════════════════════════════════════════════════════ */
function handleGlobalSearch(q) {
  const box = document.getElementById('globalSearchResults');
  const term = (q || '').trim().toLowerCase();
  if (!term) { box.classList.remove('show'); box.innerHTML = ''; return; }

  const pasienHits = PASIEN_DATA.filter(p => p.name.toLowerCase().includes(term) || p.username.toLowerCase().includes(term)).slice(0,4);
  const antrianHits = ANTRIAN_DATA.filter(a => a.name.toLowerCase().includes(term) || a.num.toLowerCase().includes(term)).slice(0,4);
  const dokterHits = DOKTER_DATA.filter(d => d.name.toLowerCase().includes(term) || d.spec.toLowerCase().includes(term)).slice(0,4);

  if (!pasienHits.length && !antrianHits.length && !dokterHits.length) {
    box.innerHTML = `<div class="tsr-empty">Tidak ditemukan hasil untuk "${q}"</div>`;
    box.classList.add('show');
    return;
  }

  let html = '';
  if (antrianHits.length) {
    html += `<div class="tsr-group-label">Antrian</div>` + antrianHits.map(a => `
      <div class="tsr-item" onclick="jumpToResult('antrian','${a.num}')">
        <div class="queue-avatar" style="width:28px;height:28px;font-size:10px;">${a.init}</div>
        <div><div class="tsr-item-name">${a.name}</div><div class="tsr-item-sub">${a.num} · ${a.doc}</div></div>
      </div>`).join('');
  }
  if (pasienHits.length) {
    html += `<div class="tsr-group-label">Pasien</div>` + pasienHits.map(p => `
      <div class="tsr-item" onclick="jumpToResult('pasien','${p.username}')">
        <div class="queue-avatar" style="width:28px;height:28px;font-size:10px;">${p.init}</div>
        <div><div class="tsr-item-name">${p.name}</div><div class="tsr-item-sub">@${p.username}</div></div>
      </div>`).join('');
  }
  if (dokterHits.length) {
    html += `<div class="tsr-group-label">Dokter</div>` + dokterHits.map(d => `
      <div class="tsr-item" onclick="jumpToResult('dokter','${d.name}')">
        <div class="queue-avatar" style="width:28px;height:28px;font-size:10px;">${d.init}</div>
        <div><div class="tsr-item-name">${d.name}</div><div class="tsr-item-sub">${d.spec}</div></div>
      </div>`).join('');
  }
  box.innerHTML = html;
  box.classList.add('show');
}

function jumpToResult(page, term) {
  document.getElementById('globalSearchResults').classList.remove('show');
  document.getElementById('globalSearchInput').value = '';
  const navIndex = { antrian:1, booking:2, pasien:3, dokter:4, klinik:5 }[page];
  const btn = document.querySelectorAll('.nav-item')[navIndex];
  showPage(page, btn);
  setTimeout(() => {
    const searchBox = document.getElementById(page + 'Search');
    if (searchBox) { searchBox.value = term; searchBox.dispatchEvent(new Event('input')); }
  }, 60);
}

document.addEventListener('click', (e) => {
  const wrap = document.querySelector('.topbar-search');
  if (wrap && !wrap.contains(e.target)) {
    document.getElementById('globalSearchResults').classList.remove('show');
  }
});

/* ══════════════════════════════════════════════════════════════
   MODAL — dynamic add/edit forms
   ══════════════════════════════════════════════════════════════ */
let currentModal = { type: null, index: null };

function dokterOptions(selected) {
  return DOKTER_DATA.map(d => `<option value="${d.name}" ${d.name===selected?'selected':''}>${d.name} (${d.spec})</option>`).join('');
}
function klinikOptions(selected) {
  return KLINIK_DATA.map(k => `<option value="${k.name}" ${k.name===selected?'selected':''}>${k.name}</option>`).join('');
}

function openModal(type, index) {
  currentModal = { type, index: index === undefined ? null : index };
  const titleMap = {
    'antrian-add': 'Tambah Antrian Manual',
    'booking-add': 'Tambah Booking Manual',
    'booking-edit': 'Edit Booking',
    'pasien-add': 'Tambah Pasien',
    'pasien-edit': 'Edit Data Pasien',
    'dokter-add': 'Tambah Dokter',
    'dokter-edit': 'Edit Dokter',
    'klinik-add': 'Tambah Klinik',
    'klinik-edit': 'Edit Klinik',
  };
  document.getElementById('modalTitle').textContent = titleMap[type] || 'Form';
  document.getElementById('modalBody').innerHTML = buildModalForm(type, index);
  document.getElementById('modalOverlay').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function buildModalForm(type, index) {
  if (type === 'antrian-add') {
    return `
      <div class="form-field" data-field="name">
        <label>Nama Pasien</label>
        <input type="text" id="f_name" placeholder="Masukkan nama pasien">
        <div class="field-error">Nama pasien wajib diisi</div>
      </div>
      <div class="form-row">
        <div class="form-field" data-field="doc">
          <label>Dokter</label>
          <select id="f_doc"><option value="">Pilih dokter</option>${dokterOptions()}</select>
          <div class="field-error">Pilih dokter</div>
        </div>
        <div class="form-field" data-field="jam">
          <label>Jam Booking</label>
          <input type="time" id="f_jam">
          <div class="field-error">Jam wajib diisi</div>
        </div>
      </div>
      <div class="form-field"><label>Nomor Antrian (opsional)</label><input type="text" id="f_num" placeholder="Kosongkan untuk otomatis"></div>
    `;
  }
  if (type === 'booking-add' || type === 'booking-edit') {
    const b = type === 'booking-edit' ? BOOKING_DATA[index] : null;
    return `
      <div class="form-field" data-field="name">
        <label>Nama Pasien</label>
        <input type="text" id="f_name" value="${b ? b.name : ''}" placeholder="Masukkan nama pasien">
        <div class="field-error">Nama pasien wajib diisi</div>
      </div>
      <div class="form-row">
        <div class="form-field" data-field="doc">
          <label>Dokter</label>
          <select id="f_doc"><option value="">Pilih dokter</option>${dokterOptions(b ? b.doc : null)}</select>
          <div class="field-error">Pilih dokter</div>
        </div>
        <div class="form-field" data-field="klinik">
          <label>Klinik</label>
          <select id="f_klinik"><option value="">Pilih klinik</option>${klinikOptions(b ? b.klinik : null)}</select>
          <div class="field-error">Pilih klinik</div>
        </div>
      </div>
      <div class="form-row">
        <div class="form-field" data-field="tgl">
          <label>Tanggal</label>
          <input type="date" id="f_tgl">
          <div class="field-error">Tanggal wajib diisi</div>
        </div>
        <div class="form-field" data-field="jam">
          <label>Jam</label>
          <input type="time" id="f_jam" value="${b ? b.jam : ''}">
          <div class="field-error">Jam wajib diisi</div>
        </div>
      </div>
      <div class="form-field">
        <label>Status</label>
        <select id="f_status">
          <option value="pending" ${b && b.status==='pending'?'selected':''}>Menunggu</option>
          <option value="confirmed" ${b && b.status==='confirmed'?'selected':''}>Dikonfirmasi</option>
          <option value="cancelled" ${b && b.status==='cancelled'?'selected':''}>Dibatal</option>
        </select>
      </div>
    `;
  }
  if (type === 'pasien-add' || type === 'pasien-edit') {
    const p = type === 'pasien-edit' ? PASIEN_DATA[index] : null;
    return `
      <div class="form-field" data-field="name">
        <label>Nama Lengkap</label>
        <input type="text" id="f_name" value="${p ? p.name : ''}" placeholder="Masukkan nama lengkap">
        <div class="field-error">Nama wajib diisi</div>
      </div>
      <div class="form-field" data-field="username">
        <label>Username</label>
        <input type="text" id="f_username" value="${p ? p.username : ''}" placeholder="Username unik pasien">
        <div class="field-error">Username wajib diisi</div>
      </div>
      <div class="form-field">
        <label>Status</label>
        <select id="f_status">
          <option value="active" ${p && p.status==='active'?'selected':''}>Aktif</option>
          <option value="inactive" ${p && p.status==='inactive'?'selected':''}>Tidak Aktif</option>
        </select>
      </div>
    `;
  }
  if (type === 'dokter-add' || type === 'dokter-edit') {
    const d = type === 'dokter-edit' ? DOKTER_DATA[index] : null;
    return `
      <div class="form-field" data-field="name">
        <label>Nama Dokter</label>
        <input type="text" id="f_name" value="${d ? d.name : ''}" placeholder="Contoh: Dr. Nama Lengkap">
        <div class="field-error">Nama dokter wajib diisi</div>
      </div>
      <div class="form-row">
        <div class="form-field" data-field="spec">
          <label>Spesialisasi</label>
          <input type="text" id="f_spec" value="${d ? d.spec : ''}" placeholder="Umum / Gigi / Anak ...">
          <div class="field-error">Spesialisasi wajib diisi</div>
        </div>
        <div class="form-field" data-field="klinik">
          <label>Klinik</label>
          <select id="f_klinik"><option value="">Pilih klinik</option>${klinikOptions(d ? d.klinik : null)}</select>
          <div class="field-error">Pilih klinik</div>
        </div>
      </div>
      <div class="form-field"><label>Jadwal Praktek</label><input type="text" id="f_jadwal" value="${d ? d.jadwal : ''}" placeholder="Contoh: Sen–Jum 08:00–15:00"></div>
      <div class="form-field">
        <label>Status</label>
        <select id="f_status">
          <option value="active" ${d && d.status==='active'?'selected':''}>Aktif</option>
          <option value="off" ${d && d.status==='off'?'selected':''}>Off</option>
        </select>
      </div>
    `;
  }
  if (type === 'klinik-add' || type === 'klinik-edit') {
    const k = type === 'klinik-edit' ? KLINIK_DATA[index] : null;
    return `
      <div class="form-row">
        <div class="form-field"><label>Ikon</label>
          <select id="f_icon">
            ${['🏥','💊','🏨','✨','🌿','🩺'].map(ic => `<option value="${ic}" ${k && k.icon===ic?'selected':''}>${ic}</option>`).join('')}
          </select>
        </div>
        <div class="form-field" data-field="name">
          <label>Nama Klinik</label>
          <input type="text" id="f_name" value="${k ? k.name : ''}" placeholder="Nama klinik">
          <div class="field-error">Nama klinik wajib diisi</div>
        </div>
      </div>
      <div class="form-field" data-field="address">
        <label>Alamat</label>
        <input type="text" id="f_address" value="${k ? k.address : ''}" placeholder="Alamat lengkap klinik">
        <div class="field-error">Alamat wajib diisi</div>
      </div>
      <div class="form-row">
        <div class="form-field">
          <label>Status</label>
          <select id="f_status">
            <option value="open" ${k && k.status==='open'?'selected':''}>Buka</option>
            <option value="busy" ${k && k.status==='busy'?'selected':''}>Ramai</option>
            <option value="closed" ${k && k.status==='closed'?'selected':''}>Tutup</option>
          </select>
        </div>
        <div class="form-field"><label>Rating</label><input type="number" id="f_rating" min="1" max="5" step="0.1" value="${k ? k.rating : '4.5'}"></div>
      </div>
    `;
  }
  return '<p style="color:var(--gray-400);font-size:13px;">Form tidak tersedia.</p>';
}

function clearFieldErrors() {
  document.querySelectorAll('#modalBody .form-field').forEach(f => f.classList.remove('has-error'));
  document.querySelectorAll('#modalBody input, #modalBody select').forEach(el => el.classList.remove('invalid'));
}

function markFieldError(fieldName) {
  const wrap = document.querySelector(`#modalBody [data-field="${fieldName}"]`);
  if (wrap) {
    wrap.classList.add('has-error');
    const input = wrap.querySelector('input, select');
    if (input) input.classList.add('invalid');
  }
}

function saveModal() {
  clearFieldErrors();
  const { type, index } = currentModal;
  let valid = true;
  const val = id => { const el = document.getElementById(id); return el ? el.value.trim() : ''; };

  if (type === 'antrian-add') {
    const name = val('f_name'), doc = val('f_doc'), jam = val('f_jam');
    if (!name) { markFieldError('name'); valid = false; }
    if (!doc) { markFieldError('doc'); valid = false; }
    if (!jam) { markFieldError('jam'); valid = false; }
    if (!valid) { showToast('⚠️ Lengkapi semua data wajib', 'amber'); return; }
    const docObj = DOKTER_DATA.find(d => d.name === doc);
    const prefix = docObj ? docObj.spec[0].toUpperCase() : 'A';
    const existingNums = ANTRIAN_DATA.filter(a => a.num.startsWith(prefix)).map(a => parseInt(a.num.split('-')[1]) || 0);
    const nextNum = Math.max(0, ...existingNums) + 1;
    const num = val('f_num') || `${prefix}-${String(nextNum).padStart(2,'0')}`;
    ANTRIAN_DATA.push({ num, name, init: initialsFromName(name), doc, spec: docObj ? docObj.spec : '', jam, status: 'waiting' });
    logActivity('blue', `<strong>${name}</strong> ditambahkan ke antrian ${doc}`);
    renderAntrian();
    persistState();
    closeModal();
    showToast(`✅ Antrian ${num} untuk ${name} ditambahkan`, 'green');
    return;
  }

  if (type === 'booking-add' || type === 'booking-edit') {
    const name = val('f_name'), doc = val('f_doc'), klinik = val('f_klinik'), tgl = val('f_tgl'), jam = val('f_jam'), status = val('f_status');
    if (!name) { markFieldError('name'); valid = false; }
    if (!doc) { markFieldError('doc'); valid = false; }
    if (!klinik) { markFieldError('klinik'); valid = false; }
    if (type === 'booking-add' && !tgl) { markFieldError('tgl'); valid = false; }
    if (!jam) { markFieldError('jam'); valid = false; }
    if (!valid) { showToast('⚠️ Lengkapi semua data wajib', 'amber'); return; }
    const tglDisplay = tgl ? formatDateID(tgl) : (BOOKING_DATA[index] ? BOOKING_DATA[index].tgl : '');
    const record = { name, init: initialsFromName(name), doc, tgl: tglDisplay, jam, klinik, status: status || 'pending' };
    if (type === 'booking-edit') {
      BOOKING_DATA[index] = record;
      showToast(`✅ Booking ${name} diperbarui`, 'green');
    } else {
      BOOKING_DATA.push(record);
      logActivity('blue', `<strong>${name}</strong> menambahkan booking manual dengan ${doc}`);
      showToast(`✅ Booking ${name} ditambahkan`, 'green');
    }
    renderBooking();
    persistState();
    closeModal();
    return;
  }

  if (type === 'pasien-add' || type === 'pasien-edit') {
    const name = val('f_name'), username = val('f_username'), status = val('f_status');
    if (!name) { markFieldError('name'); valid = false; }
    if (!username) { markFieldError('username'); valid = false; }
    const dupUsername = PASIEN_DATA.some((p, idx) => p.username.toLowerCase() === username.toLowerCase() && idx !== index);
    if (username && dupUsername) {
      markFieldError('username');
      showToast('⚠️ Username sudah digunakan pasien lain', 'amber');
      return;
    }
    if (!valid) { showToast('⚠️ Lengkapi semua data wajib', 'amber'); return; }
    if (type === 'pasien-edit') {
      const p = PASIEN_DATA[index];
      p.name = name; p.init = initialsFromName(name); p.username = username; p.status = status;
      showToast(`✅ Data ${name} diperbarui`, 'green');
    } else {
      PASIEN_DATA.push({ name, init: initialsFromName(name), username, visits: 0, last: '—', status: status || 'active' });
      showToast(`✅ Pasien ${name} ditambahkan`, 'green');
    }
    renderPasien();
    persistState();
    closeModal();
    return;
  }

  if (type === 'dokter-add' || type === 'dokter-edit') {
    const name = val('f_name'), spec = val('f_spec'), klinik = val('f_klinik'), jadwal = val('f_jadwal'), status = val('f_status');
    if (!name) { markFieldError('name'); valid = false; }
    if (!spec) { markFieldError('spec'); valid = false; }
    if (!klinik) { markFieldError('klinik'); valid = false; }
    if (!valid) { showToast('⚠️ Lengkapi semua data wajib', 'amber'); return; }
    if (type === 'dokter-edit') {
      const d = DOKTER_DATA[index];
      const oldName = d.name;
      d.name = name; d.init = initialsFromName(name); d.spec = spec; d.klinik = klinik; d.jadwal = jadwal; d.status = status;
      ANTRIAN_DATA.forEach(a => { if (a.doc === oldName) a.doc = name; });
      BOOKING_DATA.forEach(b => { if (b.doc === oldName) b.doc = name; });
      showToast(`✅ Data ${name} diperbarui`, 'green');
    } else {
      DOKTER_DATA.push({ name, init: initialsFromName(name), spec, klinik, jadwal: jadwal || 'Belum diatur', pasien: 0, status: status || 'active' });
      showToast(`✅ Dokter ${name} ditambahkan`, 'green');
    }
    renderDokter();
    renderBebanDokter();
    renderDistribusiDokter();
    renderAntrian();
    persistState();
    closeModal();
    return;
  }

  if (type === 'klinik-add' || type === 'klinik-edit') {
    const icon = val('f_icon'), name = val('f_name'), address = val('f_address'), status = val('f_status'), rating = val('f_rating');
    if (!name) { markFieldError('name'); valid = false; }
    if (!address) { markFieldError('address'); valid = false; }
    if (!valid) { showToast('⚠️ Lengkapi semua data wajib', 'amber'); return; }
    if (type === 'klinik-edit') {
      const k = KLINIK_DATA[index];
      const oldName = k.name;
      k.icon = icon; k.name = name; k.address = address; k.status = status; k.rating = rating || '4.5';
      DOKTER_DATA.forEach(d => { if (d.klinik === oldName) d.klinik = name; });
      BOOKING_DATA.forEach(b => { if (b.klinik === oldName) b.klinik = name; });
      showToast(`✅ ${name} diperbarui`, 'green');
    } else {
      KLINIK_DATA.push({ icon, name, address, status, rating: rating || '4.5', antrian: 0 });
      showToast(`✅ Klinik ${name} ditambahkan`, 'green');
    }
    renderKlinik();
    renderPerformaKlinik();
    persistState();
    closeModal();
    return;
  }
}

function formatDateID(isoDate) {
  const days = ['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
  const months = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agt','Sep','Okt','Nov','Des'];
  const d = new Date(isoDate + 'T00:00:00');
  return `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

function closeModal() {
  document.getElementById('modalOverlay').classList.remove('open');
  document.body.style.overflow = '';
  currentModal = { type: null, index: null };
}
function closeModalIfBg(e) { if (e.target === document.getElementById('modalOverlay')) closeModal(); }

/* ══════════════════════════════════════════════════════════════
   DETAIL VIEW (read-only)
   ══════════════════════════════════════════════════════════════ */
function openDetail(type, index) {
  let title = 'Detail', rows = [];
  if (type === 'pasien') {
    const p = PASIEN_DATA[index];
    title = 'Detail Pasien';
    rows = [
      ['Nama', p.name], ['Username', '@' + p.username],
      ['Total Kunjungan', p.visits + 'x'], ['Terakhir Kunjungan', p.last],
      ['Status', p.status === 'active' ? 'Aktif' : 'Tidak Aktif'],
    ];
  } else if (type === 'dokter') {
    const d = DOKTER_DATA[index];
    title = 'Jadwal Dokter';
    rows = [
      ['Nama', d.name], ['Spesialisasi', d.spec], ['Klinik', d.klinik],
      ['Jadwal Praktek', d.jadwal], ['Pasien Hari Ini', d.pasien],
      ['Status', d.status === 'active' ? 'Aktif' : 'Off'],
    ];
  } else if (type === 'klinik') {
    const k = KLINIK_DATA[index];
    title = 'Detail Klinik';
    rows = [
      ['Nama', `${k.icon} ${k.name}`], ['Alamat', k.address],
      ['Status', k.status === 'open' ? 'Buka' : k.status === 'busy' ? 'Ramai' : 'Tutup'],
      ['Rating', '⭐ ' + k.rating], ['Antrian Hari Ini', k.antrian],
    ];
  }
  document.getElementById('modalTitle').textContent = title;
  document.getElementById('modalBody').innerHTML = rows.map(r => `<div class="detail-row"><span>${r[0]}</span><span>${r[1]}</span></div>`).join('');
  document.getElementById('modalFooter').innerHTML = `<button class="btn-primary" onclick="closeModal()" style="width:100%;">Tutup</button>`;
  document.getElementById('modalOverlay').classList.add('open');
  document.body.style.overflow = 'hidden';
  currentModal = { type: null, index: null };
}

/* restore default footer whenever a non-detail modal opens */
const _openModalOriginal = openModal;
openModal = function(type, index) {
  document.getElementById('modalFooter').innerHTML = `
    <button class="btn-secondary" onclick="closeModal()">Batal</button>
    <button class="btn-primary" id="modalSaveBtn" onclick="saveModal()">Simpan</button>
  `;
  _openModalOriginal(type, index);
};

/* ══════════════════════════════════════════════════════════════
   CONFIRM DIALOG
   ══════════════════════════════════════════════════════════════ */
function openConfirm({ icon, title, msg, action }) {
  document.getElementById('confirmIcon').textContent = icon || '⚠️';
  document.getElementById('confirmTitle').textContent = title || 'Konfirmasi';
  document.getElementById('confirmMsg').textContent = msg || 'Apakah anda yakin?';
  const btn = document.getElementById('confirmActionBtn');
  const newBtn = btn.cloneNode(true);
  btn.parentNode.replaceChild(newBtn, btn);
  newBtn.addEventListener('click', () => { action(); closeConfirm(); });
  document.getElementById('confirmOverlay').classList.add('open');
}
function closeConfirm() {
  document.getElementById('confirmOverlay').classList.remove('open');
}

/* ══════════════════════════════════════════════════════════════
   LAPORAN — export CSV
   ══════════════════════════════════════════════════════════════ */
function exportLaporan() {
  const rows = [['Dokter','Spesialisasi','Klinik','Pasien Hari Ini','Status']];
  DOKTER_DATA.forEach(d => rows.push([d.name, d.spec, d.klinik, d.pasien, d.status]));
  const csv = rows.map(r => r.map(c => `"${String(c).replace(/"/g,'""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'laporan-medqueue.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('⬇ Laporan CSV diunduh', 'green');
}

/* ══════════════════════════════════════════════════════════════
   PENGATURAN
   ══════════════════════════════════════════════════════════════ */
function saveSettings() {
  const newName = document.getElementById('pengaturanAdminName').value.trim();
  const newUser = document.getElementById('pengaturanUsername').value.trim();
  if (!newName || !newUser) {
    showToast('⚠️ Nama dan username tidak boleh kosong', 'amber');
    return;
  }
  adminUser.name = newName;
  document.getElementById('sidebarName').textContent = newName;
  document.getElementById('sidebarAvatar').textContent = initialsFromName(newName);
  showToast('✅ Pengaturan disimpan', 'green');
}

function confirmResetData() {
  openConfirm({
    icon: '⚠️',
    title: 'Reset Semua Data?',
    msg: 'Semua perubahan pada antrian, booking, pasien, dokter, dan klinik akan dikembalikan ke data demo awal.',
    action: async () => {
      loadState(cloneDefaults());
      await persistState();
      renderAll();
      showToast('♻️ Data berhasil di-reset', 'blue');
    }
  });
}

/* ══════════════════════════════════════════════════════════════
   TOAST
   ══════════════════════════════════════════════════════════════ */
let toastTimer = null;
function showToast(msg, type = 'blue') {
  const toast = document.getElementById('adminToast');
  const bar = toast.querySelector('.admin-toast-bar');
  const colors = { blue: 'var(--blue-500)', green: 'var(--teal-400)', red: 'var(--red-500)', amber: 'var(--amber-500)' };
  document.getElementById('toastText').textContent = msg;
  bar.style.background = colors[type] || colors.blue;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
}

/* ── CLOCK ── */
function updateClock() {
  const now = new Date();
  const days = ['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
  const months = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agt','Sep','Okt','Nov','Des'];
  document.getElementById('topbarTime').textContent =
    `${days[now.getDay()]}, ${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()} · ${now.toTimeString().slice(0,5)} WIB`;
}

/* ══════════════════════════════════════════════════════════════
   RENDER ALL / INIT
   ══════════════════════════════════════════════════════════════ */
function renderAll() {
  renderAntrian();
  renderBooking();
  renderPasien();
  renderDokter();
  renderKlinik();
  renderActivityFeed();
  renderBebanDokter();
  renderDistribusiDokter();
  renderPerformaKlinik();
  buildBarChart('barChart', WEEKLY, 'day', 'val');
  buildBarChart('barChartMonthly', MONTHLY, 'label', 'val');
}

async function initDashboard() {
  await loadInitialState();
  renderAll();
  updateClock();
  setInterval(updateClock, 60000);

  setTimeout(() => {
    document.querySelectorAll('#page-dashboard .reveal').forEach(el => el.classList.add('visible'));
  }, 100);

  // Simulate gentle live updates to the dashboard stat (cosmetic only)
  setInterval(() => {
    const stat = document.getElementById('statAntrian');
    if (stat) { stat.textContent = parseInt(stat.textContent) + 1; }
  }, 15000);
}
