# PAMELA TASK CONTROL

> Sistem monitoring dan pengendalian tindak lanjut pekerjaan Bagian Personalia/SDM — Kebun Gunung Pamela.

Dokumentasi hasil diskusi hingga 29 November 2026. Dokumen ini merupakan konsolidasi seluruh pembahasan proyek, bukan transkrip verbatim. Rumus menggunakan struktur kolom terakhir yang disepakati; beberapa contoh rumus sebelumnya telah digantikan oleh definisi KPI yang lebih baru.

## 1. Latar belakang dan tujuan

Inovasi ini berawal dari kebutuhan akan aplikasi pengelolaan tugas bersama yang tidak memerlukan biaya lisensi tambahan, setelah penggunaan My.Cicle dirasakan berbayar. Solusi awal memanfaatkan Google Sheets dan Google Drive, dengan kemungkinan dikembangkan menjadi aplikasi internal.

PAMELA TASK CONTROL bukan sekadar to-do list: sistem ini bertujuan meningkatkan keteraturan pencatatan tugas, kejelasan PIC, pemantauan tenggat waktu, akuntabilitas, dan kemudahan evaluasi tindak lanjut pekerjaan.

- Lokasi: Kebun Gunung Pamela.
- Inisiator/koordinator: APK.
- Lingkup pilot: Bagian Personalia/SDM, termasuk PIC yang ditunjuk di bagian tersebut.
- Pengembangan lintas bagian: tahap berikutnya setelah hasil pilot dievaluasi dan disetujui Manajer.
- Fasilitas awal: Excel, Google Sheets, Google Drive (sesuai kebijakan perusahaan).
- Durasi pilot usulan: empat minggu.

## 2. Alternatif platform yang dibahas

| Platform | Kegunaan | Pertimbangan |
|---|---|---|
| Trello | Kanban dan kolaborasi tugas | Paket gratis terbatas; cek batas pengguna dan board |
| Google Sheets | Database tugas, formula, dashboard | Pilihan awal, fleksibel dan mudah diadaptasi |
| ClickUp | Manajemen proyek dan tugas | Batas fitur paket gratis perlu diperiksa |
| Notion | Database tugas dan dokumentasi | Batas kolaborasi paket gratis perlu diperiksa |
| Google AppSheet | Aplikasi no-code berbasis Sheets | Rekomendasi pengembangan; prototype dan penggunaan produksi memiliki ketentuan lisensi berbeda |
| Glide | Aplikasi dengan antarmuka modern | Periksa kuota, integrasi, dan biaya penggunaan |
| Softr | Portal dan aplikasi web internal | Periksa batas pengguna serta integrasi |
| Microsoft Power Apps | Aplikasi dalam ekosistem Microsoft 365 | Bergantung pada lisensi perusahaan |

Tidak ada jaminan bahwa aplikasi produksi multiuser bisa digunakan gratis. Periksa ketentuan lisensi dan izin perusahaan sebelum deployment. Tidak ada pengecekan ulang harga atau kuota dalam ekspor ini.

## 3. Analisis permasalahan

### 3.1 Fishbone

Analisis Fishbone telah dibuat oleh inisiator. Poin yang dibahas dalam percakapan adalah koordinasi manual, pencatatan terpisah, belum adanya tools monitoring menyeluruh, dan belum adanya evaluasi tindak lanjut yang terstruktur. Diagram asli tidak disalin ke README ini.

### 3.2 USG (Urgency, Seriousness, Growth)

Masalah prioritas yang disebut dalam pembahasan: **keterlambatan PIC dalam menyelesaikan tugas sesuai tenggat waktu**, skor **26**. Skor ini mengikuti pembahasan sebelumnya; tabel penilaian asli tidak tersedia untuk diverifikasi ulang dalam ekspor ini.

**Pengantar menuju 5 Why:**

> Hasil analisis USG menetapkan keterlambatan PIC dalam menyelesaikan tugas sesuai tenggat waktu sebagai prioritas utama dengan skor 26. Untuk mengetahui akar penyebab permasalahan tersebut secara mendalam, dilakukan analisis lanjutan menggunakan metode 5 Why sebagai dasar perumusan solusi melalui inovasi PAMELA TASK CONTROL.

