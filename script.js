// ==========================================
// 1. KONFIGURASI UTAMA
// ==========================================
// Ganti dengan URL Web App Apps Script Anda yang sudah di-deploy ulang
const ENDPOINT_URL = "https://script.google.com/macros/s/AKfycbxu4Rb4tCZI-_IBLpCwhcFfSQZRlPXQEoggcFKWl68FHVWy15JqnqxeZZnnRPFVt6aDrg/exec"; 

const JABATAN_LIST = [
    { id: 'ketua_umum', label: 'Ketua Umum', type: 'core' },
    { id: 'ketua_1', label: 'Ketua I', type: 'core' },
    { id: 'ketua_2', label: 'Ketua II', type: 'core' },
    { id: 'sekretaris_1', label: 'Sekretaris I', type: 'core' },
    { id: 'sekretaris_2', label: 'Sekretaris II', type: 'core' },
    { id: 'bendahara_1', label: 'Bendahara I', type: 'core' },
    { id: 'bendahara_2', label: 'Bendahara II', type: 'core' },
    { id: 'koor_1', label: 'Koordinator Kelas 1', type: 'field' },
    { id: 'koor_2', label: 'Koordinator Kelas 2', type: 'field' },
    { id: 'koor_3', label: 'Koordinator Kelas 3', type: 'field' },
    { id: 'koor_4', label: 'Koordinator Kelas 4', type: 'field' },
    { id: 'koor_5', label: 'Koordinator Kelas 5', type: 'field' },
    { id: 'koor_6', label: 'Koordinator Kelas 6', type: 'field' },
    { id: 'pemandu_pancasila', label: 'Pemandu Pend. Pancasila', type: 'field' },
    { id: 'pemandu_indo', label: 'Pemandu B. Indonesia', type: 'field' },
    { id: 'pemandu_mtk', label: 'Pemandu Matematika', type: 'field' },
    { id: 'pemandu_ipas', label: 'Pemandu IPAS', type: 'field' },
    { id: 'pemandu_sb_1', label: 'Pemandu Seni Budaya I', type: 'field' },
    { id: 'pemandu_sb_2', label: 'Pemandu Seni Budaya II', type: 'field' },
    { id: 'pemandu_sb_3', label: 'Pemandu Seni Budaya III', type: 'field' },
    { id: 'pemandu_sb_4', label: 'Pemandu Seni Budaya IV', type: 'field' },
    { id: 'pemandu_plbj', label: 'Pemandu PLBJ', type: 'field' }
];

let globalStrukturData = [];
let globalAgendaData = [];
let itemsPerPage = 5;
let currentPage = 1;
let globalAdminPassword = "didikganteng";

