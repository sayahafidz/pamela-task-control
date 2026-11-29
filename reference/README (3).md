# PAMELA TASK CONTROL — SDM

> Sistem Monitoring dan Pengendalian Tindak Lanjut Pekerjaan Bagian Personalia/SDM Kebun Gunung Pamela.

Dokumentasi konsolidasi percakapan pengembangan proyek, 29 November 2026. Dokumen ini merangkum keputusan, rancangan, rumus, dan kebutuhan aplikasi; bukan transkrip verbatim seluruh pesan. Bahasa utama: Indonesia.

## 1. Latar belakang dan tujuan

Proyek diinisiasi oleh APK untuk meningkatkan kedisiplinan karyawan Personalia/SDM dalam menyelesaikan tugas tepat waktu dan memudahkan APK selaku asisten memonitor pekerjaan. Awalnya digunakan My.Cicle, tetapi biaya menjadi pertimbangan. Alternatif yang dibahas: Trello, ClickUp, Notion, Google Sheets, AppSheet, Glide, Softr dan Power Apps. Pilihan akhir pengguna adalah web app Google Apps Script dengan Google Sheets sebagai database dan Google Drive sebagai penyimpanan lampiran, sehingga pengguna tidak perlu mengelola tugas secara manual di spreadsheet.

Cakupan pilot hanya Bagian Personalia/SDM Kebun Gunung Pamela; perluasan ke bagian lain ditunda sampai pilot dievaluasi dan mendapat persetujuan Manajer. Inovasi berfokus pada perubahan proses kerja, bukan sekadar penggunaan aplikasi.

## 2. Analisis permasalahan

### Fishbone dan USG

Pengguna telah menyusun Fishbone dan USG. Berdasarkan pembahasan sebelumnya, masalah prioritas adalah **keterlambatan PIC dalam menyelesaikan tugas sesuai tenggat waktu**, dengan skor USG 26. Faktor yang dibahas meliputi koordinasi manual, pencatatan terpisah, belum adanya monitoring menyeluruh dan evaluasi tindak lanjut terstruktur. Rincian skor per faktor dan diagram asli tidak direproduksi di sini karena tidak tersedia sebagai teks lengkap.

Pengantar USG menuju 5 Why:

> Hasil analisis USG menetapkan keterlambatan PIC dalam menyelesaikan tugas sesuai tenggat waktu sebagai prioritas utama dengan skor 26. Untuk mengetahui akar penyebab permasalahan tersebut secara mendalam, dilakukan analisis lanjutan menggunakan metode 5 Why sebagai dasar perumusan solusi melalui inovasi PAMELA TASK CONTROL.

### 5 Why

| Tahap | Pertanyaan | Jawaban |
|---|---|---|
| Why 1 | Mengapa tugas PIC terlambat diselesaikan? | Pemantauan progres dan tenggat waktu belum dilakukan secara konsisten. |
| Why 2 | Mengapa pemantauan belum konsisten? | Koordinasi tindak lanjut masih bergantung pada konfirmasi manual dan pencatatan terpisah. |
| Why 3 | Mengapa pencatatan masih terpisah? | Belum tersedia media bersama yang mencatat PIC, tenggat waktu, progres dan tindak lanjut. |
| Why 4 | Mengapa media monitoring belum terstruktur? | Belum ada mekanisme pencatatan dan pembaruan status yang terstandar. |
| Why 5 | Mengapa mekanisme monitoring belum terstandar? | Belum ada sistem monitoring digital terpusat untuk pengendalian progres, tenggat waktu dan evaluasi berkala. |

**Akar penyebab yang diusulkan:** belum adanya sistem monitoring digital terpusat dan terstandar untuk mengendalikan progres, tenggat waktu serta tindak lanjut pekerjaan SDM. Ini merupakan hipotesis yang perlu divalidasi melalui observasi dan konfirmasi PIC, bukan temuan kausal yang telah terbukti.

**Solusi:** PAMELA TASK CONTROL, sistem pencatatan dan monitoring digital terintegrasi dengan dashboard, pengingat visual deadline, dokumentasi dan evaluasi kinerja.

