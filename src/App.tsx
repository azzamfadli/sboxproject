import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { MainLayout } from './components/layout/MainLayout';
import { HelpModal } from './components/layout/HelpModal';
import { SelectionSidebar } from './components/selection/SelectionSidebar';
import { ConstructionWorkspace } from './components/workspace/ConstructionWorkspace';
import { AnalysisSidebar } from './components/analysis/AnalysisSidebar';
import { AESPage } from './components/aes/AESPage';
import { ImageEncryptionPage } from './components/stego/ImageEncryptionPage';
import { useAppStore } from './store/useAppStore';

function App() {
  const { currentPage } = useAppStore();

  const renderPage = () => {
    switch (currentPage) {
      case 'sbox-research':
        return (
          <MainLayout
            leftSidebar={<SelectionSidebar />}
            center={<ConstructionWorkspace />}
            rightSidebar={<AnalysisSidebar />}
          />
        );
      case 'aes-encrypt':
        return <AESPage />;
      case 'steganography':
        return <ImageEncryptionPage />;
      default:
        return <AESPage />;
    }
  };

  return (
    <div className="h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 overflow-hidden">
      <Header />
      {renderPage()}
      <Footer />
      <HelpModal />
    </div>
  );
}

export default App;
