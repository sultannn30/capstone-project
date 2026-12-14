# KriyaTrack

Sistem manajemen data pesanan dan pelacakan Pre-Order (PO) berbasis web untuk UMKM **chiessewby** (fashion & aksesoris hand-made). Aplikasi internal ini menggantikan pencatatan manual sesi Open PO: mulai dari input pesanan custom, filter status, pelacakan pelunasan, hingga asisten AI analitik.

Dibangun dengan **Next.js 16 (App Router)**, **React 19**, **TypeScript**, dan **Tailwind CSS 4**. Seluruh tampilan menggunakan data dummy/sintetis.

## Menjalankan proyek

```bash
npm install
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000). Rute `/` akan mengarah ke `/dashboard`; bila belum ada sesi, pengguna dialihkan ke `/login`.

### Akun demo

| Field | Nilai |
| --- | --- |
| Email | `cutie@chiessewby.com` |
| Username | `chiessewby` |
| Password | `chiessewby2026` |

Gunakan tombol **Isi akun demo** pada halaman login. Opsi **Ingat saya** menyimpan sesi hingga 30 hari; tanpa opsi tersebut sesi berlaku sampai tab ditutup.

## Rute utama

| Rute | Isi |
| --- | --- |
| `/login` | Autentikasi split-screen dengan pratinjau dashboard |
| `/dashboard` | Halaman awal: KPI dengan filter rentang, Ringkasan Analitik AI, Analitik & Proyeksi (tren nominal/unit, kategori, reguler vs custom, proyeksi omzet), sebaran status, pesanan terbaru, tagihan jatuh tempo, kesiapan produksi, metode pembayaran |
| `/pesanan` | Pusat Pesanan PO — tab **Semua pesanan**: tabel aktif, KPI ringkas, filter status/tanggal, pencarian, paginasi |
| `/pesanan/baru` | Tab **Input baru** pada pusat Pesanan PO: kartu item berulang 4 field dengan validasi klien |
| `/pelacakan` | Tab **Progres & pelunasan**: pembaruan status dan pelunasan pesanan aktif |
| `/pelacakan/[id]` | Detail pesanan, stepper status, ringkasan pembayaran, riwayat status |
| `/riwayat` | Tab **Riwayat selesai**: arsip pesanan selesai, omzet, dan filter tanggal |
| `/alert` | Pusat notifikasi/peringatan otomatis (kritis, peringatan, info), dibuka dari lonceng di header |
| `/pengaturan` | Profil pemilik, manajemen akun, dan konfigurasi sistem |
| `/batch` | Form builder: buat batch Open PO dengan produk, harga, pertanyaan custom, dan tenggat sendiri |
| `/form` | Form pemesanan umum (tanpa login) + daftar form batch yang sedang dibuka |
| `/form?batch=<slug>` | Form pemesanan custom untuk satu batch (tanpa login), ditangani oleh satu halaman `/form` |
| `/api/batches` | `GET` daftar batch (publik hanya batch terbuka); `POST` membuat batch (perlu sesi) |
| `/api/batches/[id]` | `GET` detail batch, `PATCH` ubah pengaturan, `DELETE` hapus batch (perlu sesi) |
| `/api/submissions` | `POST` menerima pengajuan form umum/batch; `GET` (perlu sesi) mengambil pengajuan yang belum diimpor |
| `/api/submissions/ack` | `POST` menandai pengajuan sudah diimpor ke dashboard |

## Perilaku penting

- **Proteksi rute:** layout grup `(app)` dan `proxy.ts` memeriksa cookie sesi lalu mengarahkan ke `/login` bila belum terautentikasi. Logout tersedia di sidebar.
- **Tabel pesanan aktif:** semua pesanan berjalan tampil dalam tabel terstruktur dengan kolom kode, pelanggan, produk, tanggal, total, sisa, status, dan aksi. Paginasi 8 baris menjaga halaman tetap ringkas tanpa scroll panjang.
- **Filter dropdown + tanggal/waktu:** status dipilih lewat dropdown, dilengkapi rentang `datetime-local` (dari/sampai), pengurutan, dan reset. Pencarian mencakup nama, produk, kode PO, dan kontak.
- **Sidebar collapsible:** sidebar desktop dapat diciutkan menjadi ikon saja (76 px) atau dibuka penuh (264 px) dengan transisi halus. Preferensi disimpan di `localStorage` (`kriyatrack.sidebar.v1`). Di layar HP, navigasi memakai drawer overlay.
- **Identitas visual:** hanya logo KriyaTrack yang dipakai sebagai brand utama. Ikon akun Gmail pemilik usaha (`cutie@chiessewby.com`) ditempatkan terpisah di bagian bawah sidebar dengan label **Akun Pemilik (Gmail)**.
- **Validasi form:** identitas pelanggan diisi sekali; setiap kartu item wajib berisi **Nama Produk**, **Size**, **Varian Warna**, dan **Jumlah** (1–50). Catatan maksimal 500 karakter. Setiap kartu menjadi satu PO terpisah dengan identitas yang sama. Setelah disimpan, pesanan langsung muncul di tabel `/pesanan`.
- **Form custom per batch:** menu **Form & Batch** menyimpan definisi tiap batch di `.data/batches.json` (khusus dev). Pemilik menentukan judul, slug tautan, tenggat, status, daftar produk + harga + opsi size/warna, serta pertanyaan custom (teks, teks panjang, angka, tanggal, atau dropdown). Opsi lama **Ukuran** dan **Warna pilihan** dimigrasikan ke opsi per produk. Tautan tiap batch berbentuk `/form?batch=<slug>`. Batch contoh **Open PO Desember 2026** dibuat otomatis saat penyimpanan masih kosong.
- **Form publik umum:** `/form` bisa dibuka pelanggan tanpa login dan menampilkan daftar form batch yang sedang dibuka. Form umum memakai kartu item berulang; opsi produk/size/warna diambil dari batch `open` bila ada, jika tidak dari katalog dummy (`lib/catalog.ts`). Alamat pengiriman disatukan ke kolom catatan. Pembayaran tidak diisi di form; pelanggan boleh melampirkan gambar bukti pembayaran (opsional, dikompres di browser, dipakai untuk semua item). Satu item = satu `POST /api/submissions`, disimpan di `.data/submissions.json` (khusus dev lokal).
- **Harga tidak dipercaya dari klien:** form umum memakai harga katalog; form batch memakai harga dari definisi batch di server. Payload harga dari browser diabaikan; produk, size, warna, jumlah, dan jawaban batch divalidasi ulang di server.
- **Verifikasi DP:** pesanan dari form publik/batch masuk dengan DP Rp 0 dan diberi badge **Verifikasi DP** (tabel) / **Perlu verifikasi DP** (detail) selama bukti transfer belum dicocokkan. Pemilik mengisi nominal DP pada kartu **Ringkasan pembayaran** di `/pelacakan/[id]`; nominal dan waktunya tercatat di riwayat. Bukti pembayaran dibuka lewat lightbox di halaman yang sama (bukan tab `data:` baru).
- **Sinkronisasi otomatis:** dashboard menarik pengajuan setiap 20 detik dan saat tab kembali fokus, lalu mengimpornya ke tabel dengan ID pengajuan sebagai ID pesanan agar tidak duplikat. Banner hijau menandai jumlah pesanan baru. Jawaban pertanyaan batch ikut tersimpan pada detail pesanan. Tombol **Tambah manual** di `/pesanan` tetap membuka form internal `/pesanan/baru`.
- **Satu sumber opsi:** form manual `/pesanan/baru`, form umum `/form`, dan form batch memakai helper opsi yang sama. Saat ada batch `open`, ketiganya memakai produk, size, dan warna dari batch tersebut; jika tidak, memakai katalog. Pergantian sesi PO cukup dilakukan dari pengaturan batch.
- **Share link:** tombol **Form publik** di header tabel dan kartu **Salin link** di `/pesanan/baru` memudahkan membagikan `origin/form`.
- **Aturan status:** status maju berurutan `DP → Produksi → Pelunasan → Siap Kirim → Selesai`. Tombol ke `Siap Kirim` terkunci selama sisa pembayaran > Rp 0. Gunakan **Catat Pelunasan** untuk melunasi. Status `Selesai` memindahkan pesanan dari daftar aktif ke `/riwayat`.
- **Alert otomatis:** kritis bila `Siap Kirim` masih bersisa tagihan; peringatan bila belum lunas > 3 hari, DP diam > 2 hari, produksi > 7 hari, atau menunggu pelunasan > 3 hari; info bila siap dikirim. Alert hilang sendiri setelah data diperbarui.
- **Riwayat status:** setiap perubahan menambahkan entri status + timestamp (WIB) pada detail pesanan.
- **Timestamp backup:** setiap pesanan memiliki `updatedAt` yang dipetakan ke kolom database `updated_at`; data lama tanpa field ini dimigrasikan otomatis saat dibaca.
- **Penyimpanan data:** pesanan disimpan di `localStorage` (`kriyatrack.orders.v1`), dimulai dari 14 pesanan dummy (11 aktif + 3 selesai). Hapus item tersebut di DevTools untuk mengembalikan data awal. Bila kuota browser penuh (mis. banyak foto bukti), dashboard menampilkan peringatan agar data tidak hilang diam-diam.
- **Struktur navigasi final:** sidebar hanya memuat 4 menu — **Dashboard**, **Pesanan PO**, **Form & Batch**, **Pengaturan**. Notifikasi pembayaran/pesanan baru ada di ikon lonceng header. Tidak ada menu Asisten AI terpisah; AI hanya hadir sebagai tombol gelembung melayang.
- **Pesanan PO sebagai pusat:** tab **Semua pesanan / Input baru / Progres & pelunasan / Riwayat selesai** menggabungkan input, tracking, pelunasan, dan arsip dalam satu menu. Halaman detail tetap berada di `/pelacakan/[id]`.
- **Analitik & Proyeksi:** proyeksi omzet dihitung lokal dari rata-rata omzet harian rentang terpilih (tanpa API eksternal) dan ditampilkan di dalam Dashboard, bukan menu tersendiri.
- **Asisten AI (floating):** tombol gelembung **Asisten Analitik AI** menempel di layout bersama sehingga tersedia di semua halaman fitur; tidak ada tombol AI di area atas dan tidak ada menu/halaman Asisten terpisah. Pop-up ringkas ≈400 × 540 px di kanan bawah tanpa backdrop gelap. Tombol `⤢` di header (tersembunyi di layar < 768 px) mengembangkan jendela menjadi ≈740 px × 82vh dengan transisi halus, melebar ke kiri, gelembung responsif, dan prompt cepat yang wrap tanpa scroll horizontal; tombol berubah menjadi `⤡` untuk kembali. Riwayat chat tersimpan di `localStorage` (`kriyatrack.ai.chat.v1`) dan tetap ada saat berpindah halaman. Pertanyaan cepat menyesuaikan halaman aktif — tagihan tertunggak di Pesanan PO, kuota & periode di Form & Batch. Ringkasan dashboard di-cache lokal agar tidak dihitung ulang saat berpindah menu. Balasan AI saat ini berbasis aturan lokal; pemilih model OpenRouter masih berupa UI.

## Struktur singkat

```text
app/
  (app)/                # area internal terproteksi (shell + provider data)
    dashboard/          # halaman ringkasan awal
    batch/              # form builder batch custom
    pesanan/            # tabel PO & form input
    pelacakan/          # daftar & detail status
    riwayat/            # arsip pesanan selesai
    alert/              # pusat notifikasi/peringatan
    pengaturan/         # profil, akun, dan konfigurasi sistem
  api/batches/          # API definisi batch custom
  api/submissions/      # API form publik + ack impor
  form/                 # satu halaman form umum + batch via ?batch=<slug> (tanpa login)
  login/                # halaman autentikasi (dipertahankan)
components/             # shell, tabel, filter, form, batch builder, provider data
lib/                    # tipe, katalog, batch, seed, filter, alert, format, sesi
lib/server/             # penyimpanan batch & pengajuan form publik (dev)
```

## Skrip

```bash
npm run dev        # server pengembangan
npm run build      # build produksi
npm run start      # menjalankan hasil build
npm run lint       # ESLint
npm run typecheck  # pemeriksaan TypeScript tanpa emit
```

## Deployment

Proyek siap dideploy ke Vercel. Tidak ada environment variable wajib.

> **Catatan form publik:** penyimpanan pengajuan dan definisi batch memakai filesystem lokal (`.data/submissions.json` dan `.data/batches.json`) untuk tahap dev. Di Vercel filesystem bersifat read-only, jadi untuk produksi ganti `lib/server/submissions.ts` dan `lib/server/batches.ts` dengan database sungguhan (Supabase, Postgres, atau sejenisnya).