### 3.3 Analisis 5 Why

| Tahap | Pertanyaan | Jawaban/dugaan penyebab |
|---|---|---|
| Why 1 | Mengapa tugas PIC terlambat diselesaikan? | Pemantauan progres dan tenggat waktu belum dilakukan secara konsisten. |
| Why 2 | Mengapa pemantauan belum konsisten? | Koordinasi tindak lanjut masih bergantung pada konfirmasi manual dan pencatatan terpisah. |
| Why 3 | Mengapa pencatatan masih terpisah? | Belum tersedia media bersama yang mencatat PIC, deadline, status progres, dan tindak lanjut. |
| Why 4 | Mengapa media monitoring belum terstruktur? | Belum ada mekanisme pencatatan dan pembaruan status yang terstandar. |
| Why 5 | Mengapa mekanisme belum terstandar? | Belum ada sistem monitoring digital terpusat untuk pengendalian progres, tenggat waktu, dan evaluasi tindak lanjut secara berkala. |

**Akar penyebab yang diusulkan:** belum adanya sistem monitoring digital terpusat dan terstandar untuk mengendalikan progres, tenggat waktu, serta tindak lanjut pekerjaan Bagian Personalia/SDM.

**Solusi:** PAMELA TASK CONTROL, dengan pencatatan terpusat, PIC dan deadline yang jelas, status yang dapat diperbarui, dashboard, indikator keterlambatan, dan review berkala.

Rangkaian 5 Why merupakan hipotesis yang perlu divalidasi melalui observasi dan konfirmasi kepada PIC. Ketiadaan aplikasi saja tidak membuktikan penyebab keterlambatan; kendala kapasitas, dependensi, dan proses kerja juga perlu diperhatikan.

### 3.4 SMART

| Aspek | Rancangan sasaran |
|---|---|
| Specific | Menerapkan sistem monitoring tugas SDM berbasis Sheets dan Drive, mencatat PIC, tenggat waktu, progres, kendala, dan bukti penyelesaian bila diperlukan. |
| Measurable | Minimal 90% tugas memiliki PIC dan deadline; minimal 80% tugas aktif diperbarui sesuai jadwal; ketepatan waktu meningkat dan keterlambatan menurun dibanding baseline. |
| Achievable | Menggunakan fasilitas digital yang tersedia dan memulai pada lingkup SDM, tanpa pengembangan aplikasi khusus pada tahap awal. |
| Relevant | Mendukung keteraturan administrasi, akuntabilitas PIC, dan pengendalian ketepatan waktu pekerjaan. |
| Time-bound | Pilot empat minggu, meliputi baseline, implementasi, monitoring, dan evaluasi. |

Target merupakan usulan, bukan hasil aktual. Angka dan definisi periode perlu disepakati sebelum pilot.

### 3.5 Konsep presentasi

Alur: Fishbone → USG → 5 Why → akar penyebab → PAMELA TASK CONTROL sebagai solusi → SMART → implementasi → evaluasi.

Desain slide yang diminta: tema sawit modern, hijau tua, hijau daun, aksen emas, tipografi bersih, format widescreen PowerPoint 16:9 (idealnya 1920 × 1080 piksel untuk gambar). Slide 5 Why perlu menonjolkan solusi PAMELA TASK CONTROL; slide SMART mengikuti identitas visual yang sama. Gambar slide yang pernah dibuat tidak disertakan sebagai aset dalam README ini.

## 4. Ruang lingkup pekerjaan dan peran

Contoh kategori tugas (ilustratif, bukan data aktual): administrasi SDM, kehadiran dan data karyawan, tahapan administrasi penggajian, pelaporan, tindak lanjut arahan/rapat, audit dan kepatuhan. Prioritaskan pekerjaan yang memiliki tenggat, membutuhkan koordinasi, atau memerlukan bukti penyelesaian.

