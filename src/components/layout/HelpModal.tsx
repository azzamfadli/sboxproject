import { useAppStore } from '../../store/useAppStore';

interface MetricInfo {
    abbr: string;
    name: string;
    description: string;
    idealValue: string;
}

const metrics: MetricInfo[] = [
    {
        abbr: 'NL',
        name: 'Non-Linearity',
        description: 'Measures the minimum Hamming distance between the S-box component functions and all affine functions. Higher values indicate better resistance against linear cryptanalysis.',
        idealValue: '≥ 112 (AES achieves 112)',
    },
    {
        abbr: 'SAC',
        name: 'Strict Avalanche Criterion',
        description: 'Measures whether flipping a single input bit causes each output bit to change with probability 0.5. Values close to 0.5 indicate good diffusion.',
        idealValue: '≈ 0.5',
    },
    {
        abbr: 'BIC-NL',
        name: 'Bit Independence Criterion (NL)',
        description: 'Measures the non-linearity of the XOR of pairs of output bits. High values indicate that output bits are independently non-linear.',
        idealValue: '≥ 112',
    },
    {
        abbr: 'BIC-SAC',
        name: 'Bit Independence Criterion (SAC)',
        description: 'Measures whether pairs of output bits satisfy SAC independently. Values close to 0.5 are ideal.',
        idealValue: '≈ 0.5',
    },
    {
        abbr: 'LAP',
        name: 'Linear Approximation Probability',
        description: 'Maximum bias in any linear approximation of the S-box. Lower values provide better resistance against linear cryptanalysis.',
        idealValue: '≤ 2⁻⁴ (0.0625)',
    },
    {
        abbr: 'DAP',
        name: 'Differential Approximation Probability',
        description: 'Maximum probability of any non-trivial differential. Lower values provide better resistance against differential cryptanalysis.',
        idealValue: '≤ 2⁻⁶ (0.015625)',
    },
    {
        abbr: 'DU',
        name: 'Differential Uniformity',
        description: 'Maximum number of solutions for any differential equation. For 8-bit S-boxes, 4 is the theoretical minimum (APN-like behavior).',
        idealValue: '= 4 (optimal for 8-bit)',
    },
    {
        abbr: 'AD',
        name: 'Algebraic Degree',
        description: 'Highest degree of the algebraic normal form (ANF) polynomial. Higher degrees resist algebraic attacks.',
        idealValue: '= 7 (maximum for 8-bit)',
    },
    {
        abbr: 'TO',
        name: 'Transparency Order',
        description: 'Measures resistance against DPA (Differential Power Analysis) side-channel attacks. Lower values are better.',
        idealValue: '< 3.0',
    },
    {
        abbr: 'CI',
        name: 'Correlation Immunity',
        description: 'Order of correlation immunity. Higher values mean output is less correlated with subsets of input bits.',
        idealValue: '≥ 0',
    },
];

export function HelpModal() {
    const { showHelp, setShowHelp } = useAppStore();

    if (!showHelp) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                onClick={() => setShowHelp(false)}
            />

            {/* Modal */}
            <div className="relative bg-white dark:bg-slate-900 rounded-2xl shadow-2xl max-w-3xl w-full mx-4 max-h-[80vh] overflow-hidden flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
                    <div>
                        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Cryptographic Metrics Guide</h2>
                        <p className="text-sm text-slate-500">Reference for S-box security analysis</p>
                    </div>
                    <button
                        onClick={() => setShowHelp(false)}
                        className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                    >
                        <svg className="w-5 h-5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                    {metrics.map((metric) => (
                        <div
                            key={metric.abbr}
                            className="p-4 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700"
                        >
                            <div className="flex items-start gap-3">
                                <span className="flex-none px-2 py-1 bg-blue-500/10 text-blue-600 dark:text-blue-400 font-bold text-sm rounded">
                                    {metric.abbr}
                                </span>
                                <div className="flex-1">
                                    <h3 className="font-semibold text-slate-900 dark:text-white">{metric.name}</h3>
                                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{metric.description}</p>
                                    <div className="mt-2 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                                        Ideal: {metric.idealValue}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Footer */}
                <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
                    <p className="text-xs text-slate-500 text-center">
                        Reference: NIST SP 800-67, Biham & Shamir (1991), Matsui (1993)
                    </p>
                </div>
            </div>
        </div>
    );
}
