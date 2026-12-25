export function FeaturesCommandPreviewSkeleton() {
    return (
        <div
            role="status"
            aria-live="polite"
            aria-busy="true"
            className="rounded-[28px] bg-[#FAF8F3] credix-shadow overflow-hidden border border-[#1F3D2B]/12"
        >
            <span className="sr-only">Memuat pratinjau KawalCair Command...</span>

            {/* Top Bar Skeleton */}
            <div className="px-6 py-4 bg-[#1F3D2B] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                    <div className="h-[18px] w-[154px] rounded-full kc-skeleton-dark" />
                    <div className="h-[22px] w-[148px] rounded-full kc-skeleton-purple" />
                </div>
                <div className="flex items-center gap-3">
                    <div className="h-[14px] w-[72px] rounded-full kc-skeleton-dark" />
                    <div className="h-[14px] w-[82px] rounded-full kc-skeleton-dark" />
                </div>
            </div>

            {/* Body Grid Skeleton matching md:col-span-5 + md:col-span-7 */}
            <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-5">
                <div className="md:col-span-5 rounded-[22px] bg-[#1F3D2B] p-5 flex flex-col justify-between gap-4 min-h-[214px]">
                    <div className="flex flex-col gap-2.5">
                        <div className="h-[12px] w-[140px] rounded-full kc-skeleton-purple" />
                        <div className="h-[36px] w-[210px] max-w-full rounded-[10px] kc-skeleton-dark" />
                        <div className="h-[13px] w-[88%] rounded-full kc-skeleton-dark" />
                        <div className="h-[13px] w-[62%] rounded-full kc-skeleton-dark" />
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                        <div className="rounded-[14px] bg-white/10 p-3 flex flex-col gap-2">
                            <div className="h-[11px] w-[74px] rounded-full kc-skeleton-dark" />
                            <div className="h-[22px] w-[68px] rounded-[8px] kc-skeleton-dark" />
                        </div>
                        <div className="rounded-[14px] bg-white/10 p-3 flex flex-col gap-2">
                            <div className="h-[11px] w-[78px] rounded-full kc-skeleton-dark" />
                            <div className="h-[22px] w-[60px] rounded-[8px] kc-skeleton-purple" />
                        </div>
                    </div>
                </div>

                <div className="md:col-span-7 flex flex-col gap-3">
                    {[0, 1, 2].map((idx) => (
                        <div
                            key={idx}
                            className="rounded-[16px] bg-[#E8DCC4]/45 border border-[#1F3D2B]/10 px-4 py-3.5 min-h-[58px] flex flex-wrap items-center justify-between gap-3"
                        >
                            <div className="flex items-center gap-3 min-w-0 flex-1">
                                <div className="h-[26px] w-[62px] rounded-[8px] kc-skeleton shrink-0" />
                                <div className="h-[16px] w-[68%] rounded-full kc-skeleton" />
                            </div>
                            <div className="flex items-center gap-2.5 shrink-0">
                                <div className="h-[16px] w-[84px] rounded-full kc-skeleton" />
                                <div className="h-[22px] w-[74px] rounded-full kc-skeleton-purple" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

export function LandingHeroPreviewSkeleton() {
    return (
        <div
            role="status"
            aria-live="polite"
            aria-busy="true"
            className="rounded-[32px] bg-[#E8DCC4] credix-shadow overflow-hidden grid grid-cols-1 md:grid-cols-12 md:h-[510px]"
        >
            <span className="sr-only">Memuat pratinjau dataset sandbox...</span>

            {/* Left Sidebar Skeleton matching AppShell.tsx */}
            <div className="hidden md:flex md:col-span-3 bg-[#E8DCC4] p-4 flex-col justify-between gap-4">
                <div className="flex flex-col gap-4">
                    <div className="h-[26px] w-[142px] rounded-full kc-skeleton" />
                    <div className="flex flex-col gap-2">
                        <div className="h-[10px] w-[72px] rounded-full kc-skeleton" />
                        <div className="h-[32px] w-full rounded-full kc-skeleton" />
                        <div className="h-[28px] w-[88%] rounded-full kc-skeleton" />
                        <div className="h-[28px] w-[90%] rounded-full kc-skeleton" />
                        <div className="h-[28px] w-[94%] rounded-full kc-skeleton" />
                    </div>
                    <div className="flex flex-col gap-2 pt-2">
                        <div className="h-[10px] w-[66px] rounded-full kc-skeleton" />
                        <div className="h-[28px] w-[86%] rounded-full kc-skeleton" />
                        <div className="h-[28px] w-[78%] rounded-full kc-skeleton" />
                    </div>
                </div>
                <div className="flex flex-col gap-2">
                    <div className="h-[24px] w-full rounded-full kc-skeleton-purple" />
                    <div className="h-[30px] w-[85%] rounded-full kc-skeleton" />
                </div>
            </div>

            {/* Right Main Skeleton matching AppShell frame */}
            <div className="md:col-span-9 bg-[#FAF8F3] md:m-2.5 md:ml-0 md:rounded-[24px] md:border md:border-[#1F3D2B]/10 p-4 sm:p-5 flex flex-col gap-3.5">
                <div className="flex items-center justify-between pb-2.5 border-b border-[#1F3D2B]/10">
                    <div className="h-[14px] w-[156px] rounded-full kc-skeleton" />
                    <div className="h-[28px] w-[124px] rounded-full kc-skeleton" />
                </div>
                <div className="flex items-center justify-between gap-2">
                    <div className="h-[22px] w-[240px] rounded-full kc-skeleton" />
                    <div className="h-[28px] w-[210px] rounded-full kc-skeleton" />
                </div>
                <LandingHeroBodySkeleton />
            </div>
        </div>
    );
}

export function LandingHeroBodySkeleton() {
    return (
        <div role="status" aria-live="polite" aria-busy="true" className="flex-1 flex flex-col gap-3 min-h-0">
            <span className="sr-only">Memuat data kanal...</span>
            <div className="grid grid-cols-2 sm:grid-cols-12 gap-2.5">
                <div className="col-span-2 sm:col-span-5 rounded-[16px] bg-[#1F3D2B] p-3.5 min-h-[104px] flex flex-col justify-between">
                    <div className="h-[10px] w-[96px] rounded-full kc-skeleton-purple" />
                    <div className="h-[24px] w-[148px] rounded-[8px] kc-skeleton-dark" />
                    <div className="h-[10px] w-[132px] rounded-full kc-skeleton-dark" />
                </div>
                <div className="col-span-1 sm:col-span-2 rounded-[16px] bg-[#E8DCC4]/55 p-3 min-h-[104px] flex flex-col justify-between">
                    <div className="w-6 h-6 rounded-full kc-skeleton" />
                    <div className="h-[18px] w-[80%] rounded-[6px] kc-skeleton" />
                </div>
                <div className="col-span-1 sm:col-span-3 rounded-[16px] bg-[#E8DCC4]/55 p-3 min-h-[104px] flex flex-col justify-between">
                    <div className="w-6 h-6 rounded-full kc-skeleton" />
                    <div className="h-[20px] w-[62%] rounded-[6px] kc-skeleton" />
                </div>
                <div className="col-span-2 sm:col-span-2 rounded-[16px] bg-[#E8DCC4]/55 p-3 min-h-[104px] flex flex-col justify-between">
                    <div className="w-6 h-6 rounded-full kc-skeleton" />
                    <div className="h-[18px] w-[70%] rounded-[6px] kc-skeleton" />
                </div>
            </div>

            <div className="flex-1 grid grid-cols-1 sm:grid-cols-12 gap-2.5 min-h-0">
                <div className="sm:col-span-8 rounded-[18px] bg-white border border-[#1F3D2B]/10 p-3.5 flex flex-col justify-between min-h-[175px]">
                    <div className="h-[12px] w-[160px] rounded-full kc-skeleton" />
                    <div className="h-[126px] w-full rounded-[12px] kc-skeleton-purple" />
                </div>
                <div className="sm:col-span-4 rounded-[18px] bg-[#E8DCC4]/55 p-3 flex flex-col gap-2">
                    <div className="h-[12px] w-[110px] rounded-full kc-skeleton" />
                    <div className="h-[44px] w-full rounded-[10px] kc-skeleton" />
                    <div className="h-[44px] w-full rounded-[10px] kc-skeleton" />
                    <div className="h-[44px] w-full rounded-[10px] kc-skeleton" />
                </div>
            </div>
        </div>
    );
}
