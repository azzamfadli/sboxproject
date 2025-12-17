import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { MainLayout } from './components/layout/MainLayout';
import { HelpModal } from './components/layout/HelpModal';
import { SelectionSidebar } from './components/selection/SelectionSidebar';
import { ConstructionWorkspace } from './components/workspace/ConstructionWorkspace';
import { AnalysisSidebar } from './components/analysis/AnalysisSidebar';

function App() {
  return (
    <div className="h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 overflow-hidden">
      <Header />
      <MainLayout
        leftSidebar={<SelectionSidebar />}
        center={<ConstructionWorkspace />}
        rightSidebar={<AnalysisSidebar />}
      />
      <Footer />
      <HelpModal />
    </div>
  );
}

export default App;
