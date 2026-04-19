import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import { SolanaProviders } from './providers/SolanaProviders';
import { WalletContextProvider } from './contexts/WalletContext';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import AVInventory from './pages/AVInventory';
import AVInventoryApp from './pages/AVInventoryApp';
import './App.css';

function App() {
  return (
    <SolanaProviders>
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
    </SolanaProviders>
  );
}

export default App;