| Peran | Tanggung jawab |
|---|---|
| APK | Koordinasi sistem, pencatatan/delegasi, monitoring dashboard, review dan eskalasi kendala |
| PIC SDM | Memperbarui status, progres, kendala, tanggal selesai, dan bukti apabila diperlukan |
| Manajer/atasan | Menyetujui pilot, membantu menyelesaikan hambatan, mengevaluasi hasil |

Setiap tugas memiliki satu PIC utama. Perubahan deadline perlu dicatat alasannya. Status selesai digunakan setelah output tersedia dan diverifikasi bila diperlukan.

## 5. Struktur spreadsheet

Template awal membahas Dashboard, Task Register, Evaluasi, dan Petunjuk. Template KPI yang kemudian dibuat menggunakan Dashboard, Task Register SDM, dan Panduan.

Struktur kolom terakhir yang dikonfirmasi pengguna:

| Kolom | Isi |
|---|---|
| A | ID Tugas |
| B | Nama Tugas |
| G | Deadline |
| H | Status |
| I | Tanggal Selesai |

Pada template KPI, kolom tambahan C–F diusulkan berisi Kategori, PIC, Prioritas, dan Sumber Tugas. Kolom tersebut dapat disesuaikan dengan file aktual. Kolom opsional: progres, kendala, tindak lanjut, link bukti Drive, tanggal update, verifikator.

Rumus berikut menggunakan sheet `Task Register SDM` dan baris 3–501, mengikuti template KPI terakhir. Jika file aktual dimulai di baris 2 atau nama sheet berbeda, sesuaikan seluruh referensi. Jika locale memakai koma sebagai pemisah argumen, ganti titik koma dengan koma. Tanggal harus berupa nilai tanggal spreadsheet yang valid, bukan teks. ID hanya diisi untuk tugas aktual, bukan baris placeholder.

## 6. Dropdown status

Status manual:

```text
Belum Mulai
Dalam Proses
Menunggu Pihak Lain
Selesai
```

Excel: pilih `H3:H501` → Data → Data Validation → Allow: List → Source:

```text
Belum Mulai,Dalam Proses,Menunggu Pihak Lain,Selesai
```

Google Sheets: pilih rentang yang sama → Data → Data validation → Dropdown → tambahkan empat opsi.

Terlambat bukan status manual; dihitung berdasarkan deadline yang sudah lewat dan tugas belum selesai. Selesai terlambat merupakan hasil penilaian tanggal penyelesaian, bukan status yang harus dipilih PIC.

## 7. Rumus dashboard

### 7.1 Total tugas

```excel
=COUNTIF('Task Register SDM'!$A$3:$A$501;"<>")
```

### 7.2 Belum mulai, dalam proses, menunggu pihak lain, selesai

```excel
=COUNTIFS('Task Register SDM'!$A$3:$A$501;"<>";'Task Register SDM'!$H$3:$H$501;"Belum Mulai")
=COUNTIFS('Task Register SDM'!$A$3:$A$501;"<>";'Task Register SDM'!$H$3:$H$501;"Dalam Proses")
=COUNTIFS('Task Register SDM'!$A$3:$A$501;"<>";'Task Register SDM'!$H$3:$H$501;"Menunggu Pihak Lain")
=COUNTIFS('Task Register SDM'!$A$3:$A$501;"<>";'Task Register SDM'!$H$3:$H$501;"Selesai")
```

### 7.3 Terlambat (belum selesai)

```excel
=COUNTIFS('Task Register SDM'!$A$3:$A$501;"<>";'Task Register SDM'!$G$3:$G$501;"<"&TODAY();'Task Register SDM'!$G$3:$G$501;">0";'Task Register SDM'!$H$3:$H$501;"<>Selesai")
```

### 7.4 Jumlah selesai tepat waktu

```excel
=SUMPRODUCT(('Task Register SDM'!$A$3:$A$501<>"")*('Task Register SDM'!$H$3:$H$501="Selesai")*ISNUMBER('Task Register SDM'!$G$3:$G$501)*ISNUMBER('Task Register SDM'!$I$3:$I$501)*('Task Register SDM'!$I$3:$I$501<='Task Register SDM'!$G$3:$G$501))
```