// ==========================================
// 2. LOAD DATA SAAT WEBSITE DIBUKA
// ==========================================
document.addEventListener("DOMContentLoaded", function() {
    
    // FETCH DATA
    fetch(ENDPOINT_URL)
        .then(response => response.json())
        .then(response => {
            if (response.result === 'success') {
                const data = response.data;

                if (data.admin_password) {
                    globalAdminPassword = data.admin_password;
                    console.log("Password sistem dimuat.");
                }

                // 1. UPDATE HERO
                if (data.hero_background) {
                    const hero = document.querySelector('.hero-section');
                    const adminBg = document.getElementById('adminBgPreview');
                    if (hero) hero.style.backgroundImage = `linear-gradient(rgba(5, 44, 101, 0.9), rgba(5, 44, 101, 0.7)), url('${data.hero_background}')`;
                    if (adminBg) adminBg.src = data.hero_background;
                }
                if (data.hero_title) updateText('heroTitleDisplay', 'heroTitleInput', data.hero_title);
                if (data.hero_desc) updateText('heroDescDisplay', 'heroDescInput', data.hero_desc);

                // 2. UPDATE LOGO
                if (data.logo_url) {
                    const navbarLogo = document.getElementById('navbar-logo');
                    const defaultIcon = document.getElementById('default-icon');
                    if (navbarLogo) { navbarLogo.src = data.logo_url; navbarLogo.style.display = 'block'; if(defaultIcon) defaultIcon.style.display = 'none'; }
                    const publicLogo = document.getElementById('publicLogoDisplay');
                    if (publicLogo) publicLogo.src = data.logo_url;
                    const adminPreview = document.getElementById('previewLogoAdmin');
                    if (adminPreview) adminPreview.src = data.logo_url;
                    const favicon = document.getElementById('dynamic-favicon');
                    if (favicon) favicon.href = data.logo_url;
                }

                // 3. UPDATE MAKNA & TEXT EDITOR
                if (data.logo_meaning) updateEditor('publicMaknaDisplay', 'maknaLogoInput', data.logo_meaning);
                if (data.chairman_speech) updateEditor('publicKetuaTeks', 'sambutanInput', data.chairman_speech);
                if (data.visi_text) updateEditor('publicVisiDisplay', 'visiInput', data.visi_text);
                if (data.misi_text) updateEditor('publicMisiDisplay', 'misiInput', data.misi_text);

                // 4. UPDATE SAMBUTAN
                if (data.chairman_photo) {
                    const pubFoto = document.getElementById('publicKetuaFoto');
                    const admFoto = document.getElementById('previewKetuaAdmin');
                    if (pubFoto) pubFoto.src = data.chairman_photo;
                    if (admFoto) admFoto.src = data.chairman_photo;
                }
                if (data.chairman_name) updateText('publicKetuaNama', 'namaKetuaInput', data.chairman_name);

                // 5. UPDATE STRUKTUR
                if (data.struktur_data) {
                    try { globalStrukturData = JSON.parse(data.struktur_data); } catch (e) {}
                }
                renderUserStruktur(globalStrukturData);
                renderAdminStrukturForm(globalStrukturData);

                // 6. UPDATE AGENDA
                if (data.agenda_items && Array.isArray(data.agenda_items)) {
                    // Sort dari tanggal terbaru
                    globalAgendaData = data.agenda_items.sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal));
                    renderTopAgenda(globalAgendaData); // Index
                    renderAdminAgendaList(globalAgendaData); // Admin List
                } else {
                    renderAdminAgendaList([]); // Kosong
                }
            }
        })
        .catch(error => {
            console.error("Error:", error);
        })
        .finally(() => {
            const loader = document.getElementById('global-loader');
            if (loader) {
                setTimeout(() => { loader.style.opacity = '0'; loader.style.visibility = 'hidden'; }, 800);
            }
        });
});

// Helper Update Text Biasa
function updateText(displayId, inputId, text) {
    const display = document.getElementById(displayId);
    const input = document.getElementById(inputId);
    if (display) display.textContent = text;
    if (input) input.value = text;
}

// Helper Update Summernote/HTML
function updateEditor(displayId, inputId, htmlContent) {
    const display = document.getElementById(displayId);
    if (display) display.innerHTML = htmlContent;
    
    if (typeof $ !== 'undefined' && $('#' + inputId).length > 0) {
        $('#' + inputId).summernote('code', htmlContent);
    } else if (document.getElementById(inputId)) {
        document.getElementById(inputId).value = htmlContent;
    }
}


