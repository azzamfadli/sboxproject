import { useAppStore } from '../../store/useAppStore';

export function Footer() {
    const { status, calculationTimeMs } = useAppStore();

    const getStatusColor = () => {
        switch (status) {
            case 'ready': return 'bg-green-500';
            case 'analyzing': return 'bg-yellow-500';
            case 'error': return 'bg-red-500';
            default: return 'bg-slate-400';
        }
    };

    const getStatusText = () => {
        switch (status) {
            case 'ready': return 'Ready';
            case 'analyzing': return 'Analyzing...';
            case 'error': return 'Error';
            case 'loading': return 'Loading...';
            default: return 'Idle';
        }
    };

    return (
        <footer className="flex-none bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 px-4 py-1.5 flex justify-between items-center text-[11px] text-slate-500">
            <div className="flex gap-4">
                <span className="flex items-center gap-1.5">
                    <span className={`size-1.5 rounded-full ${getStatusColor()}`}></span>
                    {getStatusText()}
                </span>
                <span className="border-l border-slate-200 dark:border-slate-700 pl-4">
                    Polynomial: x⁸ + x⁴ + x³ + x + 1
                </span>
                <span className="border-l border-slate-200 dark:border-slate-700 pl-4">
                    Engine: GF(2⁸) Fast Math
                </span>
            </div>
            <div>
                {calculationTimeMs !== null ? (
                    <span>Calculation time: {calculationTimeMs}ms</span>
                ) : (
                    <span>No calculation yet</span>
                )}
            </div>
        </footer>
    );
}