### SMART

| Unsur | Sasaran |
|---|---|
| Specific | Menerapkan sistem monitoring tugas SDM dengan PIC, deadline, status, kendala dan bukti penyelesaian. |
| Measurable | Minimal 90% tugas tercatat memiliki PIC dan deadline; minimal 80% tugas aktif diperbarui sesuai jadwal; ketepatan waktu meningkat dan keterlambatan menurun dibanding baseline. |
| Achievable | Memanfaatkan Google Sheets, Drive dan Apps Script tanpa lisensi aplikasi tambahan, sepanjang kuota, akun dan kebijakan perusahaan memungkinkan. |
| Relevant | Meningkatkan ketertiban administrasi, tanggung jawab, disiplin waktu dan pengendalian pekerjaan oleh APK. |
| Time-bound | Pilot empat minggu, mencakup persiapan, penerapan, monitoring dan evaluasi. |

Target di atas adalah usulan, bukan capaian aktual. Baseline dan target akhir perlu disepakati.

### Materi presentasi

Desain slide 5 Why dan SMART menggunakan tema sawit modern: hijau tua, hijau daun, putih/ivory, aksen emas, dekorasi daun sawit minimal dan tipografi jelas. Format yang diminta adalah widescreen PowerPoint 16:9 (ideal 1920 × 1080). Slide 5 Why juga perlu menonjolkan PAMELA TASK CONTROL sebagai solusi. Gambar pernah dibuat dalam percakapan, tetapi tidak disertakan kembali dalam README ini.

## 3. Lingkup pekerjaan dan peran

Jenis tugas: administrasi SDM, surat-menyurat, kehadiran dan koreksi data, tahapan administrasi penggajian (tanpa detail gaji), pelaporan, tindak lanjut arahan/rapat, audit dan kepatuhan.

- **APK / Asisten:** membuat atau mengoordinasikan tugas, menetapkan PIC dan deadline, memonitor dashboard, meninjau bukti dan mengevaluasi kandidat reward.
- **PIC / karyawan SDM:** mengerjakan tugas, memperbarui status dan kendala, mengunggah bukti penyelesaian.
- **Manajer:** menyetujui pilot, membantu mengatasi hambatan, menilai hasil dan keputusan perluasan.

Alur: arahan/rapat/pekerjaan rutin → registrasi tugas → penetapan PIC dan deadline → update progres dan lampiran → monitoring KPI → review → verifikasi/penutupan → evaluasi reward.

## 4. Spreadsheet dan struktur data

Versi awal memiliki Dashboard, Task Register SDM, Evaluasi Pilot dan Panduan. Versi KPI Cards memiliki Dashboard, Task Register SDM dan Panduan.

**Struktur kolom yang dikonfirmasi pengguna untuk rumus Excel/Sheets:**

| Kolom | Isi |
|---|---|
| A | ID Tugas |
| B | Nama Tugas |
| G | Deadline |
| H | Status |
| I | Tanggal Selesai |

Template KPI Cards sebelumnya menggunakan C Kategori, D PIC, E Prioritas, F Sumber Tugas, header baris 2, data mulai baris 3. Namun, respons kode Apps Script terakhir menggunakan pemetaan A ID, B Nama, C PIC, D Sumber, E Deadline, F Status, G Tanggal Selesai, H Link Lampiran, I Kendala. **Kedua skema tidak kompatibel.** Sebelum deployment, periksa header workbook aktual dan sesuaikan kode atau buat sheet database baru; jangan menimpa data lama. Nama sheet yang digunakan dalam contoh adalah `Task Register SDM`.

Data tambahan yang dibutuhkan aplikasi: PIC (idealnya ID/email unik), sumber, kategori, prioritas, kendala, lampiran, waktu dibuat, waktu diperbarui, dan riwayat perubahan deadline/status. Field terakhir merupakan rekomendasi pengembangan, bukan fitur yang telah dipastikan ada.

### Status dan aturan deadline

