export type ChannelFilter = 'all' | 'shopee' | 'tiktok' | 'tokopedia';

export const LOGIN_PREVIEW_CHANNELS = [
    { name: 'Shopee', share: '48%', widthClass: 'w-[48%]', barClass: 'bg-brand-sky' },
    { name: 'TikTok Shop', share: '34%', widthClass: 'w-[34%]', barClass: 'bg-brand-teal' },
    { name: 'Tokopedia', share: '18%', widthClass: 'w-[18%]', barClass: 'bg-brand-beige/70' },
] as const;

export const SANDBOX_ROLE_CHIPS = ['Owner', 'Admin', 'Gudang', 'Akuntan'] as const;

export const REGISTER_MARKETPLACES = [
    { id: 'shopee', name: 'Shopee', orders: '210 Order', defaultChecked: true },
    { id: 'tiktok', name: 'TikTok Shop', orders: '155 Order', defaultChecked: true },
    { id: 'tokopedia', name: 'Tokopedia', orders: '85 Order', defaultChecked: true },
] as const;

export const DASHBOARD_KPIS = [
    {
        label: 'Kas Terpulihkan',
        badge: '+11,4%',
        badgeTone: 'healthy' as const,
        value: 'Rp 2.840.000',
        subtitle: 'Selisih ongkir & fee admin terkoreksi',
    },
    {
        label: 'Payout Tertahan',
        badge: '14 Order',
        badgeTone: 'urgent' as const,
        value: 'Rp 1.920.000',
        subtitle: 'Siap ajukan klaim ke 3 kanal',
    },
    {
        label: 'Kuota PMK 37/2025',
        badge: 'Waspada',
        badgeTone: 'warning' as const,
        value: '89,2%',
        subtitle: 'Rp 446 Jt dari batas bebas Rp 500 Jt',
    },
    {
        label: 'SKU Margin Negatif',
        badge: 'Kritis',
        badgeTone: 'urgent' as const,
        value: '3 SKU',
        subtitle: 'Kamis-Batik & 2 SKU terdampak promo',
    },
] as const;

export const DASHBOARD_CHART_PATHS: Record<ChannelFilter, string> = {
    all: 'M 10 155 C 90 142, 130 112, 200 118 C 270 124, 320 76, 390 82 C 460 88, 510 48, 590 42 C 650 38, 685 28, 710 24',
    shopee: 'M 10 160 C 90 148, 130 128, 200 126 C 270 124, 320 90, 390 94 C 460 98, 510 62, 590 54 C 650 48, 685 38, 710 34',
    tiktok: 'M 10 148 C 90 132, 130 100, 200 108 C 270 116, 320 68, 390 72 C 460 76, 510 40, 590 36 C 650 32, 685 22, 710 18',
    tokopedia:
        'M 10 164 C 90 158, 130 142, 200 140 C 270 138, 320 118, 390 120 C 460 122, 510 96, 590 90 C 650 84, 685 74, 710 70',
};

export const DASHBOARD_HITL_QUEUE = [
    {
        title: 'Gerbang A · Sengketa Fee',
        detail: 'Klaim 14 order Shopee · Rp 684.000',
        sla: '02j 14m',
    },
    {
        title: 'Gerbang B · Koreksi Harga',
        detail: '3 SKU margin negatif · +Rp 18.500/pcs',
        sla: '04j 40m',
    },
    {
        title: 'Gerbang C · Kunci PMK 37',
        detail: 'Lampiran Surat Pernyataan PPh 22',
        sla: '11j 05m',
    },
] as const;

export const INGEST_SCHEMA_MAPPINGS = [
    { source: 'Order SN', target: 'order_id', accuracy: '100%' },
    { source: 'Total Settlement (IDR)', target: 'net_payout_idr', accuracy: '100%' },
    { source: 'Service & Admin Fee', target: 'platform_fee_idr', accuracy: '99,8%' },
    { source: 'Shipping Rebate Diff', target: 'subsidi_ongkir_idr', accuracy: '99,4%' },
] as const;