// ==========================================
// 3. FUNGSI STRUKTUR (RENDER)
// ==========================================
function renderUserStruktur(dataArray) {
    const coreContainer = document.getElementById('coreStrukturContainer');
    const modalContainer = document.getElementById('fullStrukturModalBody');
    if (!coreContainer && !modalContainer) return; 

    const getPerson = (id) => {
        const item = dataArray.find(d => d.id === id) || {};
        const config = JABATAN_LIST.find(j => j.id === id) || { label: 'Pengurus' };
        return { ...item, label: config.label };
    };

    const createCard = (person, colSize = 'col-md-4 col-lg-3') => {
        const foto = person.foto || 'https://placehold.co/300x400/e3f2fd/052c65?text=Foto';
        return `
            <div class="${colSize}">
                <div class="card h-100 py-3 shadow-sm hover-effect">
                    <div class="card-body text-center">
                        <img src="${foto}" class="rounded-circle mb-3 border border-3 border-light shadow-sm" style="width: 100px; height: 100px; object-fit: cover;">
                        <h6 class="fw-bold mb-1">${person.nama || 'Belum Diisi'}</h6>
                        <p class="text-primary small fw-bold mb-1">${person.label}</p>
                        <p class="text-muted small fst-italic"><i class="fa-solid fa-building me-1"></i> ${person.instansi || '-'}</p>
                    </div>
                </div>
            </div>`;
    };

    if (coreContainer) {
        let html = '';
        html += `<div class="row justify-content-center mb-4">${createCard(getPerson('ketua_umum'), 'col-md-6 col-lg-4')}</div>`;
        html += `<div class="row justify-content-center mb-4 g-4">${createCard(getPerson('ketua_1'), 'col-md-5 col-lg-4')}${createCard(getPerson('ketua_2'), 'col-md-5 col-lg-4')}</div>`;
        html += `<div class="row justify-content-center g-3">${createCard(getPerson('sekretaris_1'), 'col-6 col-md-3')}${createCard(getPerson('sekretaris_2'), 'col-6 col-md-3')}${createCard(getPerson('bendahara_1'), 'col-6 col-md-3')}${createCard(getPerson('bendahara_2'), 'col-6 col-md-3')}</div>`;
        coreContainer.innerHTML = html;
    }

    if (modalContainer) {
        let html = '';
        // Core
        html += `<div class="row justify-content-center mb-3">${createCard(getPerson('ketua_umum'), 'col-md-6 col-lg-4')}</div>`;
        html += `<div class="row justify-content-center mb-3 g-3">${createCard(getPerson('ketua_1'), 'col-md-6 col-lg-4')}${createCard(getPerson('ketua_2'), 'col-md-6 col-lg-4')}</div>`;
        html += `<div class="row justify-content-center g-3">${createCard(getPerson('sekretaris_1'), 'col-6 col-md-3')}${createCard(getPerson('sekretaris_2'), 'col-6 col-md-3')}${createCard(getPerson('bendahara_1'), 'col-6 col-md-3')}${createCard(getPerson('bendahara_2'), 'col-6 col-md-3')}</div>`;
        
        // Koordinator
        html += `<div class="col-12 mt-5 mb-3"><h4 class="fw-bold text-primary border-bottom pb-2">Koordinator Kelas</h4></div><div class="row justify-content-center g-3">`;
        JABATAN_LIST.filter(j => j.id.startsWith('koor_')).forEach(j => html += createCard({ ...getPerson(j.id), label: j.label }, 'col-md-6 col-lg-4'));
        html += `</div>`;
        
        // Pemandu
        html += `<div class="col-12 mt-5 mb-3"><h4 class="fw-bold text-primary border-bottom pb-2">Pemandu Mapel</h4></div><div class="row justify-content-center g-3">`;
        JABATAN_LIST.filter(j => j.id.startsWith('pemandu_')).forEach(j => html += createCard({ ...getPerson(j.id), label: j.label }, 'col-md-6 col-lg-4'));
        html += `</div>`;
        
        modalContainer.innerHTML = html;
    }
}

function renderAdminStrukturForm(dataArray) {
    const container = document.getElementById('adminStrukturContainer');
    if (!container) return;
    let html = '';
    JABATAN_LIST.forEach((jabatan, index) => {
        const person = dataArray.find(d => d.id === jabatan.id) || {};
        const foto = person.foto || 'https://via.placeholder.com/60?text=Foto';
        html += `
        <div class="col-md-6">
            <div class="card p-3 border h-100">
                <div class="d-flex align-items-center mb-2"><span class="badge bg-primary me-2">${index+1}</span><h6 class="m-0 fw-bold text-primary">${jabatan.label}</h6></div>
                <div class="row g-2 align-items-center">
                    <div class="col-3 text-center"><img id="preview_${jabatan.id}" src="${foto}" class="rounded border p-1" style="width:60px;height:60px;object-fit:cover;"></div>
                    <div class="col-9"><input type="file" class="form-control form-control-sm mb-1 file-struktur" data-id="${jabatan.id}" accept="image/*" onchange="previewLocalImage(this, 'preview_${jabatan.id}')"></div>
                </div>
                <input type="text" class="form-control form-control-sm mt-2 input-nama" data-id="${jabatan.id}" value="${person.nama||''}" placeholder="Nama">
                <input type="text" class="form-control form-control-sm mt-2 input-instansi" data-id="${jabatan.id}" value="${person.instansi||''}" placeholder="Instansi">
            </div>
        </div>`;
    });
    container.innerHTML = html;
}


// ==========================================
// 4. FUNGSI AGENDA (RENDER LIST & ADD & DELETE)
// ==========================================

