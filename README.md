# PAMELA TASK CONTROL

**Sistem Monitoring dan Pengendalian Tindak Lanjut Pekerjaan Bagian Personalia/SDM — Kebun Gunung Pamela**

🌐 **Akses Aplikasi Live (GitHub Pages):** https://sayahafidz.github.io/pamela-task-control/

---

## Ringkasan Proyek

**PAMELA TASK CONTROL** adalah aplikasi web statis berbasis Vue 3 untuk memantau, mengendalikan, dan mengevaluasi tindak lanjut pekerjaan pada Bagian Personalia/SDM Kebun Gunung Pamela. Aplikasi ini mengintegrasikan 47 tugas awal (`SDM-001` s.d. `SDM-047`), kalender acuan real-time zona waktu `Asia/Jakarta`, perhitungan KPI ketepatan waktu, pemantauan tenggat (`Deadline Monitor`), pemeringkatan kinerja PIC (`Ranking PIC`), serta sinkronisasi multi-perangkat secara real-time melalui **Supabase Cloud** dengan cadangan lokal browser (`localStorage` + `IndexedDB`).

### Latar Belakang & Sasaran Pilot (5 Why & SMART)

- **Masalah Prioritas (USG Skor 26):** Keterlambatan PIC dalam menyelesaikan tugas sesuai tenggat waktu akibat pemantauan yang belum konsisten dan pencatatan yang masih terpisah.
- **Akar Penyebab (5 Why):** Belum tersedianya sistem monitoring digital terpusat dan terstandar untuk mengendalikan progres, tenggat waktu, serta evaluasi tindak lanjut pekerjaan Bagian Personalia/SDM Kebun Gunung Pamela.
- **Target Pilot 4 Minggu (SMART):**
  1. **Kelengkapan Data:** Minimal 90% tugas tercatat memiliki PIC dan deadline yang jelas.
  2. **Kepatuhan Update:** Minimal 80% tugas aktif diperbarui progres dan kendalanya sesuai jadwal.
  3. **Dampak Kinerja:** Persentase selesai tepat waktu meningkat dan angka keterlambatan menurun dibanding baseline.

---

## Fitur Utama

1. **Dashboard KPI & Grafik Interaktif (`DashboardOverview.vue`)**
   - Kartu **Hari Ini / Tanggal Acuan** dengan kalender real-time WIB (`Asia/Jakarta`).
   - Kartu **Total Tugas** & **Selesai Tepat Waktu (%)** berbasis *cohort KPI* dengan animasi angka (*counter tween*).
   - Grafik **Tugas per Prioritas** (`Urgent`, `High`, `Med`, `Low`) dan **Beban Tugas per PIC** (Chart.js).
   - Ringkasan status pekerjaan (`Belum Mulai`, `Dalam Proses`, `Menunggu Pihak Lain`, `Selesai`) beserta filter cepat ke tabel (`Hari Ini`, `Besok (H-1)`, `Terlambat`).

2. **Task Register SDM (`TaskRegisterTable.vue`, `TaskFormModal.vue`, `TaskDetailModal.vue`)**
   - Tampilan tabel padat (*dense table*) di desktop dan daftar kartu responsif di mobile.
   - Pencarian teks bebas (ID, nama tugas, PIC, kendala, sumber, prioritas) dan filter kombinasi (PIC, Status, Prioritas, Sumber, Quick Filter).
   - Perubahan status/prioritas inline, tanggal selesai otomatis saat status diubah ke `Selesai`, upload & unduh dokumen pendukung (maks. 10 MB per file), serta **Riwayat Perubahan (Audit Trail)** hingga 50 entri per tugas.

3. **Tanggal Real-Time + Akses Tanggal Lama (`useTaskStore.js`, `TopHeader.vue`)**
   - Setiap kali aplikasi dibuka, login, logout, atau di-reset, tanggal acuan otomatis menyesuaikan **tanggal hari ini** zona waktu `Asia/Jakarta`.
   - Pemantauan pergantian hari otomatis (*midnight rollover*) berjalan tiap 30 detik serta saat tab/jendela kembali aktif.
   - Pengguna tetap dapat memilih **tanggal lama atau tanggal simulasi** melalui pemilih tanggal di header untuk meninjau kondisi KPI historis, lalu menekan tombol **`Hari Ini`** untuk kembali ke mode real-time. Tanggal historis tidak tersimpan permanen lintas sesi.