export const INGEST_EVIDENCE_ITEMS = [
    {
        orderCode: '#SHP-2612-8841',
        weight: '1,42 kg',
        description: 'Shopee · Klaim selisih berat +0,58 kg',
        hash: 'SHA-256: a39f...71c2',
        imageUrl:
            'https://lh3.googleusercontent.com/aida/ALJJyrBU-MMaLQztS2k-4B9E1gZWdb_62zfxSTOFNtCJM5W3Uy4CAATqQmuVqDQRQWGbiqAEXmdrGq-RwVrFLl9HGP_kewDv3YCQpmqd30IbDTOIw_v5841rv71C6xvSDkVei78O98loRFWUagb6iUDM7dW0lsL44YJjyzJI32OdFaqzWsvNEJeNLLo-OHrdsk07ij_9ctUmSAnWYnYoBM7_Ly_Et1dk1bVtq6KdV4xEdKpS0yaS2NDLZ1H3BSkBkw',
        alt: 'Bukti packing dan timbangan order Shopee #SHP-2612-8841',
    },
    {
        orderCode: '#TIK-2612-3092',
        weight: '0,85 kg',
        description: 'TikTok Shop · Klaim COD retur utuh',
        hash: 'SHA-256: d91b...04e8',
        imageUrl:
            'https://lh3.googleusercontent.com/aida/ALJJyrAh88GxlCTFeQ8gXxpW6RfP3XWMMz7wic220zwW4E5cD7n-ZFEAYJ-WALOImdMis8t3sZIi96dgOxrjxP8hIUl4ToSMco8Q98dPvfgeHuQOVg3VRr0hI0oQTwyeBU1k7BTRGSEpLKGNVTEApGb0lTpmsEntmIq3u8yuJfaWZF9dCxAXpOp7jyyx-Wx4jyFDl3nrztSAt2KB4np7-dIRbys2J2BcVeT2DPkOZLsvmuvcMfy179pXFWJZGXARxA',
        alt: 'Bukti packing dan timbangan order TikTok Shop #TIK-2612-3092',
    },
    {
        orderCode: '#TKP-2612-1174',
        weight: '2,10 kg',
        description: 'Tokopedia · Klaim selisih ongkir',
        hash: 'SHA-256: 7c2e...99b1',
        imageUrl:
            'https://lh3.googleusercontent.com/aida/ALJJyrBxE_ysTtRwiyB_5Twd4Uhk3URqvARq-tmGdzO39qNab5-U0CcR2rjWTFI1D60ZMifXmf2TLOxcQDWfu069VFbCW83YwIeWdCSQHG6jIv0LdkN6dSHeLmlOAwhEulKZ9u5aV8PF5y86sKHIYitd_nNjP6zV74ariqHCxR6OvJSsnCiF_pfCu2AnJehuuZOI3hRlLs2iL0F45YXfzcsvcaWds6BRFgXIcZoPorJQV-Uom7CNvNGML7shHnuFhw',
        alt: 'Bukti packing dan timbangan order Tokopedia #TKP-2612-1174',
    },
] as const;

export const AGENT_STEPS = [
    { step: '01', label: 'Ingesti Mutasi', tone: 'healthy' as const },
    { step: '02', label: 'Forensik Fee', tone: 'healthy' as const },
    { step: '03', label: 'Guard PMK 37/2025', tone: 'healthy' as const },
    { step: '04', label: 'Evaluasi Margin', tone: 'healthy' as const },
    { step: '05', label: 'Jeda Gerbang HITL', tone: 'warning' as const },
] as const;

export const AGENT_PRESETS = [
    'Audit Selisih Pencairan & Ongkir Des 2026 (450 Order)',
    'Verifikasi Batas Bebas PPh 22 PMK 37/2025 (Rp 500 Jt)',
    'Deteksi SKU Margin Negatif Akibat Flash Sale & COD',
] as const;

export const AGENT_SSE_LOGS = [
    {
        time: '[09:40:12]',
        message: 'READ_LEDGER · 450 order dimuat dari shopee_payout_des26.xlsx',
        status: 'OK',
        tone: 'healthy' as const,
    },
    {
        time: '[09:40:13]',
        message: 'CALC_FEE_DIFF · Terdeteksi 14 order selisih fee & ongkir (Rp 684.000)',
        status: 'OK',
        tone: 'healthy' as const,
    },
    {
        time: '[09:40:14]',
        message: 'CHECK_PMK_37_2025 · Omzet bruto Rp 446.000.000 (89,2% kuota bebas)',
        status: '89,2%',
        tone: 'warning' as const,
    },
    {
        time: '[09:40:15]',
        message: 'PAUSE_HITL · 3 gerbang keputusan dikirim ke Approval Inbox',
        status: 'JEDA',
        tone: 'warning' as const,
    },
] as const;