// A. RENDER LIST ADMIN (Agar admin bisa lihat data)
function renderAdminAgendaList(data) {
    const tbody = document.getElementById('adminAgendaListBody');
    if (!tbody) return;

    if (data.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="text-center text-muted">Belum ada agenda.</td></tr>';
        return;
    }

    let html = '';
    data.forEach(item => {
        const status = getStatus(item.tanggal);
        html += `
            <tr>
                <td>${formatDateIndo(item.tanggal)}</td>
                <td><span class="d-inline-block text-truncate" style="max-width: 200px;">${item.judul}</span></td>
                <td><span class="badge ${status.class}">${status.text}</span></td>
                <td class="text-end">
                    <button class="btn btn-sm btn-danger" onclick="deleteAgenda('${item.timestamp}')">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    });
    tbody.innerHTML = html;
}

// B. TAMBAH AGENDA (Fungsi yang sebelumnya macet)
function addAgenda() {
    const judul = document.getElementById('agendaJudul').value;
    const tanggal = document.getElementById('agendaTanggal').value;
    
    let deskripsi = "";
    if (typeof $ !== 'undefined' && $('#agendaDeskripsi').length > 0) {
        deskripsi = $('#agendaDeskripsi').summernote('code');
    } else {
        deskripsi = document.getElementById('agendaDeskripsi').value;
    }

    if (!judul || !tanggal) {
        alert("Mohon isi Judul dan Tanggal kegiatan.");
        return;
    }

    processGenericUpload('agendaFoto', 'btnSimpanAgenda', 'statusMsgAgenda', 'add_agenda', {
        judul: judul,
        tanggal: tanggal,
        deskripsi: deskripsi
    });
}

// C. HAPUS AGENDA
function deleteAgenda(id) {
    if (!confirm("Yakin ingin menghapus agenda ini?")) return;

    // Kita pakai fetch manual karena processGenericUpload didesain untuk form
    fetch(ENDPOINT_URL, {
        method: 'POST',
        body: JSON.stringify({ action: "delete_agenda", id: id })
    })
    .then(res => res.json())
    .then(data => {
        if (data.result === 'success') {
            alert("Agenda dihapus!");
            location.reload();
        } else {
            alert("Gagal menghapus: " + data.message);
        }
    })
    .catch(err => console.error(err));
}

// D. RENDER TOP AGENDA (INDEX)
function renderTopAgenda(data) {
    const container = document.getElementById('agendaContainer');
    if (!container) return;
    if (data.length === 0) { container.innerHTML = '<div class="col-12 text-center text-muted">Belum ada agenda.</div>'; return; }

    let html = '';
    data.slice(0, 3).forEach(item => {
        const status = getStatus(item.tanggal);
        const foto = item.foto || 'https://placehold.co/600x400/e3f2fd/052c65?text=Agenda';
        html += `
        <div class="col-md-4">
            <div class="card h-100 border-0 shadow-sm hover-effect" onclick='openAgendaDetail(${JSON.stringify(item).replace(/'/g, "&#39;")})' style="cursor: pointer;">
                <div class="position-relative">
                    <img src="${foto}" class="card-img-top" style="height: 200px; object-fit: cover;">
                    <span class="badge ${status.class} position-absolute top-0 end-0 m-3 shadow">${status.text}</span>
                </div>
                <div class="card-body border-start border-4 border-primary">
                    <h5 class="card-title fw-bold mb-2 text-truncate">${item.judul}</h5>
                    <p class="text-muted small mb-2"><i class="fa-regular fa-calendar me-2"></i> ${formatDateIndo(item.tanggal)}</p>
                    <p class="card-text small text-muted line-clamp-2">${stripHtml(item.deskripsi)}</p>
                    <button class="btn btn-sm btn-link ps-0 text-decoration-none fw-bold">Detail <i class="fa-solid fa-arrow-right"></i></button>
                </div>
            </div>
        </div>`;
    });
    container.innerHTML = html;
}

// HELPER AGENDA
function getStatus(dateString) {
    const today = new Date(); today.setHours(0,0,0,0);
    const evt = new Date(dateString);
    if (evt > today) return { text: "Akan Datang", class: "bg-primary" };
    if (evt.toDateString() === today.toDateString()) return { text: "Berlangsung", class: "bg-warning text-dark" };
    return { text: "Selesai", class: "bg-secondary" };
}

function formatDateIndo(d) {
    return new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
}

function stripHtml(html) {
   let tmp = document.createElement("DIV");
   tmp.innerHTML = html;
   return tmp.textContent || tmp.innerText || "";
}

window.openAgendaDetail = function(item) {
    if (typeof item === 'string') item = JSON.parse(item);
    document.getElementById('detailAgendaFoto').src = item.foto || 'https://placehold.co/800x600?text=Agenda';
    document.getElementById('detailAgendaJudul').textContent = item.judul;
    document.getElementById('detailAgendaTanggal').textContent = formatDateIndo(item.tanggal);
    document.getElementById('detailAgendaDeskripsi').innerHTML = item.deskripsi;
    new bootstrap.Modal(document.getElementById('modalAgendaDetail')).show();
}

// ==========================================
// 5. NAVIGASI ADMIN & UPLOAD GENERIK
// ==========================================
function switchTab(event, sectionId) {
    event.preventDefault();
    document.querySelectorAll('.content-section').forEach(el => el.style.display = 'none');
    document.getElementById(sectionId).style.display = 'block';
    document.querySelectorAll('.nav-link-admin').forEach(el => el.classList.remove('active'));
    event.currentTarget.classList.add('active');
}

function previewLocalImage(input, previewId) {
    if (input.files && input.files[0]) {
        const r = new FileReader();
        r.onload = e => document.getElementById(previewId).src = e.target.result;
        r.readAsDataURL(input.files[0]);
    }
}

function processGenericUpload(inputId, btnId, msgId, action, extraData) {
    const btn = document.getElementById(btnId);
    const msg = document.getElementById(msgId);
    const fileInput = inputId ? document.getElementById(inputId) : null;
    const file = (fileInput && fileInput.files.length > 0) ? fileInput.files[0] : null;

    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Memproses...';
    msg.innerHTML = '';

    const send = (base64) => {
        let payload = { action, ...extraData };
        if (base64) payload.fileData = base64;
        
        fetch(ENDPOINT_URL, {
            method: 'POST',
            body: JSON.stringify(payload)
        })
        .then(r => r.json())
        .then(d => {
            if (d.result === 'success') {
                msg.innerHTML = `<div class="alert alert-success">${d.message}</div>`;
                if(fileInput) fileInput.value = '';
                // Reload halaman agar list agenda/struktur terupdate
                setTimeout(() => location.reload(), 1000);
            } else {
                msg.innerHTML = `<div class="alert alert-danger">${d.message}</div>`;
                btn.disabled = false;
                btn.innerHTML = 'Simpan';
            }
        })
        .catch(e => {
            console.error(e);
            msg.innerHTML = `<div class="alert alert-danger">Gagal terhubung.</div>`;
            btn.disabled = false;
        });
    };

    if (file) {
        const r = new FileReader();
        r.onload = e => send(e.target.result.split(',')[1]);
        r.readAsDataURL(file);
    } else {
        send(null);
    }
}

// Wrapper Functions untuk Tombol Lama (Agar HTML tidak perlu diubah lagi)
function uploadBackground() {
    processGenericUpload('bgFileInput', 'btnSimpan', 'statusMsg', 'upload_background', null);
}
function updateHeroSection() {
    processGenericUpload('bgFileInput', 'btnSimpanHero', 'statusMsgHero', 'update_hero', {
        heroTitle: document.getElementById('heroTitleInput').value,
        heroDesc: document.getElementById('heroDescInput').value
    });
}
function processLogoUpdate() {
    let makna = typeof $ !== 'undefined' ? $('#maknaLogoInput').summernote('code') : document.getElementById('maknaLogoInput').value;
    processGenericUpload('logoFileInput', 'btnSimpanLogo', 'statusMsgLogo', 'upload_logo', { makna });
}
function processSambutanUpdate() {
    let teks = typeof $ !== 'undefined' ? $('#sambutanInput').summernote('code') : document.getElementById('sambutanInput').value;
    processGenericUpload('ketuaFileInput', 'btnSimpanSambutan', 'statusMsgSambutan', 'upload_sambutan', {
        nama: document.getElementById('namaKetuaInput').value, teks
    });
}
function processVisiMisiUpdate() {
    let visi = typeof $ !== 'undefined' ? $('#visiInput').summernote('code') : document.getElementById('visiInput').value;
    let misi = typeof $ !== 'undefined' ? $('#misiInput').summernote('code') : document.getElementById('misiInput').value;
    processGenericUpload(null, 'btnSimpanVisiMisi', 'statusMsgVisiMisi', 'update_visimisi', { visi, misi });
}
function saveStruktur() {
    // Re-use logic save struktur yang kompleks
    const btn = document.getElementById('btnSimpanStruktur');
    const msg = document.getElementById('statusMsgStruktur');
    btn.disabled = true; btn.innerHTML = 'Memproses...'; msg.innerHTML = 'Menyiapkan data...';
    
    let newData = [], promises = [];
    JABATAN_LIST.forEach(j => {
        const nama = document.querySelector(`.input-nama[data-id="${j.id}"]`).value;
        const instansi = document.querySelector(`.input-instansi[data-id="${j.id}"]`).value;
        const fileIn = document.querySelector(`.file-struktur[data-id="${j.id}"]`);
        const old = globalStrukturData.find(d => d.id === j.id) || {};
        let item = { id: j.id, nama, instansi, foto: old.foto };

        if (fileIn.files.length > 0) {
            promises.push(new Promise((res, rej) => {
                const r = new FileReader(); r.onload = e => { item.fileData = e.target.result.split(',')[1]; res(); };
                r.readAsDataURL(fileIn.files[0]);
            }));
        }
        newData.push(item);
    });

    Promise.all(promises).then(() => {
        fetch(ENDPOINT_URL, { method: 'POST', body: JSON.stringify({ action: "update_struktur", data: newData }) })
        .then(r => r.json()).then(d => {
            if(d.result==='success') { msg.innerHTML=`<div class="alert alert-success">Sukses! Refreshing...</div>`; setTimeout(()=>location.reload(),1000); }
            else { msg.innerHTML=`Error: ${d.message}`; btn.disabled=false; }
        });
    });
}

function showInfoModal(t, m) {
    document.getElementById('infoModalTitle').innerText = t;
    document.getElementById('infoModalBody').innerText = m;
    new bootstrap.Modal(document.getElementById('infoModal')).show();
}

// E. TOGGLE LIST AGENDA LENGKAP (EXPAND/COLLAPSE)
function toggleAgendaList() {
    const container = document.getElementById('expandAgendaContainer');
    const btn = document.getElementById('btnToggleAgenda');
    
    // Gunakan Bootstrap Collapse API
    const bsCollapse = new bootstrap.Collapse(container, {
        toggle: false
    });

    // Cek apakah sedang terbuka atau tertutup
    if (container.classList.contains('show')) {
        // Jika sedang terbuka -> TUTUP
        bsCollapse.hide();
        btn.innerHTML = 'Lihat Kegiatan Lengkap <i class="fa-solid fa-chevron-down ms-2"></i>';
        btn.classList.remove('active');
    } else {
        // Jika sedang tertutup -> BUKA
        currentPage = 1; // Reset ke halaman 1
        renderPagination(); // Render datanya
        bsCollapse.show();
        btn.innerHTML = 'Tutup Daftar Kegiatan <i class="fa-solid fa-chevron-up ms-2"></i>';
        btn.classList.add('active');
    }
}

// Render Pagination (Logicnya sama, hanya ID target HTML yang menyesuaikan struktur baru)
function renderPagination() {
    const listContainer = document.getElementById('agendaListContainer');
    const paginationContainer = document.getElementById('agendaPagination');
    
    // Hitung Slice Data
    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    const pageData = globalAgendaData.slice(start, end);
    const totalPages = Math.ceil(globalAgendaData.length / itemsPerPage);

    // 1. Render List Item
    let listHTML = '';
    if (pageData.length === 0) {
        listHTML = '<div class="text-center p-3 text-muted">Tidak ada data agenda lainnya.</div>';
    } else {
        pageData.forEach(item => {
            const status = getStatus(item.tanggal);
            listHTML += `
                <a href="javascript:void(0)" class="list-group-item list-group-item-action p-3 border-bottom" onclick='openAgendaDetail(${JSON.stringify(item).replace(/'/g, "&#39;")})'>
                    <div class="row align-items-center">
                        <div class="col-md-2 text-md-center mb-2 mb-md-0">
                            <span class="badge ${status.class} w-100 py-2">${status.text}</span>
                        </div>
                        <div class="col-md-8 mb-1 mb-md-0">
                            <h6 class="mb-1 fw-bold text-dark">${item.judul}</h6>
                            <small class="text-muted"><i class="fa-regular fa-calendar me-2"></i> ${formatDateIndo(item.tanggal)}</small>
                        </div>
                        <div class="col-md-2 text-md-end">
                             <small class="text-primary fw-bold">Detail <i class="fa-solid fa-chevron-right ms-1"></i></small>
                        </div>
                    </div>
                </a>
            `;
        });
    }
    listContainer.innerHTML = listHTML;

    // 2. Render Tombol Page (1, 2, 3...)
    if (totalPages > 1) {
        let pageHTML = '';
        
        // Tombol Previous
        pageHTML += `<li class="page-item ${currentPage === 1 ? 'disabled' : ''}">
                        <button class="page-link" onclick="changePage(${currentPage - 1})">Prev</button>
                     </li>`;

        // Loop Angka
        for (let i = 1; i <= totalPages; i++) {
            pageHTML += `<li class="page-item ${i === currentPage ? 'active' : ''}">
                            <button class="page-link" onclick="changePage(${i})">${i}</button>
                         </li>`;
        }

        // Tombol Next
        pageHTML += `<li class="page-item ${currentPage === totalPages ? 'disabled' : ''}">
                        <button class="page-link" onclick="changePage(${currentPage + 1})">Next</button>
                     </li>`;

        paginationContainer.innerHTML = pageHTML;
    } else {
        paginationContainer.innerHTML = ''; // Hilangkan pagination jika cuma 1 halaman
    }
}

// Update fungsi changePage agar scroll ke bagian atas list saat ganti halaman
function changePage(page) {
    currentPage = page;
    renderPagination();
    // Scroll sedikit agar user sadar list berubah (UX Optional)
    document.getElementById('expandAgendaContainer').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// ==========================================
// 6. SISTEM LOGIN & KEAMANAN
// ==========================================

// A. FUNGSI LOGIN (UPDATE)
function checkLogin() {
    const passInput = document.getElementById('inputPasswordAdmin');
    
    // Bandingkan input dengan Password
    if (passInput.value === globalAdminPassword) {
        // Tutup modal login dulu agar rapi
        const modalLogin = bootstrap.Modal.getInstance(document.getElementById('modalLoginAdmin'));
        if(modalLogin) modalLogin.hide();

        // Tampilkan Notifikasi Sukses -> Lalu Redirect
        showNotification('success', 'Login Berhasil', 'Selamat datang, Administrator!', () => {
            sessionStorage.setItem('isLoggedIn', 'true');
            window.location.href = 'admin.html';
        });

    } else {
        // Tampilkan Notifikasi Error -> Reset Input
        showNotification('error', 'Akses Ditolak', 'Password yang Anda masukkan salah.', () => {
            passInput.value = '';
            passInput.focus();
            // Buka modal login lagi jika tertutup (opsional)
        });
    }
}

// B. FUNGSI LOGOUT (VERSI MODAL)

// 1. Fungsi untuk Memunculkan Modal Tanya
function logoutAdmin() {
    // Panggil Modal Konfirmasi yang baru kita buat
    const myModal = new bootstrap.Modal(document.getElementById('modalConfirmLogout'));
    myModal.show();
}

// 2. Fungsi Eksekusi (Dijalankan saat tombol "Ya, Keluar" diklik)
function processLogout() {
    // Tutup modal konfirmasi dulu
    const modalEl = document.getElementById('modalConfirmLogout');
    const modalInstance = bootstrap.Modal.getInstance(modalEl);
    if (modalInstance) modalInstance.hide();

    // Hapus Sesi Login
    sessionStorage.removeItem('isLoggedIn');

    // Tampilkan Notifikasi Sukses (Goodbye) -> Lalu Redirect
    showNotification('success', 'Sampai Jumpa', 'Anda berhasil logout dari sistem.', () => {
        window.location.href = 'index.html';
    });
}

// C. AUTO LOGOUT (30 Menit Inactivity)
// Fungsi ini hanya berjalan jika kita sedang berada di halaman admin
if (window.location.pathname.includes('admin.html')) {
    let inactivityTime = function () {
        let time;
        
        // Reset timer setiap kali ada gerakan mouse atau ketikan keyboard
        window.onload = resetTimer;
        document.onmousemove = resetTimer;
        document.onkeypress = resetTimer;
        document.onclick = resetTimer;
        document.onscroll = resetTimer;

        function logout() {
            sessionStorage.removeItem('isLoggedIn');
            alert("Sesi telah habis (30 menit tidak aktif). Silakan login kembali.");
            window.location.href = 'index.html';
        }

        function resetTimer() {
            clearTimeout(time);
            // 30 menit = 30 * 60 * 1000 milidetik = 1.800.000
            time = setTimeout(logout, 1800000); 
        }
    };

    // Jalankan timer
    inactivityTime();
}

// E. FUNGSI GANTI PASSWORD (DASHBOARD)
function processChangePassword() {
    const passLama = document.getElementById('passLama').value;
    const passBaru = document.getElementById('passBaru').value;
    const passKonfirmasi = document.getElementById('passKonfirmasi').value;
    const btn = document.getElementById('btnGantiPass');
    const msg = document.getElementById('statusMsgPass');

    // 1. Validasi Input
    if (!passLama || !passBaru || !passKonfirmasi) {
        alert("Mohon isi semua kolom password.");
        return;
    }

    // 2. Cek Password Lama
    if (passLama !== globalAdminPassword) {
        alert("Password lama salah!");
        return;
    }

    // 3. Cek Kecocokan Password Baru
    if (passBaru !== passKonfirmasi) {
        alert("Konfirmasi password baru tidak cocok.");
        return;
    }
    
    // 4. Cek Panjang Password (Opsional, minimal 6 karakter)
    if (passBaru.length < 6) {
        alert("Password baru minimal 6 karakter.");
        return;
    }

    // 5. Kirim ke Server
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Menyimpan...';
    msg.innerHTML = '';

    const payload = {
        action: "update_password",
        newPassword: passBaru
    };

    fetch(ENDPOINT_URL, {
        method: 'POST',
        body: JSON.stringify(payload)
    })
    .then(res => res.json())
    .then(data => {
        if (data.result === 'success') {
            msg.innerHTML = '';
            globalAdminPassword = passBaru;
            
            showNotification('success', 'Berhasil Diubah', 'Password telah diperbarui. Silakan login ulang.', () => {
                sessionStorage.removeItem('isLoggedIn');
                window.location.href = 'index.html';
            });
            
        } else {
            msg.innerHTML = `<div class="alert alert-danger">Gagal mengubah password.</div>`;
            btn.disabled = false;
            btn.innerHTML = '<i class="fa-solid fa-key me-2"></i> Ubah Password';
        }
    })
    .catch(err => {
        console.error(err);
        msg.innerHTML = `<div class="alert alert-danger">Terjadi kesalahan koneksi.</div>`;
        btn.disabled = false;
        btn.innerHTML = '<i class="fa-solid fa-key me-2"></i> Ubah Password';
    });
}

// D. HANDLE ENTER KEY DI MODAL LOGIN
// Agar bisa tekan Enter setelah ketik password
const inputPass = document.getElementById('inputPasswordAdmin');
if (inputPass) {
    inputPass.addEventListener("keypress", function(event) {
        if (event.key === "Enter") {
            event.preventDefault();
            checkLogin();
        }
    });
}

// G. TOGGLE LIHAT PASSWORD
function togglePasswordVisibility() {
    const input = document.getElementById('inputPasswordAdmin');
    const icon = document.getElementById('toggleIcon');

    if (input.type === "password") {
        input.type = "text"; // Ubah jadi teks biasa (terlihat)
        icon.classList.remove('fa-eye');
        icon.classList.add('fa-eye-slash'); // Ganti ikon mata dicoret
    } else {
        input.type = "password"; // Ubah jadi password (bintang/titik)
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye'); // Ganti ikon mata biasa
    }
}

// H. FUNGSI NOTIFIKASI PENGGANTI ALERT
let notifCallback = null; // Variabel untuk menyimpan aksi selanjutnya (redirect dll)

function showNotification(type, title, message, callback = null) {
    const modalEl = document.getElementById('modalNotification');
    const iconEl = document.getElementById('notifIcon');
    const titleEl = document.getElementById('notifTitle');
    const msgEl = document.getElementById('notifMessage');
    const btnEl = document.getElementById('btnNotifOk');

    // 1. Atur Icon & Warna Tombol berdasarkan Tipe
    if (type === 'success') {
        iconEl.innerHTML = '<i class="fa-solid fa-check-circle fa-4x text-success animate__animated animate__bounceIn"></i>';
        btnEl.className = 'btn btn-success w-100 fw-bold rounded-pill';
    } else if (type === 'error') {
        iconEl.innerHTML = '<i class="fa-solid fa-circle-xmark fa-4x text-danger animate__animated animate__shakeX"></i>';
        btnEl.className = 'btn btn-danger w-100 fw-bold rounded-pill';
    } else if (type === 'warning') {
        iconEl.innerHTML = '<i class="fa-solid fa-triangle-exclamation fa-4x text-warning animate__animated animate__headShake"></i>';
        btnEl.className = 'btn btn-warning w-100 fw-bold rounded-pill text-dark';
    }

    // 2. Isi Teks
    titleEl.textContent = title;
    msgEl.textContent = message;

    // 3. Simpan Callback (Apa yang terjadi setelah klik OK)
    notifCallback = callback;

    // 4. Tampilkan Modal
    const myModal = new bootstrap.Modal(modalEl);
    myModal.show();
}

// Event Listener: Saat modal ditutup (klik OK atau klik luar), jalankan callback jika ada
document.getElementById('modalNotification').addEventListener('hidden.bs.modal', function () {
    if (notifCallback) {
        notifCallback();
        notifCallback = null; // Reset
    }
});
