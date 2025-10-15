document.addEventListener('DOMContentLoaded', () => {
    // --- ELEMEN DOM ---
    const currentDateEl = document.getElementById('current-date');
    const memberListEl = document.getElementById('member-list');
    const attendanceForm = document.getElementById('attendance-form');
    const adminBtn = document.getElementById('admin-btn');

    // Modal Admin Login
    const adminLoginModal = document.getElementById('admin-login-modal');
    const closeLoginModalBtn = document.getElementById('close-login-modal');
    const adminLoginForm = document.getElementById('admin-login-form');
    const adminPasswordInput = document.getElementById('admin-password');

    // Modal Dashboard Admin
    const adminDashboardModal = document.getElementById('admin-dashboard-modal');
    const closeDashboardModalBtn = document.getElementById('close-dashboard-modal');
    const addMemberForm = document.getElementById('add-member-form');
    const newMemberNameInput = document.getElementById('new-member-name');
    const adminMemberListEl = document.getElementById('admin-member-list');
    const reportHistoryEl = document.getElementById('report-history');

    // Modal Laporan
    const reportModal = document.getElementById('report-modal');
    const closeReportModalBtn = document.getElementById('close-report-modal');
    const reportOutputEl = document.getElementById('report-output');
    const sendWhatsappBtn = document.getElementById('send-whatsapp-btn');
    const saveReportBtn = document.getElementById('save-report-btn');

    const ADMIN_PASSWORD = '123';
    const WHATSAPP_NUMBER = '6283109105308';

    // --- STATE APLIKASI ---
    let appData = {
        members: [],
        reports: []
    };

    // --- FUNGSI ---

    // Fungsi untuk memuat data dari localStorage
    function loadData() {
        const data = localStorage.getItem('marchingBandData');
        if (data) {
            appData = JSON.parse(data);
        } else {
            // Data default jika localStorage kosong
            appData = {
                members: [
                    { id: 1, name: 'Ahmad' },
                    { id: 2, name: 'Budi' },
                    { id: 3, name: 'Citra' },
                    { id: 4, name: 'Dewi' },
                    { id: 5, name: 'Eka' }
                ],
                reports: []
            };
            saveData();
        }
    }

    // Fungsi untuk menyimpan data ke localStorage
    function saveData() {
        localStorage.setItem('marchingBandData', JSON.stringify(appData));
    }

    // Fungsi untuk menampilkan daftar anggota di halaman utama
    function renderMemberList() {
        memberListEl.innerHTML = '';
        if (appData.members.length === 0) {
            memberListEl.innerHTML = `<tr><td colspan="3" style="text-align:center;">Belum ada anggota. Tambahkan di dasbor admin.</td></tr>`;
            return;
        }
        appData.members.forEach((member, index) => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${index + 1}</td>
                <td>${member.name}</td>
                <td>
                    <select name="status" data-id="${member.id}" required>
                        <option value="Hadir">Hadir</option>
                        <option value="Izin">Izin</option>
                        <option value="Sakit">Sakit</option>
                        <option value="Alpha">Alpha</option>
                    </select>
                </td>
            `;
            memberListEl.appendChild(row);
        });
    }

    // Fungsi untuk menampilkan daftar anggota di dasbor admin
    function renderAdminMemberList() {
        adminMemberListEl.innerHTML = '';
        appData.members.forEach(member => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${member.name}</td>
                <td>
                    <button class="action-btn edit-btn" data-id="${member.id}">Edit</button>
                    <button class="action-btn delete-btn" data-id="${member.id}">Hapus</button>
                </td>
            `;
            adminMemberListEl.appendChild(row);
        });
    }

    // Fungsi untuk menampilkan riwayat laporan
    function renderReportHistory() {
        reportHistoryEl.innerHTML = '';
        if (appData.reports.length === 0) {
            reportHistoryEl.innerHTML = `<p>Belum ada laporan yang disimpan.</p>`;
            return;
        }
        // Urutkan laporan dari yang terbaru
        const sortedReports = [...appData.reports].reverse();
        sortedReports.forEach(report => {
            const reportItem = document.createElement('div');
            reportItem.className = 'report-item';
            reportItem.innerHTML = `
                <div class="report-date">Laporan tanggal: ${new Date(report.date).toLocaleString('id-ID')}</div>
                <pre>${report.content}</pre>
            `;
            reportHistoryEl.appendChild(reportItem);
        });
    }

    // Mengatur tanggal hari ini
    function setDate() {
        const today = new Date();
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        currentDateEl.textContent = today.toLocaleDateString('id-ID', options);
    }
    
    // Fungsi untuk membuat ID unik
    function generateUniqueId() {
        return Date.now();
    }

    // --- EVENT LISTENERS ---

    // Tombol Admin
    adminBtn.addEventListener('click', () => {
        adminLoginModal.style.display = 'block';
        adminPasswordInput.focus();
    });

    // Tombol close modal
    closeLoginModalBtn.addEventListener('click', () => adminLoginModal.style.display = 'none');
    closeDashboardModalBtn.addEventListener('click', () => adminDashboardModal.style.display = 'none');
    closeReportModalBtn.addEventListener('click', () => reportModal.style.display = 'none');

    // Klik di luar modal untuk menutup
    window.addEventListener('click', (e) => {
        if (e.target === adminLoginModal) adminLoginModal.style.display = 'none';
        if (e.target === adminDashboardModal) adminDashboardModal.style.display = 'none';
        if (e.target === reportModal) reportModal.style.display = 'none';
    });

    // Login Admin
    adminLoginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (adminPasswordInput.value === ADMIN_PASSWORD) {
            adminLoginModal.style.display = 'none';
            adminPasswordInput.value = '';
            renderAdminMemberList();
            renderReportHistory();
            adminDashboardModal.style.display = 'block';
        } else {
            alert('Password salah!');
        }
    });

    // Tambah Anggota Baru
    addMemberForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const newName = newMemberNameInput.value.trim();
        if (newName) {
            const newMember = { id: generateUniqueId(), name: newName };
            appData.members.push(newMember);
            saveData();
            renderMemberList();
            renderAdminMemberList();
            newMemberNameInput.value = '';
        }
    });
    
    // Edit dan Hapus Anggota (menggunakan event delegation)
    adminMemberListEl.addEventListener('click', (e) => {
        const target = e.target;
        const id = parseInt(target.dataset.id);

        if (target.classList.contains('edit-btn')) {
            const member = appData.members.find(m => m.id === id);
            const newName = prompt('Masukkan nama baru:', member.name);
            if (newName && newName.trim() !== '') {
                member.name = newName.trim();
                saveData();
                renderMemberList();
                renderAdminMemberList();
            }
        }

        if (target.classList.contains('delete-btn')) {
            if (confirm('Apakah Anda yakin ingin menghapus anggota ini?')) {
                appData.members = appData.members.filter(m => m.id !== id);
                saveData();
                renderMemberList();
                renderAdminMemberList();
            }
        }
    });

    // Submit Absensi
    attendanceForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const attendanceData = Array.from(e.target.elements.status).map(select => ({
            id: parseInt(select.dataset.id),
            status: select.value
        }));
        
        const summary = {
            Hadir: [],
            Izin: [],
            Sakit: [],
            Alpha: []
        };
        
        attendanceData.forEach(item => {
            const member = appData.members.find(m => m.id === item.id);
            if (member) {
                summary[item.status].push(member.name);
            }
        });

        const today = new Date();
        const reportDate = today.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
        
        let reportText = `*Laporan Absensi Marching Band*\n`;
        reportText += `*Bahana Nada 2 Mandayu*\n\n`;
        reportText += `*Tanggal:* ${reportDate}\n\n`;
        reportText += `*Hadir (${summary.Hadir.length}):*\n${summary.Hadir.length > 0 ? summary.Hadir.map(n => `- ${n}`).join('\n') : '-'}\n\n`;
        reportText += `*Izin (${summary.Izin.length}):*\n${summary.Izin.length > 0 ? summary.Izin.map(n => `- ${n}`).join('\n') : '-'}\n\n`;
        reportText += `*Sakit (${summary.Sakit.length}):*\n${summary.Sakit.length > 0 ? summary.Sakit.map(n => `- ${n}`).join('\n') : '-'}\n\n`;
        reportText += `*Alpha (${summary.Alpha.length}):*\n${summary.Alpha.length > 0 ? summary.Alpha.map(n => `- ${n}`).join('\n') : '-'}\n\n`;
        reportText += `Total Kehadiran: ${summary.Hadir.length} / ${appData.members.length}`;

        reportOutputEl.value = reportText;
        reportModal.style.display = 'block';
    });

    // Kirim ke WhatsApp
    sendWhatsappBtn.addEventListener('click', () => {
        const reportText = reportOutputEl.value;
        const whatsappUrl = `https://api.whatsapp.com/send?phone=${WHATSAPP_NUMBER}&text=${encodeURIComponent(reportText)}`;
        window.open(whatsappUrl, '_blank');
    });

    // Simpan Laporan
    saveReportBtn.addEventListener('click', () => {
        const newReport = {
            date: new Date().toISOString(),
            content: reportOutputEl.value
        };
        appData.reports.push(newReport);
        saveData();
        alert('Laporan berhasil disimpan di dasbor admin!');
        reportModal.style.display = 'none';
    });

    // --- INISIALISASI ---
    loadData();
    setDate();
    renderMemberList();
});
