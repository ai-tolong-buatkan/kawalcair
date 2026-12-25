import { Link, router } from '@inertiajs/react';
import { useEffect, useState, type ReactNode } from 'react';

import { CredixCtaBanner } from '../components/CredixCtaBanner';
import { CredixFooter } from '../components/CredixFooter';
import { CredixNavbar } from '../components/CredixNavbar';
import { useInViewReveal } from '../hooks/useScrollMotion';

interface BlogProps {
    signedIn: boolean;
}

interface ArticleItem {
    slug: string;
    date: string;
    category: string;
    readTime: string;
    title: string;
    excerpt: string;
    image: string;
    imageAlt: string;
    paragraphs: string[];
    takeaways: string[];
}

interface RevealProps {
    delayMs?: number;
    className?: string;
    children: ReactNode;
}

function Reveal({ delayMs = 0, className = '', children }: RevealProps) {
    const { ref, visible } = useInViewReveal<HTMLDivElement>();
    return (
        <div
            ref={ref}
            data-visible={visible ? 'true' : 'false'}
            style={delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
            className={`kc-reveal kc-reveal-up ${className}`}
        >
            {children}
        </div>
    );
}

const FEATURED_ARTICLE: ArticleItem = {
    slug: 'panduan-pmk-37-2025-umkm-multi-toko',
    date: '18 Desember 2026',
    category: 'Regulasi Pajak',
    readTime: '6 menit baca',
    title: 'Memahami PMK 37/2025: Cara UMKM Multi-Toko Mengawal Ambang Omzet Rp 500 Juta',
    excerpt:
        'Aturan pemungutan PPh Pasal 22 oleh marketplace menuntut penjual memahami batas omzet gabungan, pemisahan voucher toko vs platform, serta arsip bukti potong untuk Coretax DJP.',
    image: '/images/credix/umkm-ledger.jpg',
    imageAlt: 'Buku besar dan meja rekonsiliasi keuangan UMKM untuk pemantauan kuota PMK 37/2025',
    paragraphs: [
        'Banyak pelaku UMKM mengira batas peredaran bruto tidak kena pajak Rp 500 juta per tahun berlaku terpisah untuk tiap akun toko di Shopee, TikTok Shop, dan Tokopedia. Padahal perhitungan ambang berlaku secara kumulatif pada satu Nomor Pokok Wajib Pajak (NPWP 16 digit) dalam satu tahun pajak.',
        'Kesalahan kedua yang paling sering terjadi adalah memasukkan potongan voucher subsidi platform ke dalam pengurang Dasar Pengenaan Pajak (DPP), padahal secara fiskal hanya diskon yang ditanggung penjual sendiri yang mengurangi nilai peredaran bruto. Tanpa pemisahan otomatis di tingkat baris mutasi, angka omzet di pembukuan internal sering meleset dari catatan marketplace.',
        'Melalui modul F3 Tax Guard di KawalCair, mesin Rust menggabungkan omzet bruto lintas kanal secara deterministik, memisahkan voucher toko dan platform, lalu memberi peringatan dini saat kuota melewati 80% serta menyiapkan CSV Coretax melalui Gerbang Persetujuan Gate C.',
    ],
    takeaways: [
        'Batas Rp 500 juta per tahun dihitung gabungan lintas seluruh toko dalam satu NPWP 16 digit.',
        'Voucher toko mengurangi DPP, sedangkan subsidi marketplace tidak otomatis mengurangi dasar omzet.',
        'Simpan berkas e-Bupot dan CSV rekonsiliasi tiap masa pajak agar pelaporan Coretax tetap rapi.',
    ],
};

const ARTICLES: ArticleItem[] = [
    {
        slug: 'anatomi-selisih-pencairan-shopee-tiktok',
        date: '14 Desember 2026',
        category: 'Forensik Payout',
        readTime: '5 menit baca',
        title: 'Anatomi Selisih Pencairan Marketplace: 5 Jenis Potongan yang Sering Lolos Audit',
        excerpt:
            'Dari biaya layanan kampanye yang bertumpuk hingga ongkir retur ganda, kenali pola anomali settlement yang paling sering menggerus kas harian toko.',
        image: '/images/credix/umkm-packing.jpg',
        imageAlt: 'Aktivitas pengemasan paket dan pengecekan resi toko daring',
        paragraphs: [
            'Ketika puluhan hingga ratusan pesanan cair sekaligus, laporan ringkas di beranda seller center jarang memperlihatkan detail mengapa nilai bersih yang masuk rekening lebih kecil 2% hingga 5% dari perkiraan awal.',
            'Audit baris demi baris biasanya menemukan lima pola utama: tarif kategori komisi berubah mendadak, biaya partisipasi kampanye ekstra ganda, selisih berat volumetrik ekspedisi, ongkir retur yang dibebankan dua kali, serta pesanan COD berstatus hilang di hub transit yang melewati batas SLA klaim.',
            'KawalCair menandai setiap invoice yang menyimpang di atas ambang toleransi dan menampilkan hitungan mundur SLA banding sehingga pemilik toko cukup meninjau paket yang benar-benar mendesak.',
        ],
        takeaways: [
            'Cocokkan nilai cair per nomor pesanan, bukan hanya total pencairan mingguan.',
            'Prioritaskan sengketa berdasarkan sisa jam SLA agar hak klaim tidak hangus.',
            'Lampirkan bukti foto timbang dan nomor resi dalam satu berkas PDF sebelum mengajukan banding.',
        ],
    },
    {
        slug: 'membongkar-bleeding-sku-perang-voucher',
        date: '10 Desember 2026',
        category: 'Profitabilitas',
        readTime: '5 menit baca',
        title: 'Kenapa Produk Terlaris Bisa Rugi? Membongkar Bleeding SKU di Tengah Perang Voucher',
        excerpt:
            'Volume pesanan tinggi tidak selalu berarti laba sehat. Pelajari cara menghitung margin riil setelah HPP, komisi afiliasi, biaya iklan, dan rasio retur COD.',
        image: '/images/credix/hero-canopy.jpg',
        imageAlt: 'Visual latar lanskap gelap sebagai ilustrasi analitik margin usaha',
        paragraphs: [
            'Dalam penjualan daring modern, potongan biaya tidak berhenti pada komisi dasar marketplace. Ada biaya layanan gratis ongkir ekstra, potongan flash sale, komisi kreator afiliasi, biaya iklan per klik, serta biaya pengemasan ulang untuk paket COD yang kembali.',
            'Ketika sebuah SKU dijual dengan margin kotor tipis lalu digabungkan dengan voucher toko dan komisi afiliasi 8%, setiap transaksi tambahan justru memperbesar kerugian tunai. Fenomena inilah yang disebut Bleeding SKU.',
            'Detektor F4 dan Simulator What-If T2 pada KawalCair menghitung margin bersih per SKU langsung dari mutasi historis dan memungkinkan pemilik menguji kenaikan harga atau penyesuaian voucher sebelum menerbitkan keputusan di Gate B.',
        ],
        takeaways: [
            'Hitung margin bersih dengan memasukkan biaya iklan, afiliasi, dan cadangan retur COD.',
            'Uji skenario perubahan harga secara kuantitatif sebelum mengubah katalog live.',
            'Gunakan batas persetujuan Gate B agar admin tidak menaikkan diskon melebihi ambang laba.',
        ],
    },
    {
        slug: 'strategi-zona-merah-cod',
        date: '6 Desember 2026',
        category: 'Operasional COD',
        readTime: '4 menit baca',
        title: 'Mengelola Zona Merah COD Tanpa Mematikan Konversi Pembeli Baru',
        excerpt:
            'Rasio gagal kirim COD berbeda jauh antar wilayah. Pemetaan retur per provinsi membantu UMKM menerapkan verifikasi selektif alih-alih mematikan COD sepenuhnya.',
        image: '/images/credix/umkm-packing.jpg',
        imageAlt: 'Meja gudang UMKM menyiapkan pengiriman paket lintas wilayah',
        paragraphs: [
            'Mematikan metode Bayar di Tempat (COD) di seluruh Indonesia sering kali menurunkan volume pesanan hingga 30% di kategori fashion dan perlengkapan rumah tangga. Namun membiarkannya terbuka tanpa kendali di wilayah dengan tingkat gagal kirim tinggi membuat biaya pengemasan dan ongkir retur membengkak.',
            'Pendekatan berbasis data jauh lebih efektif: kelompokkan tingkat retur gagal kirim per provinsi dan kabupaten, lalu terapkan kebijakan konfirmasi alamat otomatis atau batas maksimal nilai belanja COD khusus pada zona merah.',
            'Heatmap COD Zona Merah (T1) di KawalCair memvisualisasikan provinsi berisiko tinggi lengkap dengan estimasi kerugian ongkir retur sehingga keputusan operasional tetap terukur.',
        ],
        takeaways: [
            'Pisahkan wilayah aman dan zona merah berdasarkan rasio retur historis.',
            'Terapkan batas nominal COD khusus pada wilayah berisiko tinggi.',
            'Simpan dokumentasi foto paket sebelum pickup untuk klaim kerusakan saat retur.',
        ],
    },
    {
        slug: 'arsitektur-tiga-gerbang-hitl',
        date: '2 Desember 2026',
        category: 'Arsitektur AI',
        readTime: '6 menit baca',
        title: 'Arsitektur 3 Gerbang Human-in-the-Loop: Mengapa Agen AI Tidak Boleh Mutasi Sendiri',
        excerpt:
            'Otonomi agen AI seharusnya mempercepat analisis dan penyusunan bukti, bukan memotong otorisasi pemilik usaha pada keputusan finansial yang berisiko.',
        image: '/images/credix/umkm-ledger.jpg',
        imageAlt: 'Ilustrasi tata kelola persetujuan finansial manusia dan agen AI',
        paragraphs: [
            'Dalam sistem keuangan UMKM, satu kesalahan perubahan harga katalog atau pengiriman dokumen pajak yang keliru dapat langsung berdampak pada arus kas dan kepatuhan hukum. Karena itu, otomasi penuh tanpa jeda verifikasi tidak cocok untuk aksi berisiko tinggi.',
            'KawalCair membagi pekerjaan secara tegas: agen AI menjalankan 6 tool baca dan simulasi secara otonom untuk mengumpulkan anomali, menyusun draf banding, dan menghitung proyeksi margin, lalu selalu berhenti pada 3 gerbang HITL (Gate A Sengketa, Gate B Harga SKU, dan Gate C Ekspor Pajak).',
            'Setiap gerbang dilindungi pengecekan peran RBAC (HTTP 403 bila peran tidak berwenang), token persetujuan bertanda tangan, serta kunci idempotensi (HTTP 409) agar eksekusi tidak pernah terjadi dua kali.',
        ],
        takeaways: [
            'Pisahkan fase analisis otonom dari fase eksekusi permanen melalui checkpoint manusia.',
            'Lindungi endpoint persetujuan dengan RBAC dan idempotency key.',
            'Sediakan jalur penolakan dengan catatan koreksi agar agen dapat menyusun ulang rencana.',
        ],
    },
    {
        slug: 'mode-ganda-gemini-dan-fallback-deterministik',
        date: '28 November 2026',
        category: 'Rekayasa Teknis',
        readTime: '5 menit baca',
        title: 'Mode Ganda Gemini Live & Deterministic Fallback untuk Keandalan Skala Produksi',
        excerpt:
            'Bagaimana KawalCair menggabungkan penalaran fleksibel Google Gemini dengan mesin orkestrasi cadangan deterministik di backend Laravel Rust.',
        image: '/images/credix/hero-canopy.jpg',
        imageAlt: 'Arsitektur rekayasa sistem dengan keandalan tinggi',
        paragraphs: [
            'Ketergantungan penuh pada satu API model bahasa eksternal membawa dua risiko nyata: gangguan jaringan atau batas kuota di saat kritis, serta potensi ketidaktepatan aritmetika bila model menghitung angka secara langsung di dalam teks.',
            'Pada KawalCair, Google Gemini berperan sebagai perencana yang memilih urutan pemanggilan tool dan menyusun ringkasan bahasa Indonesia yang mudah dipahami. Seluruh angka Rupiah dihitung oleh fungsi Rust murni yang membaca MySQL.',
            'Ketika variabel GEMINI_API_KEY tidak terpasang atau terjadi batas kuota, sistem otomatis beralih ke Deterministic Fallback Orchestrator yang tetap mengeksekusi 6 tool identik dan menerbitkan gerbang HITL yang sama persis.',
        ],
        takeaways: [
            'Jangan pernah menyerahkan penjumlahan pajak dan Rupiah pada generasi teks LLM.',
            'Rancang fallback deterministik dengan kontrak tool yang sama agar sistem tahan gangguan.',
            'Tampilkan status mode mesin AI secara jujur di antarmuka pengguna.',
        ],
    },
    {
        slug: 'evidence-vault-sha256-banding-marketplace',
        date: '24 November 2026',
        category: 'Keamanan Data',
        readTime: '4 menit baca',
        title: 'Evidence Vault SHA-256: Menyusun Berkas Banding PDF yang Sulit Ditolak Marketplace',
        excerpt:
            'Keberhasilan klaim selisih ongkir dan paket hilang sangat bergantung pada kelengkapan bukti yang runtut, bertanda waktu, dan mudah diverifikasi tim resolusi.',
        image: '/images/credix/umkm-packing.jpg',
        imageAlt: 'Verifikasi dokumentasi bukti pengiriman untuk arsip sengketa',
        paragraphs: [
            'Banyak pengajuan banding penjual ditolak bukan karena klaimnya salah, melainkan karena bukti resi, foto timbangan, dan rincian selisih nominal tercecer di obrolan terpisah atau terlambat dikirim melewati batas waktu.',
            'Evidence Vault pada KawalCair menautkan langsung dokumen foto timbang dari Admin Gudang ke nomor invoice anomali dan mencatat sidik jari kriptografi SHA-256 saat berkas diunggah.',
            'Begitu pemilik menekan Setujui pada Gate A, generator PDF 1.4 native Rust langsung merakit lembar ringkasan sengketa lengkap dengan tabel selisih dan referensi bukti yang siap diunggah ke pusat resolusi marketplace.',
        ],
        takeaways: [
            'Tautkan bukti foto gudang langsung ke nomor pesanan sejak hari pertama anomali terdeteksi.',
            'Catat hash SHA-256 untuk menjaga integritas arsip audit internal.',
            'Gunakan template PDF terstruktur agar tim resolusi marketplace dapat memverifikasi cepat.',
        ],
    },
];

export default function Blog({ signedIn }: BlogProps) {
    const [entering, setEntering] = useState(false);
    const [openArticle, setOpenArticle] = useState<ArticleItem | null>(null);

    const enterSandbox = () => {
        setEntering(true);
        router.post('/sandbox/enter', { role: 'owner' }, { onFinish: () => setEntering(false) });
    };

    useEffect(() => {
        if (!openArticle) {
            return;
        }
        const onKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setOpenArticle(null);
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [openArticle]);

    return (
        <div className="min-h-screen bg-[#FAF8F3] text-[#1F3D2B]">
            <CredixNavbar
                mode="solid"
                activeRoute="blog"
                signedIn={signedIn}
                onEnterSandbox={enterSandbox}
                enteringSandbox={entering}
            />

            <main>
                {/* 1. Credix /blog Asymmetric 1.5fr 1fr Header */}
                <section className="credix-container pt-[130px] sm:pt-[150px] pb-12 sm:pb-16">
                    <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-6 lg:gap-[90px] items-end">
                        <h1 className="kc-load-1 font-display text-[40px] sm:text-[52px] lg:text-[60px] font-medium leading-[1.12] tracking-[-0.025em]">
                            Wawasan &amp; Panduan Operasional UMKM
                        </h1>
                        <p className="kc-load-2 font-body text-[16px] leading-[1.6] text-[#1F3D2B]/78">
                            Catatan domain dan arsitektur dari tim KawalCair seputar PMK 37/2025, forensik selisih
                            pencairan marketplace, analisis margin SKU, dan tata kelola agen AI.
                        </p>
                    </div>
                </section>

                {/* 2. Credix /blog Featured 50/50 Horizontal Split Card */}
                <section className="credix-container pb-12">
                    <div className="kc-load-3 rounded-[16px] bg-[#E8DCC4] border border-[#1F3D2B]/14 p-[6px] grid grid-cols-1 lg:grid-cols-2 items-stretch hover:border-[#1F3D2B]/45 transition-colors credix-shadow">
                        <div className="rounded-[12px] overflow-hidden bg-[#13261B]">
                            <img
                                src={FEATURED_ARTICLE.image}
                                alt={FEATURED_ARTICLE.imageAlt}
                                width={1200}
                                height={800}
                                fetchPriority="high"
                                className="w-full h-full min-h-[260px] lg:min-h-[400px] object-cover"
                            />
                        </div>

                        <div className="p-6 sm:p-[42px] flex flex-col justify-between gap-6">
                            <div>
                                <div className="flex flex-wrap items-center gap-3 font-mono text-[12px] text-[#355240]">
                                    <span>{FEATURED_ARTICLE.date}</span>
                                    <span>·</span>
                                    <span className="font-semibold text-[#6D28D9]">{FEATURED_ARTICLE.category}</span>
                                    <span>·</span>
                                    <span>{FEATURED_ARTICLE.readTime}</span>
                                </div>
                                <h2 className="mt-4 font-display text-[26px] sm:text-[32px] font-medium leading-[1.22] tracking-[-0.02em]">
                                    {FEATURED_ARTICLE.title}
                                </h2>
                                <p className="mt-4 font-body text-[16px] leading-[1.6] text-[#1F3D2B]/80">
                                    {FEATURED_ARTICLE.excerpt}
                                </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-4 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setOpenArticle(FEATURED_ARTICLE)}
                                    className="credix-btn-solid"
                                >
                                    Baca Artikel Utama
                                </button>
                            </div>
                        </div>
                    </div>
                </section>

                {/* 3. Credix /blog 3-Column Boxed Post Grid */}
                <section className="credix-container pt-6 pb-20 sm:pb-28">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-[30px] gap-y-[42px]">
                        {ARTICLES.map((article, idx) => (
                            <Reveal key={article.slug} delayMs={(idx % 3) * 60}>
                                <button
                                    type="button"
                                    onClick={() => setOpenArticle(article)}
                                    className="group w-full h-full text-left rounded-[16px] p-[4px] bg-[#E8DCC4] border border-[#1F3D2B]/14 hover:-translate-y-[10px] hover:border-[#1F3D2B] transition-all duration-300 flex flex-col"
                                >
                                    <div className="w-full aspect-[16/11] rounded-[12px] overflow-hidden bg-[#13261B]">
                                        <img
                                            src={article.image}
                                            alt={article.imageAlt}
                                            width={800}
                                            height={550}
                                            loading="lazy"
                                            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                                        />
                                    </div>

                                    <div className="px-[14px] pt-[22px] pb-[16px] flex-1 flex flex-col justify-between gap-4">
                                        <div>
                                            <div className="flex items-center justify-between gap-2 font-mono text-[11.5px] text-[#355240]">
                                                <span>{article.date}</span>
                                                <span className="font-semibold text-[#6D28D9]">{article.category}</span>
                                            </div>
                                            <h3 className="mt-3 font-display text-[20px] font-medium leading-[1.3] tracking-[-0.015em]">
                                                {article.title}
                                            </h3>
                                            <p className="mt-2.5 font-body text-[14.5px] leading-[1.58] text-[#1F3D2B]/78">
                                                {article.excerpt}
                                            </p>
                                        </div>

                                        <span className="inline-flex items-center gap-1.5 font-label text-[13.5px] font-semibold text-[#1F3D2B] group-hover:text-[#6D28D9] transition-colors">
                                            Baca panduan · {article.readTime}
                                        </span>
                                    </div>
                                </button>
                            </Reveal>
                        ))}
                    </div>
                </section>

                {/* 4. Overlapping Dark CTA Banner */}
                <CredixCtaBanner onEnterSandbox={enterSandbox} enteringSandbox={entering} />
            </main>

            <CredixFooter withOverlapOffset onEnterSandbox={enterSandbox} />

            {/* Accessible Article Reader Modal */}
            {openArticle && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="article-modal-title"
                    className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-6 bg-[#0F1D15]/75 backdrop-blur-sm"
                    onClick={(event) => {
                        if (event.target === event.currentTarget) {
                            setOpenArticle(null);
                        }
                    }}
                >
                    <div className="w-full max-w-[760px] max-h-[88vh] overflow-y-auto rounded-[24px] bg-[#FAF8F3] border border-[#1F3D2B]/20 credix-shadow">
                        <div className="sticky top-0 z-10 px-6 sm:px-8 py-4 bg-[#FAF8F3]/95 backdrop-blur-md border-b border-[#1F3D2B]/14 flex items-center justify-between gap-4">
                            <span className="font-mono text-[12px] font-semibold text-[#6D28D9]">
                                {openArticle.category} · {openArticle.date} · {openArticle.readTime}
                            </span>
                            <button
                                type="button"
                                aria-label="Tutup artikel"
                                onClick={() => setOpenArticle(null)}
                                className="w-10 h-10 rounded-full bg-[#E8DCC4] text-[#1F3D2B] inline-flex items-center justify-center hover:scale-105 transition-transform"
                            >
                                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                                    close
                                </span>
                            </button>
                        </div>

                        <div className="p-6 sm:p-8 flex flex-col gap-6">
                            <h2
                                id="article-modal-title"
                                className="font-display text-[26px] sm:text-[34px] font-medium leading-[1.2] tracking-[-0.02em]"
                            >
                                {openArticle.title}
                            </h2>

                            <div className="rounded-[16px] overflow-hidden border border-[#1F3D2B]/12">
                                <img
                                    src={openArticle.image}
                                    alt={openArticle.imageAlt}
                                    width={1000}
                                    height={560}
                                    className="w-full aspect-[16/9] object-cover"
                                />
                            </div>

                            <div className="flex flex-col gap-4">
                                {openArticle.paragraphs.map((paragraph, idx) => (
                                    <p key={idx} className="font-body text-[16px] leading-[1.7] text-[#1F3D2B]/86">
                                        {paragraph}
                                    </p>
                                ))}
                            </div>

                            <div className="rounded-[18px] bg-[#E8DCC4] p-6">
                                <h3 className="font-display text-[18px] font-semibold">Poin Praktis Utama</h3>
                                <ul className="mt-3 flex flex-col gap-2.5">
                                    {openArticle.takeaways.map((point) => (
                                        <li key={point} className="flex items-start gap-2.5 font-body text-[15px]">
                                            <span
                                                aria-hidden="true"
                                                className="w-5 h-5 rounded-full bg-[#1F3D2B] text-[#FAF8F3] inline-flex items-center justify-center shrink-0 mt-0.5"
                                            >
                                                <span className="material-symbols-outlined text-[13px]">check</span>
                                            </span>
                                            <span>{point}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div className="pt-2 flex flex-wrap items-center justify-between gap-4 border-t border-[#1F3D2B]/14">
                                <Link
                                    href="/features"
                                    onClick={() => setOpenArticle(null)}
                                    className="font-label text-[14.5px] font-semibold text-[#6D28D9] underline underline-offset-4"
                                >
                                    Lihat modul terkait di halaman Fitur
                                </Link>
                                <button
                                    type="button"
                                    disabled={entering}
                                    onClick={() => {
                                        setOpenArticle(null);
                                        enterSandbox();
                                    }}
                                    className="credix-btn-solid"
                                >
                                    Uji Langsung di Sandbox
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
