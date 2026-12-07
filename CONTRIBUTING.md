# Kontribusi Liquid UI

Repo ini mengembangkan `@local/liquid-ui` 0.5.0 **Core Preview**, bukan rilis stabil. Baca [AGENTS.md](AGENTS.md), [README.md](README.md), [status](docs/STATUS.md), [masterplan](docs/MASTERPLAN.md), serta registry komponen/motion sebelum mengubah perilaku. Peta kode dan langkah berikutnya ada di [DEVELOPMENT.md](docs/DEVELOPMENT.md).

## Persiapan lokal

- Gunakan Node.js **>=20** dan npm. Jalankan perintah dari akar repo.
- Core tidak membutuhkan dependensi npm runtime eksternal. `npm ci` boleh dipakai untuk mengikuti lockfile; jangan menambahkan paket hanya untuk menjalankan core yang ada.
- Python hanya diperlukan untuk server demo dan alat Python, bukan runtime library.

```sh
npm test
npm run build
npm run doctor
```

`npm test` mencakup tes core/kontrak dan suite unit legacy. Build menghasilkan `dist/` untuk produksi, bukan direktori sumber yang diedit; Studio/demo tidak termasuk entry produksi. `doctor` melaporkan inventaris dan diagnostik, **bukan** bukti GPU/native bekerja. Hasil eksekusi lokal harus dicatat di laporan verifikasi terpisah; panduan ini tidak menyatakan perintah telah lulus.

### Demo opsional

```sh
npm run dev
# setara: python -m http.server 5173
```

Buka `http://localhost:5173/demo/`. Jalur server Python ini belum diverifikasi dalam penyiapan repo ini; pastikan perintah `python` tersedia. Jangan menganggap screenshot/hasil browser bawaan arsip sebagai smoke test mesin saat ini.

## Batas perubahan

- Import ESM core harus aman untuk SSR; panggil `mount()` hanya ketika DOM browser tersedia. Studio adalah alat pengembangan dan tidak boleh diimpor dari entry produksi.
- Pertahankan kontrol HTML semantik, aksesibilitas, ID `data-lu-id` yang stabil, serta token/config milik host. Jangan menyimpan nilai form atau data bisnis dalam konfigurasi visual.
- Optics bersifat opt-in dengan sumber backdrop nyata milik aplikasi. CSS-only tidak boleh menarik renderer optics; fallback CSS/solid tidak setara rendering optik.
- Pertahankan formula optik, preset, dan ekspor legacy 0.4.5. Perubahan terhadap baseline beku memerlukan tinjauan regresi dan mandat terpisah, bukan refactor sambil lalu.

## Sebelum menyerahkan perubahan

1. Batasi satu perubahan perilaku yang jelas; tambahkan tes regresi yang gagal pada bug lama, lalu pastikan suite lama tetap terjaga.
2. Jalankan test/build/doctor di atas dan laporkan perintah, hasil, serta keterbatasannya. Untuk perubahan DOM/visual, lakukan smoke browser dan cek keyboard/focus/reduced-motion yang relevan; tes Node tidak menggantikannya.
3. Nyatakan GPU, native SDK, browser lain, dan aksesibilitas manual sebagai **belum diuji** bila tidak dijalankan. Skrip browser/native warisan dapat memakai path atau prasyarat lingkungan asal; tinjau sebelum menjalankannya.
4. Pisahkan bukti arsip (`TEST-REPORT.md`, `docs/evidence/`, laporan legacy) dari hasil eksekusi baru. Jangan mengubah status milestone menjadi selesai hanya karena dokumen atau build tersedia.

Source repo ini open-source dengan [lisensi MIT](LICENSE), sesuai persetujuan pemilik proyek. Kontribusi harus boleh didistribusikan dengan MIT; pertahankan atribusi pihak ketiga bila ada. `private: true` tetap mencegah publikasi npm tidak sengaja. Commit/push/publish/deploy otomatis tetap membutuhkan mandat pengembang; publikasi GitHub awal telah disetujui.
