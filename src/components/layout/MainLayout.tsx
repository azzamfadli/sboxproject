import type { ReactNode } from 'react';

interface MainLayoutProps {
    leftSidebar: ReactNode;
    center: ReactNode;
    rightSidebar: ReactNode;
}

export function MainLayout({ leftSidebar, center, rightSidebar }: MainLayoutProps) {
    return (
        <div className="flex flex-1 min-h-0">
            {/* Left Sidebar - Selection */}
            <aside className="w-80 flex-none flex flex-col border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 relative">
                {leftSidebar}
            </aside>

            {/* Center - Construction Workspace */}
            <main className="flex-1 flex flex-col min-w-0 overflow-y-auto bg-slate-50/50 dark:bg-black/20">
                {center}
            </main>

            {/* Right Sidebar - Analysis */}
            <aside className="w-80 flex-none flex flex-col border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-y-auto">
                {rightSidebar}
            </aside>
        </div>
    );
}
