import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { WagmiProvider } from 'wagmi';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RainbowKitProvider, darkTheme } from '@rainbow-me/rainbowkit';
import '@rainbow-me/rainbowkit/styles.css';

import { config } from './config/wallet';
import { SolanaProviders } from './providers/SolanaProviders';
import { WalletContextProvider } from './contexts/WalletContext';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import AVInventory from './pages/AVInventory';
import AVInventoryApp from './pages/AVInventoryApp';
import './App.css';

const queryClient = new QueryClient();

function App() {
  return (
    <SolanaProviders>
      <WagmiProvider config={config}>
        <QueryClientProvider client={queryClient}>
          <RainbowKitProvider
            theme={darkTheme({
              accentColor: '#3b82f6',
              accentColorForeground: 'white',
              borderRadius: 'medium',
            })}
          >
            <WalletContextProvider>
              <Router>
                <AuthProvider>
                  <Routes>
                    <Route path="/" element={<AVInventory />} />
                    <Route
                      path="/app"
                      element={
                        <ProtectedRoute>
                          <AVInventoryApp />
                        </ProtectedRoute>
                      }
                    />
                  </Routes>
                </AuthProvider>
              </Router>
            </WalletContextProvider>
          </RainbowKitProvider>
        </QueryClientProvider>
      </WagmiProvider>
    </SolanaProviders>
  );
}

export default App;