Dropdown status: `Belum Mulai`, `Dalam Proses`, `Menunggu Pihak Lain`, `Selesai`. Terlambat merupakan kondisi otomatis, bukan status manual. Deadline kemarin atau lebih lama dan belum selesai = merah. Deadline besok (H-1) dan belum selesai = kuning. Tugas selesai tidak diberi kedua warna tersebut. Tanggal selesai pada deadline dianggap tepat waktu. Tugas deadline hari ini belum overdue.

## 5. Rumus Excel / Google Sheets

Contoh menggunakan baris 3–501 dan titik koma sebagai separator; sesuaikan nama sheet, rentang, serta locale (koma jika diperlukan). Rumus berikut menggunakan skema A/G/H/I yang dikonfirmasi pengguna. Jika diletakkan pada Task Register sendiri, prefix nama sheet dapat dihapus.

### Total tugas

```excel
=COUNTIF('Task Register SDM'!$A$3:$A$501;"<>")
```

### Belum mulai, dalam proses, menunggu pihak lain, selesai

```excel
=COUNTIFS('Task Register SDM'!$A$3:$A$501;"<>";'Task Register SDM'!$H$3:$H$501;"Belum Mulai")
=COUNTIFS('Task Register SDM'!$A$3:$A$501;"<>";'Task Register SDM'!$H$3:$H$501;"Dalam Proses")
=COUNTIFS('Task Register SDM'!$A$3:$A$501;"<>";'Task Register SDM'!$H$3:$H$501;"Menunggu Pihak Lain")
=COUNTIFS('Task Register SDM'!$A$3:$A$501;"<>";'Task Register SDM'!$H$3:$H$501;"Selesai")
```

### Jumlah selesai tepat waktu

```excel
=SUMPRODUCT(('Task Register SDM'!$A$3:$A$501<>"")*('Task Register SDM'!$H$3:$H$501="Selesai")*ISNUMBER('Task Register SDM'!$G$3:$G$501)*ISNUMBER('Task Register SDM'!$I$3:$I$501)*('Task Register SDM'!$I$3:$I$501<='Task Register SDM'!$G$3:$G$501))
```

### Terlambat — belum selesai

```excel
=COUNTIFS('Task Register SDM'!$A$3:$A$501;"<>";'Task Register SDM'!$G$3:$G$501;"<"&TODAY();'Task Register SDM'!$G$3:$G$501;">0";'Task Register SDM'!$H$3:$H$501;"<>Selesai")
```

### Selesai terlambat

```excel
=SUMPRODUCT(('Task Register SDM'!$A$3:$A$501<>"")*('Task Register SDM'!$H$3:$H$501="Selesai")*ISNUMBER('Task Register SDM'!$G$3:$G$501)*ISNUMBER('Task Register SDM'!$I$3:$I$501)*('Task Register SDM'!$I$3:$I$501>'Task Register SDM'!$G$3:$G$501))
```

### KPI persentase selesai tepat waktu — definisi akhir pengguna

Penyebut: seluruh tugas valid yang deadline-nya sudah lewat, apa pun statusnya. Pembilang: subset dari tugas tersebut yang sudah selesai sebelum atau pada deadline. Tugas belum mulai, dalam proses, menunggu pihak lain, atau selesai terlambat mengurangi KPI ketika deadline terlewati. Tugas dengan deadline hari ini atau mendatang belum masuk cohort. Ini menggantikan definisi awal yang hanya membagi dengan jumlah tugas selesai.

```excel
=IFERROR(SUMPRODUCT(('Task Register SDM'!$A$3:$A$501<>"")*ISNUMBER('Task Register SDM'!$G$3:$G$501)*('Task Register SDM'!$G$3:$G$501>0)*('Task Register SDM'!$G$3:$G$501<TODAY())*('Task Register SDM'!$H$3:$H$501="Selesai")*ISNUMBER('Task Register SDM'!$I$3:$I$501)*('Task Register SDM'!$I$3:$I$501>0)*('Task Register SDM'!$I$3:$I$501<='Task Register SDM'!$G$3:$G$501))/COUNTIFS('Task Register SDM'!$A$3:$A$501;"<>";'Task Register SDM'!$G$3:$G$501;"<"&TODAY();'Task Register SDM'!$G$3:$G$501;">0");0)
```