4. **Deadline Monitor (`DeadlineMonitorView.vue`)**
   - Pengelompokan otomatis tugas **Terlambat (Overdue)**, **Peringatan H-1 (Deadline Besok)**, **Jatuh Tempo Hari Ini**, serta deteksi data higiene (**Selesai tanpa Tanggal Selesai**).

5. **Ranking PIC & Tren Mingguan (`PicRankingView.vue`)**
   - Peringkat kinerja per PIC berdasarkan jumlah tepat waktu, persentase tepat waktu (*cohort*), dan total tugas, dilengkapi filter bulan deadline (`YYYY-MM`) serta grafik tren mingguan (*Selesai Tepat Waktu* vs *Terlambat / Overdue*).

6. **Sinkronisasi Cloud Real-Time & Offline Fallback (`supabaseSyncService.js`, `storageService.js`)**
   - Sinkronisasi dua arah dengan Supabase Postgres (`tasks`, `task_attachments`, `app_settings`), Supabase Storage (`pamela-attachments`), dan Supabase Realtime (WebSocket) agar perubahan langsung tampil di laptop maupun HP.
   - Pembuatan ID berikutnya (`SDM-NNN`) menggunakan fungsi RPC Postgres atomik (`create_task_next_id` dengan *advisory lock*) untuk mencegah bentrok ID antar-pengguna.
   - Mendukung penyimpanan lokal (`localStorage` + `IndexedDB`) bila dijalankan tanpa koneksi cloud.

7. **Integrasi Excel & Backup JSON (`excelService.js`, `GuideAndToolsView.vue`)**
   - Export workbook `.xlsx` multi-sheet yang kompatibel dengan template `PAMELA_TASK_CONTROL_KPI_Cards`.
   - Import `.xlsx` dengan mode **Ganti Semua** atau **Gabung by ID**.
   - Unduh & pulihkan backup `.json` serta fitur **Reset ke Data Awal Excel** (`SDM-001` s.d. `SDM-047`) khusus APK.

---

## Alur Kerja & Arsitektur Sistem

### 1. Alur Penggunaan Aplikasi (User & Task Flow)

```mermaid
flowchart TD
    A["Buka Aplikasi (GitHub Pages)"] --> B["Login Username & PIN"]
    B --> C{"Peran Akun"}
    C -- "APK / Asisten" --> D["Akses Penuh + Pratinjau POV + Kelola Data & PIN"]
    C -- "Krani / Krani I / Pengamanan" --> E["Lihat Tugas Terkait (atau Semua) + Tambah Tugas + Ganti Judul + Update Progres + Upload Dokumen (Tanpa Hapus)"]
    C -- "Manajer" --> F["Mode View Only: Pantau KPI, Register, Deadline Monitor, Ranking PIC"]

    D --> G["Dashboard & Task Register (Tanggal Acuan Real-Time WIB)"]
    E --> G
    F --> G

    G --> H{"Ubah Tanggal Acuan?"}
    H -- "Pilih Tanggal Lama" --> I["Evaluasi KPI & Status per Tanggal Tersebut"]
    I --> J["Klik Tombol 'Hari Ini'"] --> G
    H -- "Real-Time" --> K["Update Status / Judul / Kendala / Lampiran"]

    K --> L["Catat Audit Trail (history) & Tanggal Selesai Otomatis"]
    L --> M["Sinkronisasi Real-Time ke Supabase Cloud & Perangkat Lain"]
```

### 2. Arsitektur Data & Sinkronisasi

