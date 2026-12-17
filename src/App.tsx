import { Toaster } from 'sonner';
import { useDocumentDirection } from '@/context/LanguageContext';
import { AppRouter } from '@/routes/AppRouter';
import { SplashLoader } from '@/components/common/SplashLoader';

export function App() {
  useDocumentDirection();
  return (
    <>
      <SplashLoader />
      <AppRouter />
      <Toaster
        position="bottom-right"
        theme="dark"
        toastOptions={{
          style: {
            background: '#1B3028',
            border: '1px solid rgba(165, 240, 76, 0.25)',
            color: '#FFFFFF',
          },
        }}
      />
    </>
  );
}

export default App;