Format Percentage. Contoh: 10 tugas telah melewati deadline, 7 selesai tepat waktu, 1 selesai terlambat, 2 belum selesai → 70%. Bila belum ada tugas yang masuk cohort, rumus menampilkan 0%; untuk aplikasi sebaiknya tampilkan N/A agar tidak disalahartikan sebagai kinerja buruk. Gunakan tanggal tanpa jam atau normalisasi tanggal jika data menyimpan timestamp.

### Persentase penyelesaian tugas

```excel
=IFERROR(COUNTIFS('Task Register SDM'!$A$3:$A$501;"<>";'Task Register SDM'!$H$3:$H$501;"Selesai")/COUNTIF('Task Register SDM'!$A$3:$A$501;"<>");0)
```

### Dropdown dan conditional formatting

Excel: Data → Data Validation → List. Source: `Belum Mulai,Dalam Proses,Menunggu Pihak Lain,Selesai` (separator sesuai locale). Google Sheets: Data → Data validation → Dropdown.

Google Sheets: hapus aturan warna impor yang bertabrakan, lalu Format → Conditional formatting → Custom formula is. Apply to range `B3:B501`.

Merah:

```excel
=AND($B3<>"";ISNUMBER($G3);$G3<TODAY();$H3<>"Selesai")
```

Kuning H-1:

```excel
=AND($B3<>"";ISNUMBER($G3);$G3=TODAY()+1;$H3<>"Selesai")
```

Pastikan deadline benar-benar tanggal numerik (uji `=ISNUMBER(G3)`), zona waktu spreadsheet Asia/Jakarta, serta referensi baris pertama cocok dengan apply range. Format angka sebagai Date tidak otomatis mengubah teks menjadi tanggal. Excel: Home → Conditional Formatting → New Rule → Use a formula.

## 6. Dashboard dan desain visual

KPI cards: Total Tugas (hijau tua), Selesai Tepat Waktu % (hijau muda), Terlambat (merah), Penyelesaian % (biru). Tambahan: jumlah selesai tepat waktu dan selesai terlambat. Warna tema utama #245447; gunakan grid rapi, angka besar, label ringkas, dan latar terang.

- Column/bar chart: Total Tugas, Belum Mulai, Dalam Proses, Menunggu Pihak Lain, Terlambat, Selesai. Total adalah ringkasan, bukan kategori yang dijumlahkan. Overdue dapat overlap dengan status aktif; jika grafik dimaksudkan sebagai distribusi, jadikan overdue kategori eksklusif dan keluarkan tugas overdue dari tiga status aktif.
- Gauge/progress: KPI tepat waktu vs target yang disepakati.
- Line chart: tren mingguan ketepatan waktu dan keterlambatan; membutuhkan snapshot atau histori data, bukan hanya status terakhir.
- Tabel perhatian: tugas terlambat, PIC, deadline, kendala, tindakan berikutnya.

## 7. Web app Google Apps Script

### Kebutuhan fungsional

1. Dashboard KPI otomatis dan grafik status.
2. Form tambah tugas (nama, PIC, sumber, deadline, status, tanggal selesai, catatan; kategori/prioritas bila dipertahankan).
3. Task Register dengan filter PIC/status, edit dan monitoring H-1/overdue.
4. Upload file **di sisi kanan setiap baris tugas**, dengan tautan bukti di Google Drive; lebih dari satu lampiran per tugas.
5. Ranking PIC untuk reward berdasarkan jumlah tugas tepat waktu, volume tugas dan persentase ketepatan waktu; evaluasi APK atas kualitas/kesulitan tugas.
6. Akses via browser desktop/HP; tidak perlu input manual pada Excel untuk operasional rutin.
7. Pengembangan berikutnya: identitas/login pengguna, pembatasan hak akses, tren bulanan, notifikasi, histori perubahan dan approval penyelesaian.

### Arsitektur

```text
Browser (Index.html: HTML/CSS/JS)
        | google.script.run
Apps Script (Code.gs)
        |--- SpreadsheetApp → Google Sheets (database)
        |--- DriveApp → Google Drive (lampiran)
```