```mermaid
flowchart LR
    UI["Vue 3 Components (TopHeader, DashboardOverview, TaskRegisterTable, Modals)"] --> Store["useTaskStore.js (State, RBAC POV, Real-Time Clock, KPI)"]
    Store --> KPI["kpiEngine.js & dateUtils.js (Asia/Jakarta, Cohort KPI)"]
    Store --> Local["storageService.js (localStorage + IndexedDB)"]
    Store --> Excel["excelService.js (Export / Import .xlsx)"]
    Store --> Supa["supabaseSyncService.js (@supabase/supabase-js)"]
    Supa --> DB["Supabase Postgres (tasks, task_attachments, app_settings + RPC)"]
    Supa --> Bucket["Supabase Storage (pamela-attachments, maks 10 MB)"]
    DB -. "Postgres Changes (WSS)" .-> Supa
```

---

## Peran Pengguna & Hak Akses (RBAC / POV)

Aplikasi menerapkan kontrol akses berbasis akun & POV di `src/utils/accounts.js` dan `src/composables/useTaskStore.js`:

| Hak Akses | APK / Asisten (`apk`) | Krani / Krani I / Pengamanan | Manajer (`manajer`) |
| --- | :---: | :---: | :---: |
| Melihat Dashboard KPI, Register, Monitor, Ranking | ✅ Semua Tugas | ✅ Tugas milik PIC terkait | ✅ Semua Tugas |
| Mengubah Tanggal Acuan (akses tanggal lama & reset) | ✅ | ✅ | ✅ |
| Tambah Tugas Baru | ✅ | ✅ | ❌ |
| **Ganti Judul Tugas (`name`)** | ✅ | ✅ | ❌ |
| Update Status Progres, Kendala/Catatan, Upload Dokumen | ✅ | ✅ | ❌ |
| Edit Detail Inti (PIC, Sumber, Prioritas, Deadline, Tgl. Selesai) | ✅ | ❌ | ❌ |
| **Hapus Tugas & Hapus Dokumen Tersimpan** | ✅ | ❌ | ❌ |
| Import Excel / Pulihkan JSON / Reset Data Awal | ✅ | ❌ | ❌ |
| Pratinjau POV Akun Lain & Ubah PIN Akun | ✅ | ❌ | ❌ |

### Daftar Akun Terdaftar

- **Manajemen / Pimpinan:** `apk` (`APK / Asisten`), `manajer` (`Manajer Kebun`)
- **Krani Personalia/SDM:** `zul` (`Krani I`), `arif`, `lesmajar`, `suhendra`, `sutrisman`, `yogi`, `zai` (`Krani`)
- **Bagian Pengamanan:** `danton`, `jengger` (`Pengamanan`)

> Catatan: Untuk keamanan repositori publik, daftar PIN awal tidak dicantumkan di README ini dan hanya tersedia bagi APK di menu **Data & Panduan** setelah login.

---

## Aturan Status, Deadline, & Rumus KPI

### Status Manual (4 Pilihan)
1. `Belum Mulai`
2. `Dalam Proses`
3. `Menunggu Pihak Lain`
4. `Selesai` *(otomatis mengisi `completedDate` dengan tanggal acuan jika sebelumnya kosong; mengosongkan `completedDate` jika status dikembalikan dari `Selesai`)*

### Status Deadline Otomatis (`getDeadlineState` — `Asia/Jakarta`)
- **Terlambat (`overdue` — Merah):** `Deadline < Tanggal Acuan` dan status bukan `Selesai`.
- **Peringatan H-1 (`due-soon` — Kuning):** `Deadline == Besok (Tanggal Acuan + 1)` dan status bukan `Selesai`.
- **Jatuh Tempo Hari Ini (`due-today` — Hijau):** `Deadline == Tanggal Acuan` dan status bukan `Selesai` *(belum dihitung terlambat; keterlambatan dimulai H+1)*.
- **Selesai Tepat Waktu (`completed-ontime`):** `status === 'Selesai'` dan `completedDate <= deadline`.
- **Selesai Terlambat (`completed-late`):** `status === 'Selesai'` dan `completedDate > deadline`.

