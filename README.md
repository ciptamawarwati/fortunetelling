# Ramalan Saju

Situs ramalan Empat Pilar ala Korea (사주, *saju*) sederhana. Pengguna memasukkan tanggal dan jam lahir, lalu halaman menampilkan elemen diri, keseimbangan lima unsur, dan siklus keberuntungan dalam bahasa Indonesia. Semua perhitungan berjalan di browser; tidak ada server atau API key.

## Halaman

| File | Isi |
|---|---|
| `index.html` | Desain utama: Tenang & Elegan |
| `alt-1-ceria.html` | Alternatif: Cerah & Menggemaskan |
| `alt-2-malam.html` | Alternatif: Malam Mistis |
| `alt-3-alam.html` | Alternatif: Alam Damai |
| `index-before.html` | Desain pertama (untuk perbandingan) |
| `app.js` | Logika formulir dan tampilan hasil (dipakai semua desain) |
| `before.md` | Data uji dan hasil ramalan sebelum desain diubah |

## Menjalankan di komputer

```powershell
powershell -ExecutionPolicy Bypass -File serve.ps1
```

Lalu buka http://localhost:8080/

## Atribusi & lisensi pihak ketiga

- **ssaju** v0.2.0 — mesin perhitungan saju/manseryeok.
  https://github.com/golbin/ssaju — Copyright (c) 2026 Jin — Lisensi MIT.
  Salinan library ada di `vendor/ssaju.mjs`, teks lisensi lengkap di [`vendor/SSAJU-LICENSE.txt`](vendor/SSAJU-LICENSE.txt).
- **UI UX Pro Max** — acuan pemilihan warna dan pasangan huruf.
  https://github.com/nextlevelbuilder/ui-ux-pro-max-skill — Lisensi MIT. (Tidak ada kode dari proyek ini yang disalin.)
- Huruf dari Google Fonts (Cormorant, Montserrat, Fredoka, Nunito, Cinzel, Josefin Sans, Lora, Raleway) — SIL Open Font License, dimuat langsung dari Google Fonts.

Teks ramalan hanya untuk hiburan.
