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
            className="rounded-[32px] bg-[#FAF8F3] credix-shadow overflow-hidden grid grid-cols-1 md:grid-cols-12"
        >
            <span className="sr-only">Memuat pratinjau dataset sandbox...</span>

            {/* Mock Left Sidebar Skeleton */}
            <div className="hidden md:flex md:col-span-3 bg-[#E8DCC4]/65 border-r border-[#1F3D2B]/12 p-5 flex-col justify-between gap-6">
                <div className="flex flex-col gap-5">
                    <div className="flex items-center justify-between">
                        <div className="h-[16px] w-[92px] rounded-full kc-skeleton" />
                        <div className="h-[18px] w-[52px] rounded-full kc-skeleton-purple" />
                    </div>
                    <div className="flex flex-col gap-2">
                        <div className="h-[36px] w-full rounded-full kc-skeleton" />
                        <div className="h-[34px] w-[88%] rounded-full kc-skeleton" />
                        <div className="h-[34px] w-[82%] rounded-full kc-skeleton" />
                        <div className="h-[34px] w-[92%] rounded-full kc-skeleton" />
                    </div>
                </div>
                <div className="rounded-[18px] bg-[#1F3D2B] p-4 flex flex-col gap-2.5">
                    <div className="h-[11px] w-[72px] rounded-full kc-skeleton-purple" />
                    <div className="h-[24px] w-[66px] rounded-[8px] kc-skeleton-dark" />
                    <div className="h-[6px] w-full rounded-full kc-skeleton-dark" />
                </div>
            </div>

            {/* Mock Right Main Skeleton */}
            <div className="md:col-span-9 p-5 sm:p-7 flex flex-col gap-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-col gap-2">
                        <div className="h-[12px] w-[184px] rounded-full kc-skeleton" />
                        <div className="h-[32px] w-[228px] rounded-[10px] kc-skeleton" />
                    </div>
                    <div className="h-[40px] w-[256px] max-w-full rounded-full kc-skeleton" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                    <div className="sm:col-span-6 rounded-[20px] bg-[#1F3D2B] p-4 min-h-[116px] flex flex-col justify-between">
                        <div className="h-[11px] w-[112px] rounded-full kc-skeleton-purple" />
                        <div className="h-[28px] w-[176px] rounded-[8px] kc-skeleton-dark" />
                        <div className="h-[11px] w-[140px] rounded-full kc-skeleton-dark" />
                    </div>
                    <div className="sm:col-span-3 rounded-[20px] bg-[#E8DCC4]/55 p-4 min-h-[116px] flex flex-col justify-between">
                        <div className="w-8 h-8 rounded-full kc-skeleton" />
                        <div className="flex flex-col gap-1.5">
                            <div className="h-[11px] w-[68px] rounded-full kc-skeleton" />
                            <div className="h-[20px] w-[72px] rounded-[6px] kc-skeleton" />
                        </div>
                    </div>
                    <div className="sm:col-span-3 rounded-[20px] bg-[#E8DCC4]/55 p-4 min-h-[116px] flex flex-col justify-between">
                        <div className="w-8 h-8 rounded-full kc-skeleton-purple" />
                        <div className="flex flex-col gap-1.5">
                            <div className="h-[11px] w-[68px] rounded-full kc-skeleton" />
                            <div className="h-[20px] w-[58px] rounded-[6px] kc-skeleton-purple" />
                        </div>
                    </div>
                </div>

                <div className="rounded-[20px] bg-white border border-[#1F3D2B]/12 p-4">
                    <div className="flex items-center justify-between mb-3">
                        <div className="h-[14px] w-[156px] rounded-full kc-skeleton" />
                        <div className="h-[22px] w-[112px] rounded-full kc-skeleton" />
                    </div>
                    <div className="h-[148px] sm:h-[176px] w-full rounded-[14px] kc-skeleton-purple" />
                </div>
            </div>
        </div>
    );
}

export function LandingHeroBodySkeleton() {
    return (
        <div role="status" aria-live="polite" aria-busy="true" className="flex flex-col gap-5">
            <span className="sr-only">Memuat data kanal...</span>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-6 rounded-[20px] bg-[#1F3D2B] p-4 min-h-[116px] flex flex-col justify-between">
                    <div className="h-[11px] w-[112px] rounded-full kc-skeleton-purple" />
                    <div className="h-[28px] w-[176px] rounded-[8px] kc-skeleton-dark" />
                    <div className="h-[11px] w-[140px] rounded-full kc-skeleton-dark" />
                </div>
                <div className="sm:col-span-3 rounded-[20px] bg-[#E8DCC4]/55 p-4 min-h-[116px] flex flex-col justify-between">
                    <div className="w-8 h-8 rounded-full kc-skeleton" />
                    <div className="flex flex-col gap-1.5">
                        <div className="h-[11px] w-[68px] rounded-full kc-skeleton" />
                        <div className="h-[20px] w-[72px] rounded-[6px] kc-skeleton" />
                    </div>
                </div>
                <div className="sm:col-span-3 rounded-[20px] bg-[#E8DCC4]/55 p-4 min-h-[116px] flex flex-col justify-between">
                    <div className="w-8 h-8 rounded-full kc-skeleton-purple" />
                    <div className="flex flex-col gap-1.5">
                        <div className="h-[11px] w-[68px] rounded-full kc-skeleton" />
                        <div className="h-[20px] w-[58px] rounded-[6px] kc-skeleton-purple" />
                    </div>
                </div>
            </div>

            <div className="rounded-[20px] bg-white border border-[#1F3D2B]/12 p-4">
                <div className="flex items-center justify-between mb-3">
                    <div className="h-[14px] w-[156px] rounded-full kc-skeleton" />
                    <div className="h-[22px] w-[112px] rounded-full kc-skeleton" />
                </div>
                <div className="h-[148px] sm:h-[176px] w-full rounded-[14px] kc-skeleton-purple" />
            </div>
        </div>
    );
}
