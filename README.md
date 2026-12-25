# KawalCair — Agen AI Forensik Pencairan, Kepatuhan PMK 37/2025 & Proteksi Margin

> Karya **Tim Universitas Siliwangi** untuk **Tech League 2026 — GDGoC IPB University** (Cabang *Software Development*)  
> Tema: **“Agentic Era: Human-AI Collaboration in the Digital Economy”**

**KawalCair** adalah platform web berbasis **Laravel for Rust (`laravel-rust 0.5`) + Inertia v3 + React 19 + TypeScript + Tailwind CSS v4** dengan tipografi **Plus Jakarta Sans** yang membantu UMKM *seller multi-channel* (Shopee, TikTok Shop, Tokopedia) mengaudit kebocoran dana pencairan, menjaga kepatuhan **PPh Pasal 22 (0,5%) PMK 37/2025** menuju **Coretax**, serta melindungi margin bersih SKU melalui arsitektur **Neuro-Symbolic Agent + 3 Gerbang Human-in-the-Loop (HITL)**.

> *“Setiap rupiah potongan diaudit agen, setiap keputusan uang dikunci manusia.”*

---

## Pemenuhan 4 Kriteria Wajib Agen AI

1. **Beyond Text Generation** — Tidak sekadar chatbot. Sistem mengimpor CSV ke MySQL, menghitung audit deterministik, memutasi harga/pembatasan COD, menerbitkan **PDF Berkas Banding**, **CSV Kertas Kerja Coretax**, **PDF Draf Surat Pernyataan PPh 22**, serta menembak webhook Telegram/Email.
2. **Tool Calling / Action Execution (6 Core Tools)** — `ingest_settlement_files`, `run_payout_forensics`, `audit_pmk37_tax`, `detect_bleeding_skus`, `dispatch_dispute_pack` (`#[ai::tool(approve)]`), dan `apply_margin_and_tax` (`#[ai::tool(approve)]`).
3. **Reasoning & Task Decomposition + Adaptive Re-Planning** — Instruksi tingkat tinggi dipecah menjadi sub-task berurutan di *Live Trace* (`/agent`). Jika Owner menolak usulan pada Gerbang HITL disertai catatan (mis. *"Naikkan harga maksimal 8% saja"*), agen otomatis menyusun ulang proposal (*Adaptive Re-Plan*).
4. **Human-in-the-Loop (3 Gerbang Kritis)** — Middleware backend mengunci eksekusi Tier-2 dengan `approval_token` bertanda tangan + `idempotency_key` + pembatasan **RBAC**:
   - **Gate A:** Banding selisih payout & retur COD (PDF + bukti foto SHA-256).
   - **Gate B:** Koreksi harga & pembatasan COD wilayah merah (Admin Keuangan diblokir otomatis bila kenaikan > 10%).
   - **Gate C:** Penguncian rekonsiliasi pajak PMK 37/2025 & CSV Coretax (khusus **Owner**).

---

## Cakupan Fitur Lengkap

### 8 Fitur Utama Inti (Core MVP)
- **F1:** Multi-Marketplace Settlement & e-Bupot CSV Ingestor (Shopee, TikTok Shop, Tokopedia, idempoten anti-duplikat)
- **F2:** Autonomous Forensic Payout & COD Return Auditor (4 kelas anomali + *countdown* SLA)
- **F3:** PMK 37/2025 Tax Guard & Coretax Reconciler (DPP voucher toko vs platform + radar Rp 500 Jt/thn lintas toko)
- **F4:** Unit Economics & *Bleeding SKU* Detector
- **F5:** Agentic Command Center & Live Trace SSE + *Adaptive Re-Planning*
- **F6:** HITL Approval Center (3 gerbang kritis dengan kontrol RBAC & *idempotency lock*)
- **F7:** Action Executor (PDF Banding, CSV Coretax, PDF Surat Pernyataan PPh 22, Webhook Telegram/Email)
- **F8:** Immutable Audit Trail (`SHA-256` *append-only*) & Recovery KPI Dashboard

### 6 Fitur Tambahan Pembeda
- **T1:** COD Blacklist & High-Return Region Heatmap
- **T2:** *What-If* Margin & Promo Campaign Simulator (termasuk PPh 22 0,5% & *break-even price*)
- **T3:** Packing Evidence Vault (unggah foto timbangan/resi ber-hash `SHA-256`)
- **T4:** Early-Warning Bot (peringatan SLA < 24 jam & kuota pajak ≥ 85% via Telegram/Webhook)
- **T5:** Interactive Judge Sandbox (1-klik muat 450 order + *Deterministic Fallback Mode* jika API LLM belum diisi)
- **T6:** Cross-Channel Fee & Tariff Drift Watcher (perbandingan tarif efektif Nov vs Des 2026)

---

## Cara Menjalankan Lokal

### Prasyarat
- Rust toolchain (Edition 2024 / Cargo) & `laravel-rust-cli`
- Node.js 22+/24+/26+
- MySQL 8.x (contoh: Laragon `mysql://root@127.0.0.1:3306/ai_tolong_buatkan`)

### Langkah Instalasi
```bash
# 1. Konfigurasi environment
cp .env.example .env

# 2. Jalankan migrasi & seeder dataset 450 order
laravel migrate:fresh --seed

# 3. Install dependensi frontend & build aset
npm install
npm run build

# 4. Jalankan server pengembangan (Rust server + queue + Vite)
npm run dev
```

### Aktivasi Google Gemini API & Webhook (Opsional — Mode Dual-Engine)
Secara default aplikasi berjalan penuh dalam **Deterministic Fallback Mode** sehingga semua fitur, audit, 3 gerbang HITL, PDF, dan CSV tetap jalan 100% walau API key belum diisi. Untuk mengaktifkan penalaran live **Google Gemini**:

```ini
AI_PROVIDER=gemini
GEMINI_API_KEY=isi_api_key_gemini_anda
GEMINI_MODEL=gemini-2.5-flash

# Opsional: kirim notifikasi live ke Telegram / Webhook
TELEGRAM_BOT_TOKEN=
TELEGRAM_CHAT_ID=
KAWALCAIR_WEBHOOK_URL=
```

### Akun Demo & Judge Sandbox
- **1-Klik Tanpa Akun:** Buka `/` (Landing Page) lalu klik **Mulai Judge Sandbox (450 Order)** dan pilih peran (**Owner / Admin Keuangan / Admin Gudang / Akuntan**) untuk menguji langsung RBAC 403 di backend.
- **Akun Demo Seed:** `keuangan@fesyen-nusantara.id` / `password123`

---

## Pengujian Otomatis
```bash
cargo test
cargo clippy --all-targets
npm run types:check
npm run check
npm run build
```

---

## Tim Pengembang (Universitas Siliwangi)
- **Muhammad Fikri Haikal** (`267006111030`) — Ketua Tim
- **Mohammad Keanu Raadhia Fasya** (`267006111177`) — Anggota 1
- **Wisnu** (`267006111029`) — Anggota 2
- **Uvi Nuraeni** (`267006111148`) — Anggota 3

> **Disclaimer:** KawalCair merupakan perangkat lunak bantu audit operasional dan penyusun kertas kerja rekonsiliasi berdasarkan data yang diunggah pengguna. Pelaporan resmi akhir SPT pada portal Coretax DJP tetap menjadi tanggung jawab wajib pajak / konsultan pajak berlisensi.
