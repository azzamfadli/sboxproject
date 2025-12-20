import { useAppStore } from '../../store/useAppStore';
import { exportReport } from '../../api/sboxApi';

export function Header() {
    const {
        status,
        darkMode,
        toggleDarkMode,
        setShowHelp,
        selectedMatrixId,
        customMatrix,
        constant,
        currentPage,
        setCurrentPage
    } = useAppStore();

    const handleExportReport = async () => {
        try {
            await exportReport(selectedMatrixId, customMatrix, constant, 'xlsx');
        } catch (error) {
            console.error('Export failed:', error);
        }
    };

    return (
        <header className="flex-none flex flex-col border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-6 pt-4 z-10">
            {/* Top bar */}
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                    <div className="size-10 bg-blue-500/10 text-blue-500 flex items-center justify-center rounded-lg">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                        </svg>
                    </div>
                    <div>
                        <h1 className="text-lg font-bold leading-tight tracking-tight text-slate-900 dark:text-white">S-box Forge</h1>
                        <p className="text-xs text-slate-500 font-medium">Research Environment v2.4.1</p>
                    </div>
                </div>

                <div className="flex gap-3">
                    {currentPage === 'sbox-research' && (
                        <button
                            onClick={handleExportReport}
                            className="flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold rounded-lg transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                            disabled={status !== 'ready'}
                        >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                            </svg>
                            <span>Export Report</span>
                        </button>
                    )}

                    {/* Dark Mode Toggle */}
                    <button
                        onClick={toggleDarkMode}
                        className="flex items-center justify-center size-10 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                        title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                    >
                        {darkMode ? (
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                            </svg>
                        ) : (
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                            </svg>
                        )}
                    </button>

                    {/* Help Button */}
                    <button
                        onClick={() => setShowHelp(true)}
                        className="flex items-center justify-center size-10 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                        title="Help - Cryptographic Metrics Guide"
                    >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </button>
                </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex items-center gap-8 text-sm font-semibold">
                <button
                    onClick={() => setCurrentPage('sbox-research')}
                    className={`pb-3 border-b-2 transition-all ${currentPage === 'sbox-research'
                        ? 'text-blue-500 border-blue-500'
                        : 'text-slate-500 dark:text-slate-400 border-transparent hover:text-slate-900 dark:hover:text-white'
                        }`}
                >
                    S-box Research
                </button>
                <button
                    onClick={() => setCurrentPage('aes-encrypt')}
                    className={`pb-3 border-b-2 transition-all ${currentPage === 'aes-encrypt'
                        ? 'text-blue-500 border-blue-500'
                        : 'text-slate-500 dark:text-slate-400 border-transparent hover:text-slate-900 dark:hover:text-white'
                        }`}
                >
                    AES Encrypt/Decrypt
                </button>
                <button
                    onClick={() => setCurrentPage('steganography')}
                    className={`pb-3 border-b-2 transition-all ${currentPage === 'steganography'
                        ? 'text-blue-500 border-blue-500'
                        : 'text-slate-500 dark:text-slate-400 border-transparent hover:text-slate-900 dark:hover:text-white'
                        }`}
                >
                    Image Encryption
                </button>
            </div>
        </header>
    );
}