export const AGENT_TRACE_JSON = `{
  "run_id": "kc-20261224-0940",
  "orders_audited": 450,
  "fee_discrepancy_idr": 684000,
  "pmk_37_2025_utilization_pct": 89.2,
  "bleeding_skus": ["Kamis-Batik-M", "Tunik-Linen-Cream", "Rok-Plisket-Navy"],
  "hitl_gates_pending": ["GATE_A_DISPUTE", "GATE_B_PRICING", "GATE_C_TAX_LOCK"]
}`;

export const APPROVAL_GATE_A_ITEMS = [
    {
        orderId: '#SHP-2612-8841',
        channel: 'Shopee',
        issue: 'Selisih berat ekspedisi +0,58 kg',
        evidence: 'Foto Timbangan · a39f...71c2',
        claimAmount: 'Rp 284.000',
        sla: '02j 14m',
    },
    {
        orderId: '#TIK-2612-3092',
        channel: 'TikTok Shop',
        issue: 'COD retur utuh terpotong ongkir balik',
        evidence: 'Foto Packing · d91b...04e8',
        claimAmount: 'Rp 215.000',
        sla: '08j 30m',
    },
    {
        orderId: '#TKP-2612-1174',
        channel: 'Tokopedia',
        issue: 'Selisih subsidi ongkir kampanye 12.12',
        evidence: 'Mutasi Resi · 7c2e...99b1',
        claimAmount: 'Rp 185.000',
        sla: '14j 10m',
    },
] as const;

export const APPROVAL_GATE_B_ITEMS = [
    {
        sku: 'Kamis-Batik-M',
        cost: 'Rp 134.500',
        currentPrice: 'Rp 129.000',
        recommendedPrice: 'Rp 149.000',
        marginBefore: '-4,3%',
        marginAfter: '+9,7%',
    },
    {
        sku: 'Tunik-Linen-Cream',
        cost: 'Rp 162.000',
        currentPrice: 'Rp 158.000',
        recommendedPrice: 'Rp 179.000',
        marginBefore: '-2,5%',
        marginAfter: '+9,5%',
    },
    {
        sku: 'Rok-Plisket-Navy',
        cost: 'Rp 91.200',
        currentPrice: 'Rp 89.000',
        recommendedPrice: 'Rp 102.000',
        marginBefore: '-2,4%',
        marginAfter: '+10,6%',
    },
] as const;

export const APPROVAL_GATE_C_ITEMS = [
    {
        metric: 'Akumulasi Omzet Bruto YTD',
        current: 'Rp 446.000.000',
        limit: 'Rp 500.000.000',
        status: '89,2% Kuota',
    },
    {
        metric: 'PPh 22 PMK 37/2025 (0,5%)',
        current: 'Rp 0 (Dikecualikan)',
        limit: 'Wajib Surat Pernyataan',
        status: 'Siap Kunci',
    },
    {
        metric: 'Sisa Ruang Bebas PPh 22',
        current: 'Rp 54.000.000',
        limit: 'Berlaku s.d. 31 Des 2026',
        status: 'Waspada',
    },
] as const;

export const COD_HEATMAP_PROVINCES = [
    {
        province: 'Sumatera Utara',
        rate: '11,4%',
        tone: 'urgent' as const,
        note: 'Rekomendasi: Batasi COD > Rp 250rb',
    },
    {
        province: 'Sulawesi Selatan',
        rate: '9,2%',
        tone: 'urgent' as const,
        note: 'Rekomendasi: Verifikasi WA otomatis',
    },
    {
        province: 'Kalimantan Timur',
        rate: '7,8%',
        tone: 'warning' as const,
        note: 'Pantau ongkir retur ekspedisi',
    },
    {
        province: 'Jawa Timur',
        rate: '4,8%',
        tone: 'healthy' as const,
        note: 'COD aman beroperasi penuh',
    },
    {
        province: 'Jawa Barat',
        rate: '2,1%',
        tone: 'healthy' as const,
        note: 'COD aman beroperasi penuh',
    },
    {
        province: 'Jabodetabek',
        rate: '1,4%',
        tone: 'healthy' as const,
        note: 'Retur terendah · Prioritas Sameday',
    },
] as const;