### 7.5 Jumlah selesai terlambat

```excel
=SUMPRODUCT(('Task Register SDM'!$A$3:$A$501<>"")*('Task Register SDM'!$H$3:$H$501="Selesai")*ISNUMBER('Task Register SDM'!$G$3:$G$501)*ISNUMBER('Task Register SDM'!$I$3:$I$501)*('Task Register SDM'!$I$3:$I$501>'Task Register SDM'!$G$3:$G$501))
```

### 7.6 KPI persentase selesai tepat waktu (definisi FINAL yang diminta)

Pembilang: tugas dengan deadline yang sudah lewat, status Selesai, dan tanggal penyelesaian tidak melebihi deadline. Penyebut: seluruh tugas dengan deadline yang sudah lewat, apa pun statusnya. Tugas yang belum selesai setelah deadline maupun tugas selesai terlambat menurunkan KPI. Tugas yang deadline-nya hari ini atau mendatang belum dievaluasi dalam definisi ini, termasuk tugas yang sudah selesai lebih awal.

```excel
=IFERROR(SUMPRODUCT(('Task Register SDM'!$A$3:$A$501<>"")*ISNUMBER('Task Register SDM'!$G$3:$G$501)*('Task Register SDM'!$G$3:$G$501<TODAY())*('Task Register SDM'!$H$3:$H$501="Selesai")*ISNUMBER('Task Register SDM'!$I$3:$I$501)*('Task Register SDM'!$I$3:$I$501<='Task Register SDM'!$G$3:$G$501))/COUNTIFS('Task Register SDM'!$A$3:$A$501;"<>";'Task Register SDM'!$G$3:$G$501;"<"&TODAY();'Task Register SDM'!$G$3:$G$501;">0");0)
```

Format sel sebagai Percentage. Contoh: 10 tugas telah melewati deadline; 7 selesai tepat waktu, 1 selesai terlambat, 2 belum selesai → 70%. Bila tidak ada tugas yang jatuh tempo, formula mengembalikan 0%; untuk membedakan kondisi belum ada data dari kegagalan KPI, opsional ganti nilai terakhir `0` dengan `"N/A"`.

Definisi lama (jumlah selesai tepat waktu dibagi semua tugas yang sudah selesai) tidak lagi digunakan sebagai KPI utama karena mengabaikan tugas yang terlambat tetapi belum selesai.

### 7.7 KPI penyelesaian tugas

```excel
=IFERROR(COUNTIFS('Task Register SDM'!$A$3:$A$501;"<>";'Task Register SDM'!$H$3:$H$501;"Selesai")/COUNTIF('Task Register SDM'!$A$3:$A$501;"<>");0)
```

Format sebagai Percentage. KPI ini berbeda dari ketepatan waktu.

### 7.8 Kondisi deadline (kolom tambahan opsional, misalnya J3)

```excel
=IF(A3="";"";IF(H3="Selesai";"Selesai";IF(G3="";"Belum Ada Deadline";IF(G3<TODAY();"Terlambat";"Belum Terlambat"))))
```

Salin ke bawah. Status asli tetap di H.

## 8. Conditional formatting

Tujuan: nama tugas di kolom B berwarna merah jika melewati deadline dan belum selesai; kuning jika deadline besok (H-1) dan belum selesai. Tugas selesai tidak berwarna merah/kuning berdasarkan aturan ini.

Rentang: `B3:B501`.

**Merah — overdue:**

```excel
=AND($B3<>"";ISNUMBER($G3);$G3<TODAY();$H3<>"Selesai")
```

**Kuning — H-1:**

```excel
=AND($B3<>"";ISNUMBER($G3);$G3=TODAY()+1;$H3<>"Selesai")
```

Excel: Home → Conditional Formatting → New Rule → Use a formula to determine which cells to format → Format → Fill. Pastikan Applies to `=$B$3:$B$501`.

