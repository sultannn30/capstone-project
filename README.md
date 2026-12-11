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
| `/pesanan` | Daftar kartu PO, KPI ringkas, filter status, dan pencarian pelanggan |
| `/pesanan/baru` | Formulir input PO dengan validasi klien dan pratinjau sisa pelunasan |
| `/pelacakan` | Daftar pesanan untuk pembaruan status |
| `/pelacakan/[id]` | Detail pesanan, stepper status, ringkasan pembayaran, riwayat status |
| `/prediksi` | Proyeksi omzet dari API dengan loading state dan fallback UI |
| `/api/forecast` | Route handler data prediksi (tambahkan `?fail=1` untuk simulasi HTTP 503) |

## Perilaku penting

- **Proteksi rute:** layout grup `(app)` memeriksa cookie sesi dan mengarahkan ke `/login` bila belum terautentikasi. Logout tersedia di sidebar.
- **Filter & pencarian instan:** filter pill `Semua`, `DP`, `Produksi`, `Pelunasan`, `Siap Kirim` serta pencarian nama pelanggan/produk/kode PO dijalankan di memori.
- **Validasi form:** nama, kontak, produk, alamat, kuantitas > 0, harga satuan > 0, dan DP tidak boleh melebihi total harga. Sisa pelunasan dihitung otomatis.
- **Aturan status:** status hanya maju berurutan `DP → Produksi → Pelunasan → Siap Kirim`. Tombol ke `Siap Kirim` terkunci selama sisa pembayaran > Rp 0. Gunakan **Catat Pelunasan** untuk melunasi.
- **Riwayat status:** setiap perubahan menambahkan entri status + timestamp (WIB) pada detail pesanan.
- **Penyimpanan data:** pesanan disimpan di `localStorage` (`kriyatrack.orders.v1`), dimulai dari 14 pesanan dummy. Hapus item tersebut di DevTools untuk mengembalikan data awal.
- **Fallback prediksi:** API diminta dengan batas waktu 6 detik. Saat gagal/timeout, halaman menampilkan pesan ramah dan tombol coba lagi tanpa mengganggu menu lain. Toggle **Kontrol demo QA** dapat mensimulasikan layanan mati.

## Struktur singkat

```text
app/
  (app)/                # area internal terproteksi (shell + provider data)
    pesanan/            # daftar PO & form input
    pelacakan/          # daftar & detail status
    prediksi/           # halaman prediksi omzet
  api/forecast/         # API prediksi dummy
  login/                # halaman autentikasi (dipertahankan)
components/             # shell, kartu, form, stepper, provider data
lib/                    # tipe, seed data, format, sesi, aturan status
```

## Skrip

```bash
npm run dev      # server pengembangan
npm run build    # build produksi
npm run start    # menjalankan hasil build
npm run lint     # ESLint
```

## Deployment

Proyek siap dideploy ke Vercel. Tidak ada environment variable wajib; endpoint prediksi default memakai route internal `/api/forecast`.