Prototype sebelumnya disebut memiliki `doGet`, `getData`, `saveTask`, `deleteTask`, `uploadAttachment`, serta helper sheet, folder dan KPI. UI berisi kartu KPI, tabel tugas, filter, form, tombol upload per baris, dan ranking. Nama paket: `PAMELA_TASK_CONTROL_GoogleScript.zip` (Code.gs, Index.html, README.txt). Nama workbook: `PAMELA_TASK_CONTROL_KPI_Cards.xlsx`, versi unggahan pengguna `PAMELA_TASK_CONTROL_KPI_Cards(2).xlsx`. File ini didokumentasikan sebagai riwayat, bukan dilampirkan dalam ekspor README.

### Pemasangan prototype

1. Buat salinan Google Sheets agar data asli aman.
2. Verifikasi skema header yang dipakai kode; lebih aman buat tab database baru jika berbeda.
3. Google Sheets → Extensions → Apps Script.
4. Salin backend ke `Code.gs`, buat HTML file bernama `Index`, salin UI ke `Index.html`.
5. Set timezone project dan spreadsheet ke Asia/Jakarta. Untuk web app gunakan ID spreadsheet yang ditetapkan dan `SpreadsheetApp.openById` jika konteks spreadsheet aktif tidak tersedia.
6. Deploy → New deployment → Web app. Pilih akses internal sesuai kebijakan perusahaan, otorisasi Sheets dan Drive, uji URL.
7. Uji dengan data dummy sebelum membuka akses ke karyawan. Deployment sebagai pemilik tidak dengan sendirinya memberikan pembatasan per PIC.

### Catatan audit kode prototype / prioritas perbaikan

Kode sebelumnya belum diuji pada akun pengguna. Berdasarkan kode yang dibahas, terdapat beberapa masalah yang harus dibereskan sebelum penggunaan resmi:

- Pemetaan kolom berbeda dengan skema rumus A/G/H/I. Jangan gunakan langsung tanpa verifikasi.
- Perhitungan KPI prototype menggunakan deadline hari ini atau lebih awal pada penyebut, tetapi pembilang mencakup seluruh penyelesaian tepat waktu termasuk deadline mendatang. Bisa menghasilkan >100%. Gunakan cohort identik untuk kedua bagian, yaitu deadline < hari ini sesuai keputusan terakhir pengguna.
- Bedakan `overdue belum selesai` dan `selesai terlambat`; jangan memakai perbandingan jam saat ini untuk menganggap tugas deadline hari ini terlambat.
- Edit tugas pada prototype berpotensi mengosongkan link lampiran yang telah ada; pertahankan link lama saat edit. Validasi keberadaan ID sebelum membuat file.
- Jangan gunakan ID berdasarkan jumlah baris; gunakan UUID atau counter yang aman terhadap penghapusan dan concurrent writes (LockService).
- Tanggal selesai sebaiknya ditetapkan server ketika status berubah ke Selesai, dan perubahan historis hanya oleh APK dengan jejak audit. Deadline asli perlu dipertahankan agar KPI/reward tidak dapat dimanipulasi.
- Tambahkan otorisasi server-side: APK mengelola tugas dan penugasan; PIC hanya memperbarui tugas yang diizinkan; akses viewer untuk manajemen bila perlu. Validasi semua input; batasi tipe/ukuran file dan akses Drive; jangan jadikan tautan publik. Hindari data pribadi sensitif/payroll pada sistem bersama tanpa izin.
- Perbaiki rendering UI dan keamanan input: hindari interpolasi ID ke inline event handler, validasi URL lampiran, cegah formula injection pada nilai spreadsheet, dan gunakan escaping/DOM APIs yang tepat.
- Ranking prototype belum menyajikan persentase ketepatan waktu per PIC sesuai cohort final. Tambahkan perhitungan tersebut, periode, dan evaluasi kualitas kerja. Reward tidak boleh otomatis tanpa verifikasi APK.
- Tidak ada jaminan layanan gratis tanpa batas: perhatikan Apps Script, Sheets dan Drive quotas serta kebijakan akun perusahaan.