Google Sheets: Format → Conditional formatting → Apply to range `B3:B501` → Custom formula is → masukkan formula dan pilih warna → Done. Jika impor Excel membuat aturan tidak berfungsi, hapus aturan merah/kuning lama yang bermasalah dan buat ulang langsung di Sheets. Periksa locale/pemisah argumen, tanggal numerik (`=ISNUMBER(G3)`), rentang dan nomor baris awal, aturan yang bertabrakan, serta timezone spreadsheet (Asia/Jakarta jika sesuai). Format → Number → Date mengubah tampilan, tetapi teks tanggal yang tidak dikenali perlu dikonversi atau diinput ulang. Jika tanggal mengandung jam, gunakan `INT($G3)` dalam perbandingan hari.

Uji dengan deadline kemarin, besok, tiga hari mendatang, dan tugas yang sudah selesai. Deadline hari ini tidak termasuk H-1 maupun overdue menurut aturan yang diminta.

## 9. Desain dashboard dan grafik

Empat KPI cards utama: Total Tugas (hijau tua), Selesai Tepat Waktu % (hijau muda), Terlambat (merah muda), Penyelesaian Tugas % (biru muda). Judul 10–12 pt, angka 24–32 pt, rata tengah, gridlines disembunyikan. Contoh area Excel: B3:D3 untuk judul, B4:D6 untuk nilai; ulangi untuk kartu berikutnya menggunakan Merge & Center. Gunakan rumus, bukan angka tetap.

Grafik yang dibahas:

- Column/bar chart: Total Tugas, Belum Mulai, Dalam Proses, Menunggu Pihak Lain, Terlambat, Selesai. Grafik horizontal juga cocok untuk label panjang. Buat tabel dua kolom (Indikator dan Jumlah), pilih tabel → Insert/Sisipkan → Chart/Grafik → pilih chart, aktifkan data labels.
- Pie/donut: cocok untuk proporsi bila kategorinya saling eksklusif. Jangan masukkan Total Tugas sebagai irisan.
- Gauge: realisasi KPI terhadap target yang telah disepakati.
- Line chart: tren mingguan ketepatan waktu dan keterlambatan; perlu snapshot mingguan agar perubahan historis tidak hilang saat status terbaru berubah.
- Tabel prioritas: nama tugas terlambat, PIC, deadline, kendala, tindak lanjut.

Catatan: Terlambat dapat bertumpang tindih dengan status Belum Mulai, Dalam Proses, dan Menunggu Pihak Lain. Untuk grafik distribusi yang jumlah kategorinya harus sama dengan total tugas, buat kategori turunan yang memprioritaskan Terlambat untuk tugas aktif overdue, baru status lainnya. Total Tugas lebih tepat ditampilkan sebagai kartu terpisah. Jika tetap menampilkan enam batang sebagai ringkasan KPI, jangan menjumlahkan batang-batang tersebut.

## 10. Rencana pilot dan evaluasi

| Minggu | Aktivitas |
|---|---|
| 1 | Identifikasi masalah, pemetaan tugas, baseline, persetujuan dan pemilihan PIC |
| 2 | Input tugas aktual, penetapan PIC/deadline, pengarahan penggunaan |
| 3 | Monitoring progres dan review kendala/keterlambatan |
| 4 | Evaluasi, perbandingan baseline, masukan pengguna, laporan ke Manajer |

| Indikator | Target awal / metode |
|---|---|
| Kelengkapan PIC dan deadline | ≥90% tugas tercatat |
| Kepatuhan update | ≥80% tugas aktif diperbarui sesuai jadwal |
| Ketepatan waktu | Meningkat dibanding baseline menggunakan definisi KPI final |
| Jumlah tugas terlambat | Menurun dibanding baseline; perhatikan perubahan volume tugas |
| Waktu penelusuran status | Lebih singkat dibanding baseline, diuji pada sampel sebanding |

Untuk mengukur kepatuhan update, catat tanggal pembaruan atau simpan log review. Jangan menyimpulkan keberhasilan tanpa data aktual. Gunakan periode pembanding yang konsisten.

## 11. Pengembangan menjadi aplikasi sederhana