### Definisi Final Cohort On-Time KPI (%)
- **Penyebut (`cohortDueCount`):** Seluruh tugas valid yang deadlinenya sudah lewat (`deadline < Tanggal Acuan`), apa pun statusnya.
- **Pembilang (`cohortOnTimeCount`):** Tugas pada cohort tersebut yang berstatus `Selesai` dengan `completedDate <= deadline`.
- **Nilai KPI:** `(cohortOnTimeCount / cohortDueCount) * 100` (dibulatkan 1 desimal, tidak pernah melebihi `100%`, dan tampil sebagai `N/A` bila penyebut `0`).
- **Multi-PIC:** Tugas dengan lebih dari satu PIC dihitung proporsional pada masing-masing PIC di grafik beban tugas dan `Ranking PIC` (akun `APK` tidak masuk ranking staf).

---

## Struktur Proyek

```text
pamela-task-control/
├── .github/workflows/
│   └── deploy-pages.yml          # CI/CD: test -> build -> deploy ./docs ke GitHub Pages
├── docs/                         # Hasil build produksi Vite (base: './') untuk GitHub Pages
├── src/
│   ├── components/
│   │   ├── ConfirmModal.vue      # Modal konfirmasi aksi berbahaya (hapus / reset)
│   │   ├── DashboardOverview.vue # Kartu kalender, KPI, & grafik prioritas/PIC
│   │   ├── DeadlineMonitorView.vue # Panel Overdue, H-1, Jatuh Tempo Hari Ini, & Higiene Data
│   │   ├── GuideAndToolsView.vue # Export/Import Excel, JSON Backup, Reset, Roster & Panduan
│   │   ├── LoginView.vue         # Layar login username & PIN
│   │   ├── PicRankingView.vue    # Ranking PIC & tren cohort mingguan
│   │   ├── TaskDetailModal.vue   # Detail tugas, lampiran, & audit trail
│   │   ├── TaskFormModal.vue     # Form tambah/edit tugas sesuai hak akses peran
│   │   ├── TaskRegisterTable.vue # Tabel register desktop & kartu mobile
│   │   ├── ToastContainer.vue    # Notifikasi toast
│   │   └── TopHeader.vue         # Header, tanggal acuan real-time, POV switcher, & navigasi tab
│   ├── composables/
│   │   ├── useAnimatedNumber.js  # Animasi tween angka KPI
│   │   └── useTaskStore.js       # State reaktif, RBAC POV, jam real-time, & aksi CRUD/sync
│   ├── data/
│   │   └── initialTasks.json     # 47 data tugas awal (SDM-001 s.d. SDM-047)
│   ├── services/
│   │   ├── excelService.js       # Export/Import .xlsx dengan read-excel-file & write-excel-file
│   │   ├── storageService.js     # Persistensi lokal (localStorage & IndexedDB)
│   │   ├── supabaseClient.js     # Inisialisasi client Supabase
│   │   └── supabaseSyncService.js# Snapshot, RPC atomik, attachment storage, & Realtime listener
│   ├── utils/
│   │   ├── accounts.js           # Roster akun pilot & verifikasi hash PIN
│   │   ├── dateUtils.js          # Utilitas tanggal WIB (Asia/Jakarta) & deadline state
│   │   ├── kpiEngine.js          # Perhitungan KPI, ranking PIC, & generator ID berikutnya
│   │   └── security.js           # Sanitasi URL/nama file, validasi upload, & anti formula injection
│   ├── App.vue                   # Shell utama aplikasi
│   ├── main.js                   # Entry point Vue
│   └── style.css                 # Konfigurasi Tailwind CSS & animasi transisi
├── supabase/
│   └── schema.sql                # Skema Postgres, fungsi RPC, bucket storage, RLS, & Realtime
├── tests/
│   ├── App.test.js               # Uji integrasi UI, login, tanggal real-time, & izin Krani/Manajer/APK
│   ├── accounts.test.js          # Uji autentikasi akun pilot
│   ├── excelService.test.js      # Uji parsing tanggal Excel UTC
│   ├── kpiEngine.test.js         # Uji cohort KPI, deadline state, & ranking multi-PIC
│   ├── security.test.js          # Uji sanitasi URL, formula injection, & validasi upload
│   └── supabaseSync.test.js      # Uji mapping row Supabase & pengurutan tugas
├── .env.example                  # Contoh variabel lingkungan Supabase
├── index.html                    # HTML root dengan Content-Security-Policy (CSP)
├── package.json                  # Dependensi & skrip npm
└── vite.config.js                # Konfigurasi Vite (outDir: 'docs', test env: 'jsdom')
```

