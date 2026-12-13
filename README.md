# KriyaTrack

Sistem manajemen data pesanan dan pelacakan Pre-Order (PO) berbasis web untuk UMKM **chiessewby** (fashion & aksesoris hand-made). Aplikasi internal ini menggantikan pencatatan manual sesi Open PO: mulai dari input pesanan custom, filter status, pelacakan pelunasan, hingga prediksi omzet.

Dibangun dengan **Next.js 16 (App Router)**, **React 19**, **TypeScript**, dan **Tailwind CSS 4**. Seluruh tampilan menggunakan data dummy/sintetis.

## Menjalankan proyek

```bash
npm install
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000). Rute `/` akan mengarah ke `/pesanan`; bila belum ada sesi, pengguna dialihkan ke `/login`.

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
| `/pesanan` | Tabel pesanan aktif, KPI ringkas, dropdown status, filter tanggal & waktu, pencarian, dan paginasi |
| `/pesanan/baru` | Formulir input PO bertipe TypeScript ketat dengan validasi klien dan pratinjau sisa pelunasan |
| `/pelacakan` | Daftar pesanan aktif untuk pembaruan status |
| `/pelacakan/[id]` | Detail pesanan, stepper status, ringkasan pembayaran, riwayat status |
| `/riwayat` | Halaman terpisah untuk pesanan selesai (arsip, omzet selesai, filter tanggal) |
| `/alert` | Pusat peringatan otomatis (kritis, peringatan, info) |
| `/prediksi` | Proyeksi omzet dari API dengan loading state dan fallback UI |
| `/api/forecast` | Route handler data prediksi (tambahkan `?fail=1` untuk simulasi HTTP 503) |

## Perilaku penting

- **Proteksi rute:** layout grup `(app)` dan `proxy.ts` memeriksa cookie sesi lalu mengarahkan ke `/login` bila belum terautentikasi. Logout tersedia di sidebar.
- **Tabel pesanan aktif:** semua pesanan berjalan tampil dalam tabel terstruktur dengan kolom kode, pelanggan, produk, tanggal, total, sisa, status, dan aksi. Paginasi 8 baris menjaga halaman tetap ringkas tanpa scroll panjang.
- **Filter dropdown + tanggal/waktu:** status dipilih lewat dropdown, dilengkapi rentang `datetime-local` (dari/sampai), pengurutan, dan reset. Pencarian mencakup nama, produk, kode PO, dan kontak.
- **Sidebar collapsible:** sidebar desktop dapat diciutkan menjadi ikon saja (76 px) atau dibuka penuh (264 px) dengan transisi halus. Preferensi disimpan di `localStorage` (`kriyatrack.sidebar.v1`). Di layar HP, navigasi memakai drawer overlay.
- **Identitas visual:** hanya logo KriyaTrack yang dipakai sebagai brand utama. Ikon akun Gmail pemilik usaha (`cutie@chiessewby.com`) ditempatkan terpisah di bagian bawah sidebar dengan label **Akun Pemilik (Gmail)**.
- **Validasi form:** nama, kontak, produk, alamat, kuantitas > 0, harga satuan > 0, dan DP tidak boleh melebihi total harga. Sisa pelunasan dihitung otomatis. Setelah disimpan, pesanan langsung muncul di tabel `/pesanan`.
- **Aturan status:** status maju berurutan `DP → Produksi → Pelunasan → Siap Kirim → Selesai`. Tombol ke `Siap Kirim` terkunci selama sisa pembayaran > Rp 0. Gunakan **Catat Pelunasan** untuk melunasi. Status `Selesai` memindahkan pesanan dari daftar aktif ke `/riwayat`.
- **Alert otomatis:** kritis bila `Siap Kirim` masih bersisa tagihan; peringatan bila belum lunas > 3 hari, DP diam > 2 hari, produksi > 7 hari, atau menunggu pelunasan > 3 hari; info bila siap dikirim. Alert hilang sendiri setelah data diperbarui.
- **Riwayat status:** setiap perubahan menambahkan entri status + timestamp (WIB) pada detail pesanan.
- **Timestamp backup:** setiap pesanan memiliki `updatedAt` yang dipetakan ke kolom database `updated_at`; data lama tanpa field ini dimigrasikan otomatis saat dibaca.
- **Penyimpanan data:** pesanan disimpan di `localStorage` (`kriyatrack.orders.v1`), dimulai dari 14 pesanan dummy (11 aktif + 3 selesai). Hapus item tersebut di DevTools untuk mengembalikan data awal.
- **Fallback prediksi:** API diminta dengan batas waktu 6 detik. Saat gagal/timeout, halaman menampilkan pesan ramah dan tombol coba lagi tanpa mengganggu menu lain. Toggle **Kontrol demo QA** dapat mensimulasikan layanan mati.

## Struktur singkat

```text
app/
  (app)/                # area internal terproteksi (shell + provider data)
    pesanan/            # tabel PO & form input
    pelacakan/          # daftar & detail status
    riwayat/            # arsip pesanan selesai
    alert/              # pusat peringatan
    prediksi/           # halaman prediksi omzet
  api/forecast/         # API prediksi dummy
  login/                # halaman autentikasi (dipertahankan)
components/             # shell, tabel, filter, form, paginasi, provider data
lib/                    # tipe, seed, filter, alert, format, sesi, aturan status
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

Proyek siap dideploy ke Vercel. Tidak ada environment variable wajib; endpoint prediksi default memakai route internal `/api/forecast`.