## 8. Reward dan monitoring disiplin

Tujuan pengguna: memberikan reward kepada karyawan yang menangani tugas paling banyak dan menyelesaikannya tepat waktu. Usulan awal ranking: jumlah selesai tepat waktu (descending), persentase tepat waktu serta total tugas sebagai konteks; prototype sebelumnya memakai jumlah tepat waktu kemudian total tugas sebagai tie-breaker. Rumus bobot dan kriteria final belum disepakati.

Rekomendasi: pilih periode bulanan, gunakan cohort deadline yang konsisten, tampilkan total tugas jatuh tempo, selesai tepat waktu, selesai terlambat, overdue belum selesai dan persentase tepat waktu per PIC. Pertimbangkan jumlah minimum tugas, kompleksitas, mutu bukti, kendala di luar kendali PIC, dan pemeriksaan APK sebelum menentukan reward. Jangan mengubah tenggat secara diam-diam untuk memperbaiki skor.

## 9. Pilot empat minggu dan evaluasi

| Minggu | Aktivitas |
|---|---|
| 1 | Pemetaan proses, baseline, persetujuan, penetapan PIC dan konfigurasi. |
| 2 | Input tugas aktual, briefing PIC, mulai penggunaan. |
| 3 | Review progres, keterlambatan, kendala dan kepatuhan update. |
| 4 | Evaluasi hasil, feedback pengguna dan presentasi Manajer. |

Indikator: kelengkapan PIC/deadline ≥90%, kepatuhan update ≥80%, persentase tepat waktu meningkat, keterlambatan menurun, waktu penelusuran status lebih singkat. Catat kondisi sebelum/sesudah pada periode sebanding. Ukur proporsi keterlambatan selain jumlah absolut jika volume tugas berubah. Perluasan lintas bagian hanya setelah evaluasi dan persetujuan.

## 10. Checklist pengujian sebelum go-live

- [ ] Header dan mapping sesuai, data lama tidak tertimpa.
- [ ] Tambah/edit tugas, filter dan pencarian bekerja.
- [ ] H-1 kuning, deadline kemarin merah, deadline hari ini tidak overdue.
- [ ] Tugas selesai sebelum/pada deadline dihitung tepat waktu; selesai sesudah deadline tidak.
- [ ] Semua tugas yang telah melewati deadline masuk penyebut KPI tanpa memandang status.
- [ ] Tugas dengan deadline mendatang tidak masuk cohort; KPI tidak lebih dari 100%.
- [ ] Tanggal kosong/invalid dan status tanpa tanggal selesai ditangani.
- [ ] Upload per tugas, multi-lampiran dan edit tidak menghapus bukti lama.
- [ ] PIC tidak dapat mengubah tugas orang lain atau memanipulasi deadline/tanggal selesai tanpa izin.
- [ ] Hak akses Drive dan web app tidak publik, uji dengan akun PIC dan APK.
- [ ] Ranking per periode cocok dengan perhitungan manual dan kebijakan reward.
- [ ] Backup, audit trail dan penanganan error diuji.

## 11. Referensi teknis

- Google Apps Script: https://developers.google.com/apps-script
- Web Apps: https://developers.google.com/apps-script/guides/web
- HTML Service: https://developers.google.com/apps-script/guides/html
- Spreadsheet service: https://developers.google.com/apps-script/reference/spreadsheet
- Drive service: https://developers.google.com/apps-script/reference/drive

## 12. Status proyek dan langkah berikutnya

Rancangan inovasi, analisis 5 Why/SMART, konsep slide, template Excel, KPI, aturan deadline dan prototype Apps Script telah dibahas. Belum ada bukti deployment berhasil, pengujian dengan akun Google pengguna, hasil pilot, atau keputusan reward final. Langkah berikutnya: verifikasi skema workbook aktual, revisi prototype berdasarkan catatan audit di atas, uji dengan data dummy, lalu jalankan pilot SDM. README ini tidak memuat transkrip verbatim, gambar slide, atau source code lengkap; tujuannya menjadi dokumentasi proyek dan handoff pengembangan.