---

## Pengembangan Lokal & Setup

### Prasyarat
- **Node.js 22+** dan **npm**

### Instalasi & Menjalankan Secara Lokal

```bash
# 1. Clone repositori
git clone https://github.com/sayahafidz/pamela-task-control.git
cd pamela-task-control

# 2. Instal dependensi
npm install

# 3. (Opsional) Siapkan variabel lingkungan Supabase bila memakai project Supabase sendiri
cp .env.example .env
# Isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY di .env
```

### Setup Database Supabase (Opsional untuk Cloud Baru)
Jalankan isi file [`supabase/schema.sql`](supabase/schema.sql) pada **SQL Editor** Supabase untuk membuat:
- Tabel `public.tasks`, `public.task_attachments`, dan `public.app_settings`
- Fungsi RPC `create_task_next_id` dan `replace_all_tasks`
- Storage bucket privat `pamela-attachments` (batas 10 MB, MIME type dokumen/gambar terizinkan)
- Publikasi `supabase_realtime` untuk sinkronisasi otomatis lintas perangkat

### Skrip Perintah (`package.json`)

| Perintah | Deskripsi |
| --- | --- |
| `npm run dev` | Menjalankan server development Vite di `http://127.0.0.1:5173` |
| `npm test` | Menjalankan seluruh unit & integration test dengan Vitest (`jsdom`) |
| `npm run build` | Membangun bundle produksi statis ke direktori `docs/` |
| `npm run preview` | Menjalankan preview hasil build produksi di `http://127.0.0.1:4173` |

---

## Deployment Otomatis (GitHub Pages)

Setiap push ke branch `main` atau `master` memicu workflow [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml):
1. `npm ci` — Instalasi dependensi bersih
2. `npm test` — Validasi seluruh test suite
3. `npm run build` — Kompilasi bundle produksi ke `./docs`
4. `actions/upload-pages-artifact` & `actions/deploy-pages` — Publikasi ke **https://sayahafidz.github.io/pamela-task-control/**

---

## Keamanan & Catatan Pilot

- **Validasi Upload Lampiran:** Hanya mengizinkan ekstensi & MIME dokumen/gambar (`pdf`, `png`, `jpg`, `jpeg`, `webp`, `doc`, `docx`, `xls`, `xlsx`, `ppt`, `pptx`, `txt`, `csv`) dengan ukuran maksimal **10 MB** dan sanitasi *path traversal* pada nama file.
- **Anti Formula Injection:** Sel Excel yang diawali `=`, `+`, `-`, `@`, tab, atau CR dinetralkan saat export `.xlsx`.
- **Content Security Policy (CSP):** Dikonfigurasi pada `index.html` untuk membatasi `script-src`, `object-src 'none'`, dan koneksi jaringan hanya ke origin aplikasi serta endpoint Supabase HTTPS/WSS.
- **Otorisasi di Lapisan Store:** Seluruh pembatasan peran (Krani tidak dapat menghapus tugas/dokumen maupun mengubah PIC/deadline/prioritas; Manajer *read-only*) divalidasi langsung di `useTaskStore.js`, bukan sekadar disembunyikan di UI.
- **Catatan Pilot Auth:** Autentikasi PIN sisi klien digunakan sebagai gerbang akses pilot untuk aplikasi web statis GitHub Pages; untuk data rahasia di perangkat bersama, integrasikan autentikasi server-side (OAuth/Supabase Auth) dan kebijakan RLS berbasis pengguna.
