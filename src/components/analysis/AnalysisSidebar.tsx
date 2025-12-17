import { useAppStore } from '../../store/useAppStore';

interface MetricCardProps {
    label: string;
    abbr: string;
    value: number | string | null;
    description: string;
}

function MetricCard({ label, abbr, value, description }: MetricCardProps) {
    const displayValue = value !== null
        ? (typeof value === 'number' ? (Number.isInteger(value) ? value : value.toFixed(4)) : value)
        : '-';

    return (
        <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-100 dark:border-slate-700">
            <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide">{abbr}</div>
            <div className="text-lg font-bold text-slate-900 dark:text-white">{displayValue}</div>
            <div className="text-[10px] text-slate-400">{description}</div>
        </div>
    );
}

export function AnalysisSidebar() {
    const { analysis, fixedPoints, status } = useAppStore();

    const getStatusBadge = () => {
        if (status === 'analyzing') {
            return <span className="inline-flex items-center rounded-full bg-yellow-50 px-2 py-1 text-xs font-medium text-yellow-700 ring-1 ring-inset ring-yellow-600/20">Analyzing</span>;
        }
        if (analysis) {
            // Simple heuristic: NL >= 100 is considered secure for AES-style S-boxes
            const isSecure = analysis.nl >= 100;
            return isSecure
                ? <span className="inline-flex items-center rounded-full bg-green-50 px-2 py-1 text-xs font-medium text-green-700 ring-1 ring-inset ring-green-600/20">Secure</span>
                : <span className="inline-flex items-center rounded-full bg-orange-50 px-2 py-1 text-xs font-medium text-orange-700 ring-1 ring-inset ring-orange-600/20">Review</span>;
        }
        return <span className="inline-flex items-center rounded-full bg-slate-50 px-2 py-1 text-xs font-medium text-slate-500 ring-1 ring-inset ring-slate-500/10">Pending</span>;
    };

    return (
        <>
            {/* Header */}
            <div className="p-5 border-b border-slate-200 dark:border-slate-800">
                <h3 className="font-bold text-slate-900 dark:text-white mb-1">Analysis Report</h3>
                <div className="flex items-center gap-2">
                    {getStatusBadge()}
                    {analysis && <span className="text-xs text-slate-500">Updated just now</span>}
                </div>
            </div>

            {/* Metrics */}
            <div className="p-5 space-y-6">
                <div>
                    <h4 className="text-xs font-semibold uppercase text-slate-500 tracking-wider mb-3">Cryptographic Properties</h4>
                    <div className="grid grid-cols-2 gap-3">
                        <MetricCard
                            abbr="NL"
                            label="Non-Linearity"
                            value={analysis?.nl ?? null}
                            description="Non-Linearity"
                        />
                        <MetricCard
                            abbr="SAC"
                            label="Strict Avalanche Criterion"
                            value={analysis?.sac ?? null}
                            description="Strict Avalanche"
                        />
                        <MetricCard
                            abbr="BIC-NL"
                            label="BIC Non-Linearity"
                            value={analysis?.bicNl ?? null}
                            description="Bit Indep. NL"
                        />
                        <MetricCard
                            abbr="BIC-SAC"
                            label="BIC SAC"
                            value={analysis?.bicSac ?? null}
                            description="Bit Indep. SAC"
                        />
                        <MetricCard
                            abbr="LAP"
                            label="Linear Approximation Probability"
                            value={analysis?.lap ?? null}
                            description="Linear Approx."
                        />
                        <MetricCard
                            abbr="DAP"
                            label="Differential Approximation Probability"
                            value={analysis?.dap ?? null}
                            description="Diff. Approx."
                        />
                        <MetricCard
                            abbr="DU"
                            label="Differential Uniformity"
                            value={analysis?.du ?? null}
                            description="Diff. Uniformity"
                        />
                        <MetricCard
                            abbr="AD"
                            label="Algebraic Degree"
                            value={analysis?.ad ?? null}
                            description="Algebraic Deg."
                        />
                        <MetricCard
                            abbr="TO"
                            label="Transparency Order"
                            value={analysis?.to ?? null}
                            description="Transparency"
                        />
                        <MetricCard
                            abbr="CI"
                            label="Correlation Immunity"
                            value={analysis?.ci ?? null}
                            description="Correlation Imm."
                        />
                    </div>
                </div>

                <hr className="border-slate-100 dark:border-slate-800" />

                {/* Fixed Points */}
                <div className="bg-slate-50 dark:bg-slate-800 p-3 rounded-lg border border-slate-100 dark:border-slate-700">
                    <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">Fixed Points</h4>
                    <div className="flex gap-2 flex-wrap">
                        {analysis ? (
                            fixedPoints.length > 0 ? (
                                fixedPoints.map((fp) => (
                                    <span key={fp} className="px-2 py-1 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded text-xs font-mono text-slate-600 dark:text-slate-200">
                                        0x{fp.toString(16).toUpperCase().padStart(2, '0')}
                                    </span>
                                ))
                            ) : (
                                <>
                                    <span className="px-2 py-1 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded text-xs font-mono text-slate-600 dark:text-slate-200">None</span>
                                    <span className="text-xs text-slate-400 self-center">(S(x) = x)</span>
                                </>
                            )
                        ) : (
                            <span className="text-xs text-slate-400">No analysis yet</span>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}