Rekomendasi: Google AppSheet dengan Google Sheets sebagai sumber data. Mulai dari prototype kecil yang diuji APK/PIC SDM, baru pertimbangkan deployment sesuai lisensi.

Rancangan menu:

- Dashboard: KPI, grafik, ringkasan pekerjaan.
- Task Register: daftar, tambah, edit, detail tugas.
- Deadline Monitoring: tugas overdue dan H-1.
- KPI & Performance: ketepatan waktu, penyelesaian, tren.
- Tambah Tugas: form input dengan validasi.
- Automation (opsional): reminder dan notifikasi jika didukung lisensi dan kebijakan perusahaan.

Rencana teknis usulan: rapikan tabel Sheets dengan satu baris header, ID unik, tipe kolom yang benar, dan tanpa merged cells pada tabel sumber; hubungkan ke AppSheet; tetapkan ID sebagai key; konfigurasi form, status Enum, Date untuk deadline dan tanggal selesai, tampilan tugas serta dashboard; buat filter untuk overdue dan H-1; uji hak akses dan sinkronisasi. Rencana ini belum diimplementasikan atau diuji. Jika no-code tidak memenuhi syarat biaya/akses, evaluasi alternatif sebelum memilih platform produksi.

## 12. Keamanan data

Gunakan akun perusahaan jika tersedia dan diizinkan. Batasi editor/viewer, jangan gunakan link publik, jangan menyimpan rincian gaji, informasi pribadi karyawan, atau dokumen rahasia di tracker bersama tanpa otorisasi. Link bukti Drive harus memiliki izin yang tepat. Hak akses aplikasi dan spreadsheet harus benar-benar ditegakkan, bukan sekadar filter tampilan.

## 13. Usulan narasi kepada Manajer

PAMELA TASK CONTROL merupakan inovasi sistem monitoring dan pengendalian tindak lanjut pekerjaan Bagian Personalia/SDM Kebun Gunung Pamela berbasis Google Sheets dan Google Drive. Inovasi ini dirancang untuk meningkatkan keteraturan pencatatan tugas, kejelasan penanggung jawab, ketepatan waktu penyelesaian, serta kemudahan pemantauan progres pekerjaan. Implementasi direncanakan melalui uji coba empat minggu dengan indikator keberhasilan yang terukur. Apabila hasil uji coba menunjukkan manfaat, sistem dapat dikembangkan menjadi aplikasi internal dan diperluas ke bagian lain sesuai kebutuhan serta kebijakan perusahaan.

## 14. Status proyek dan artefak

- [x] Konsep inovasi dan nama proyek.
- [x] Fokus pilot SDM ditetapkan.
- [x] Pembahasan Fishbone, USG, 5 Why dan SMART.
- [x] Desain slide bergambar bertema sawit modern pernah dibuat.
- [x] Template Excel dan KPI cards pernah dibuat.
- [x] Definisi KPI ketepatan waktu diperbarui agar menghitung tugas overdue yang belum selesai sebagai kegagalan.
- [x] Aturan warna deadline dibahas untuk Excel dan Google Sheets.
- [ ] Validasi akar penyebab bersama PIC dan data baseline.
- [ ] Verifikasi rumus dan conditional formatting pada file aktual setelah konversi.
- [ ] Pilot empat minggu dan pengukuran manfaat.
- [ ] Prototype AppSheet dan pemeriksaan lisensi/izin.
- [ ] Evaluasi Manajer dan keputusan perluasan.

Nama artefak yang pernah muncul dalam percakapan (referensi historis, bukan tautan unduhan aktif dalam ekspor ini): `Template_PAMELA_TASK_CONTROL.xlsx`, `PAMELA_TASK_CONTROL_KPI_Cards.xlsx`, gambar 5 Why dan SMART. Percobaan pembuatan template khusus SDM sebelumnya mengalami kegagalan penyimpanan; tidak dianggap sebagai file yang berhasil dibuat. File dan gambar lama tidak dibundel. Rumus README diselaraskan dengan struktur kolom terakhir dan definisi KPI final, tetapi belum diuji terhadap spreadsheet aktual pengguna.
