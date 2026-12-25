export interface SampleFile {
    name: string;
    channel: 'Shopee' | 'TikTok Shop' | 'Tokopedia' | 'Coretax DJP' | 'Upload Lokal';
    dotColor: string;
    rows: number;
}

export interface DisputeItem {
    id: string;
    orderCode: string;
    channel: 'Shopee' | 'TikTok Shop' | 'Tokopedia';
    issueType: string;
    evidence: string;
    amount: number;
    slaText: string;
    urgent: boolean;
    included: boolean;
}

export interface BleedingSku {
    id: string;
    name: string;
    channel: string;
    monthlyUnits: number;
    oldPrice: number;
    recommendedPrice: number;
    draftPrice: number;
    hpp: number;
    feeRate: number;
    codReturnCostPerUnit: number;
    codReturnSavedPerUnit: number;
    pauseHighRiskCod: boolean;
}

export interface AuditLogEntry {
    id: string;
    action: string;
    token: string;
    time: string;
    summary: string;
}

export interface ReplanNote {
    id: string;
    gate: 'A' | 'B' | 'C';
    reason: string;
    effect: string;
}

export const MERCHANT_INFO = {
    name: 'HijabNusa Group (WP Orang Pribadi)',
    npwp16: '3271045809980001',
    period: 'Desember 2026',
    annualTurnoverTotal: 468_000_000,
    annualTurnoverThreshold: 500_000_000,
} as const;

export const INITIAL_SAMPLE_FILES: SampleFile[] = [
    { name: 'shopee_settlement_des2026.csv', channel: 'Shopee', dotColor: 'bg-orange-500', rows: 195 },
    { name: 'tiktok_settlement_des2026.csv', channel: 'TikTok Shop', dotColor: 'bg-sky-500', rows: 165 },
    { name: 'tokopedia_payout_des2026.xlsx', channel: 'Tokopedia', dotColor: 'bg-emerald-500', rows: 90 },
    { name: 'ebupot_pph22_coretax_des2026.csv', channel: 'Coretax DJP', dotColor: 'bg-indigo-500', rows: 450 },
];

export const INITIAL_DISPUTE_ITEMS: DisputeItem[] = [
    {
        id: 'CLM-01',
        orderCode: '261219SHP-8841K (3 Order)',
        channel: 'Shopee',
        issueType: 'Ongkir Retur COD Dipotong Dobel',
        evidence: 'Resi J&T JX44910218 · Bukti mutasi saldo penjual',
        amount: 645_000,
        slaText: '19 jam lagi',
        urgent: true,
        included: true,
    },
    {
        id: 'CLM-02',
        orderCode: '57792018442TTS (2 Order)',
        channel: 'TikTok Shop',
        issueType: 'Paket Hilang Ekspedisi Belum Diganti',
        evidence: 'BAST Kurir + Video Packing CCTV #118',
        amount: 790_000,
        slaText: '36 jam lagi',
        urgent: true,
        included: true,
    },
    {
        id: 'CLM-03',
        orderCode: 'INV/20261214/TKP/9912 (1 Order)',
        channel: 'Tokopedia',
        issueType: 'Refund Sepihak Tanpa Retur Fisik',
        evidence: 'Tracking selesai diterima, dana kembali ke pembeli',
        amount: 385_000,
        slaText: '44 jam lagi',
        urgent: true,
        included: true,
    },
    {
        id: 'CLM-04',
        orderCode: '261211SHP-4410P (4 Order)',
        channel: 'Shopee',
        issueType: 'Salah Tier Komisi Kategori Fashion Muslim',
        evidence: 'Dipotong 8,5% (seharusnya tier 6,0% Star+)',
        amount: 520_000,
        slaText: '4 hari lagi',
        urgent: false,
        included: true,
    },
    {
        id: 'CLM-05',
        orderCode: '57789932109TTS (3 Order)',
        channel: 'TikTok Shop',
        issueType: 'Selisih Subsidi Ongkir Kampanye 12.12',
        evidence: 'Selisih klaim voucher ongkir platform vs settlement',
        amount: 340_000,
        slaText: '5 hari lagi',
        urgent: false,
        included: true,
    },
    {
        id: 'CLM-06',
        orderCode: 'INV/20261208/TKP/3104 (1 Order)',
        channel: 'Tokopedia',
        issueType: 'Denda Berat Volumetrik Tidak Valid',
        evidence: 'Berat aktual 320g ditagih 1,3kg oleh kurir',
        amount: 160_000,
        slaText: '6 hari lagi',
        urgent: false,
        included: true,
    },
];

export const INITIAL_BLEEDING_SKUS: BleedingSku[] = [
    {
        id: 'SKU-HJ-01',
        name: 'Pashmina Ceruty Baby Doll Premium (Bundling 3 pcs)',
        channel: 'TikTok Shop & Shopee',
        monthlyUnits: 120,
        oldPrice: 110_000,
        recommendedPrice: 124_500,
        draftPrice: 124_500,
        hpp: 74_000,
        feeRate: 0.24,
        codReturnCostPerUnit: 15_600,
        codReturnSavedPerUnit: 9_600,
        pauseHighRiskCod: true,
    },
    {
        id: 'SKU-GM-04',
        name: 'Gamis Crinkle Airflow Set Khimar',
        channel: 'TikTok Shop',
        monthlyUnits: 60,
        oldPrice: 180_000,
        recommendedPrice: 205_000,
        draftPrice: 205_000,
        hpp: 125_000,
        feeRate: 0.23,
        codReturnCostPerUnit: 23_600,
        codReturnSavedPerUnit: 14_600,
        pauseHighRiskCod: true,
    },
];

export const TAX_AUDIT_SUMMARY = {
    affectedOrders: 38,
    grossDppReportedByPlatform: 178_500_000,
    storeVoucherExcludedFromDpp: 82_500_000,
    correctNetDpp: 96_000_000,
    pphDeductedByPlatform: 892_500,
    pphExpectedDeterministic: 480_000,
    overDeductedDiff: 412_500,
    csvRows: [
        [
            'No_Order',
            'Marketplace',
            'Tanggal_Settlement',
            'Harga_Bruto',
            'Diskon_Voucher_Toko',
            'DPP_Platform',
            'DPP_Seharusnya_PMK37',
            'PPh22_Dipotong_0.5%',
            'PPh22_Seharusnya_0.5%',
            'Selisih_Lebih_Potong',
        ],
        [
            '577910021TTS',
            'TikTok Shop',
            '2026-12-05',
            '2450000',
            '450000',
            '2450000',
            '2000000',
            '12250',
            '10000',
            '2250',
        ],
        ['261207SHP918', 'Shopee', '2026-12-07', '4800000', '1200000', '4800000', '3600000', '24000', '18000', '6000'],
        [
            '577914889TTS',
            'TikTok Shop',
            '2026-12-12',
            '18500000',
            '11000000',
            '18500000',
            '7500000',
            '92500',
            '37500',
            '55000',
        ],
        [
            '261215SHP441',
            'Shopee',
            '2026-12-15',
            '32000000',
            '19850000',
            '32000000',
            '12150000',
            '160000',
            '60750',
            '99250',
        ],
        [
            'BATCH_34_ORDER_LAINNYA',
            'Shopee & TikTok',
            '2026-12-22',
            '120750000',
            '50000000',
            '120750000',
            '70750000',
            '603750',
            '353750',
            '250000',
        ],
    ],
} as const;
