# Panduan pengembangan

## Posisi saat ini

Liquid UI 0.5.0 adalah library ESM web-first dengan core starter, Studio development-only, dan engine `@local/liquid-glass` 0.4.5 yang dipertahankan secara opt-in. [MASTERPLAN.md](MASTERPLAN.md) tetap spesifikasi/roadmap besar yang otoritatif; [STATUS.md](STATUS.md) membedakan implementasi parsial dari rencana. Dokumen ini tidak menggantikan keduanya dan tidak menandai gate rilis selesai.

## Peta sumber aktual

| Lokasi | Tanggung jawab |
| --- | --- |
| `src/index.js`, `src/index.d.ts` | Entry publik, mount/registry, lifecycle, deklarasi API; attachment optics melalui import dinamis |
| `src/config.js` | Validasi, store, resolusi scope/theme dan riwayat konfigurasi |
| `src/runtime.js`, `src/motion.js` | Scheduler config dan resep motion starter; belum scheduler global seluruh draw loop optik |
| `src/liquid.css`, `src/utilities.css` | Komponen CSS, token dan utilitas |
| `src/table.js`, `src/icons.js` | Tabel lokal dan ikon; bukan virtual grid/backend bisnis |
| `studio/`, `demo/`, `studio-demo.html` | Inspector/editor pengembangan dan fixture demo, bukan runtime produksi |
| `legacy/kit/` | Baseline 0.4.5, formula/preset dan lab lama; entry opt-in `/optics` dan `/styles` |
| `bin/` | Build, CLI doctor/validate/init dan alat standalone |
| `tests/`, `legacy/kit/web/tests/` | Tes core/produksi, browser dan regresi legacy; cek prasyarat sebelum eksekusi |
| `agent/component-registry.json`, `docs/motion-registry.json` | Kontrak kemampuan; hanya motion berstatus `implemented-starter` yang dapat dianggap tersedia |
| `dist/` | Keluaran build yang dapat dibuat ulang; jangan diedit sebagai sumber |

Struktur multi-package dalam masterplan adalah target arsitektur, bukan deskripsi bahwa semua package tersebut sudah ada. Setup dan perintah verifikasi: [CONTRIBUTING.md](../CONTRIBUTING.md).

## Surface, sumber backdrop, dan fallback

**Surface** adalah elemen target yang menerima styling/renderer; elemen itu bukan otomatis sumber piksel latarnya. `app.attachOptical(id, { source: backdropCanvas, ... })` menghubungkan target terdaftar ke sumber nyata milik aplikasi yang mencakup wilayahnya. Browser tidak menyediakan pengambilan bebas seluruh piksel compositor atau konten lintas-origin.

Resep CSS `solid/frost/tint/volume` adalah presentasi CSS. Renderer optik terpisah dan opt-in; saat sumber/backend tidak tersedia, jalur CSS/translusen atau solid menjaga keterbacaan/interaksi, tetapi tidak membuktikan refraksi optik. Jangan menambahkan import optics ke komponen CSS-only atau menyamakan fallback dengan backend GPU/native.

Import core aman untuk konteks SSR adalah kontrak; `mount()`/attachment membutuhkan browser. Host memiliki backdrop, data, validasi dan integrasi aplikasi. Studio hanya mengubah konfigurasi visual dan ekspor JSON; penulisan kembali ke proyek memerlukan persetujuan eksplisit.

## Langkah berikutnya: Surface hardening — PENDING

Usulan slice pertama yang terbatas: mengeraskan lifecycle **attachment Surface yang sudah ada**, tanpa fitur baru, redesign, perubahan formula legacy, atau implementasi seluruh roadmap. Ini pekerjaan berikutnya yang **belum dikerjakan/diuji** dalam penyiapan repo.

- Buat fixture/regresi untuk attach, update, unregister, dispose berulang, serta attachment async yang selesai setelah target hilang/dispose.
- Periksa error/diagnostik untuk target duplikat, sumber tidak valid/tidak tersedia, resize dan cleanup handle/listener; pertahankan config host serta kontrol yang tetap dapat dipakai melalui fallback.
- Gate slice: test Node dan build lulus, smoke browser lifecycle/fallback dengan sumber milik aplikasi, tanpa kebocoran setelah teardown, serta tidak ada perubahan baseline formula/preset legacy. Bukti GPU/native hanya bila benar-benar dieksekusi.

Slice ini bukan klaim C06 selesai dan tidak menggantikan urutan/dependensi masterplan: scheduler optik global, theme/motion policy, token bridge, adapter Blade, dan component packs tetap backlog sesuai kontrak proyek. Konfirmasi scope sebelum implementasi.

## Bukti historis vs eksekusi saat ini

`TEST-REPORT.md`, `docs/evidence/`, checksum, dan laporan dalam `legacy/` berasal dari paket sumber. Perlakukan sebagai **arsip provenance/baseline**, bukan hasil pengujian ulang pada mesin ini. Laporan verifikasi baru harus menyebut lingkungan, perintah, hasil aktual dan bagian yang tidak dijalankan. Node/build tidak memverifikasi browser, GPU, SDK native, atau aksesibilitas manual; `doctor` juga bukan pengganti tes tersebut. Jangan menyalin klaim lulus arsip menjadi status lokal baru.