export const UNIT_ECONOMICS_LEDGER = [
    {
        sku: 'Kamis-Batik-M',
        hpp: 'Rp 96.000',
        channelFee: 'Rp 28.500',
        codReserve: 'Rp 10.000',
        netMargin: '-Rp 5.500 (-4,3%)',
        positive: false,
    },
    {
        sku: 'Tunik-Linen-Cream',
        hpp: 'Rp 118.000',
        channelFee: 'Rp 34.000',
        codReserve: 'Rp 10.000',
        netMargin: '-Rp 4.000 (-2,5%)',
        positive: false,
    },
    {
        sku: 'Outer-Tenun-Sage',
        hpp: 'Rp 135.000',
        channelFee: 'Rp 32.000',
        codReserve: 'Rp 6.000',
        netMargin: '+Rp 42.000 (+19,5%)',
        positive: true,
    },
    {
        sku: 'Rok-Plisket-Navy',
        hpp: 'Rp 64.000',
        channelFee: 'Rp 21.200',
        codReserve: 'Rp 6.000',
        netMargin: '-Rp 2.200 (-2,4%)',
        positive: false,
    },
] as const;

export const AUDIT_ARTIFACTS = [
    {
        id: 'dispute-pack',
        category: 'Sanggahan Fee',
        title: 'Paket Sanggahan Shopee',
        description: '14 order selisih ongkir & fee admin · Total Rp 684.000 beserta bukti foto SHA-256.',
        status: 'Siap Kirim',
        statusTone: 'healthy' as const,
        actionLabel: 'Siapkan Paket',
        primaryAction: true,
    },
    {
        id: 'pmk-pack',
        category: 'PMK 37/2025',
        title: 'Lampiran Bebas PPh 22',
        description: 'Rekap omzet bruto Rp 446 Jt (89,2% kuota) dan Surat Pernyataan UMKM.',
        status: 'Terverifikasi',
        statusTone: 'healthy' as const,
        actionLabel: 'Pratinjau',
        primaryAction: false,
    },
    {
        id: 'recon-pack',
        category: 'Akuntansi',
        title: 'Rekonsiliasi Des 2026',
        description: '450 order teraudit lintas Shopee, TikTok Shop, dan Tokopedia.',
        status: 'SHA-256: 8f4c...e91a',
        statusTone: 'muted' as const,
        actionLabel: 'Pratinjau',
        primaryAction: false,
    },
] as const;

export type AuditLogCategory = 'all' | 'hitl' | 'claim' | 'tax';

export const AUDIT_LEDGER_LOGS = [
    {
        time: '24 Des 09:41:02',
        actor: 'Agen KawalCair',
        action: 'PAUSE_HITL · Antrean Gerbang A, B, C',
        hash: '8f4c...e91a',
        status: 'Terkunci',
        category: 'hitl' as const,
    },
    {
        time: '24 Des 09:38:44',
        actor: 'Owner · Siti R.',
        action: 'APPROVE_GATE_A · Sengketa 8 order Tokopedia',
        hash: '3a19...c402',
        status: 'Selesai',
        category: 'hitl' as const,
    },
    {
        time: '24 Des 09:15:19',
        actor: 'Admin Gudang',
        action: 'UPLOAD_EVIDENCE · #SHP-2612-8841 (1,42 kg)',
        hash: 'a39f...71c2',
        status: 'Terverifikasi',
        category: 'claim' as const,
    },
    {
        time: '23 Des 18:02:11',
        actor: 'Akuntan · Budi P.',
        action: 'EXPORT_TAX_PACK · PMK 37/2025 (89,2% kuota)',
        hash: '9d4e...11b8',
        status: 'Arsip',
        category: 'tax' as const,
    },
] as const;
