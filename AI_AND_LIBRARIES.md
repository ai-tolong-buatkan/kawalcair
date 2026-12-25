# Deklarasi Penggunaan AI & Pustaka Pihak Ketiga — Nusawache

Dokumen ini disusun untuk kepatuhan transparansi karya **Tech League 2026 — GDGoC IPB University** (Cabang *Software Development*).

## 1. Model & Alat AI
| Nama Alat / Model | Peran dalam Karya |
| --- | --- |
| **Google Gemini API (`gemini-2.5-flash`)** | Mesin penalaran *tool calling* & narasi eksekutif di dalam produk Nusawache melalui `laravel::ai` (dengan *Deterministic Fallback Mode* untuk keandalan kalkulasi). |
| **Google Antigravity (Gemini)** | Alat bantu pengembangan untuk riset masalah, perancangan arsitektur, penyusunan dokumentasi, dan asistensi penulisan kode. Seluruh logika bisnis, validasi, pengujian, dan keputusan akhir tetap menjadi tanggung jawab tim. |

## 2. Pustaka Utama Backend (Rust)
- `laravel-rust` `0.5` (`database-mysql`, `redis`, `sqs`, `ai`, `inertia`) — Framework web, ORM, migrasi, autentikasi sesi, validasi input, AI SDK.
- `serde` & `serde_json` — Serialisasi/deserialisasi data & skema tool JSON.
- `sha2` `0.10` & `hex` `0.4` — Hash kriptografis SHA-256 untuk *Evidence Vault*, *Audit Trail append-only*, dan verifikasi *signed approval token* HITL.
- `thiserror` `2` — Definisi error terstruktur.
- `tokio` — Async runtime & operasi berkas PDF/CSV/bukti packing.
- `mimalloc` & `tracing` — Allocator & structured logging.

## 3. Pustaka Utama Frontend (TypeScript / React)
- `react` & `react-dom` `19` + `@inertiajs/react` `3` — Antarmuka SPA terintegrasi server.
- `tailwindcss` `4` + `@tailwindcss/vite` — Sistem desain responsif mode terang (Forest Green, Sand Beige, Olive Moss `#ACBD5E`).
- `typescript` `5.9` + `vite-plus` — Pemeriksaan tipe & bundling produksi.
- Google Fonts: **Plus Jakarta Sans** (tipografi utama), **Manrope** (angka tabular & hash), dan **Material Symbols Outlined** (ikon).

## 4. Data Uji
- Seluruh data dalam *Judge Sandbox* (3 toko, 6 SKU, 450 order, 38 anomali pajak PPh 22, dan 3 ilustrasi SVG bukti packing) bersifat **sintetis/fiktif** dan tidak memuat data pribadi (PII) individu nyata.
