import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useUnifiedWallet } from '../contexts/WalletContext';
import { SolanaWalletButton } from './SolanaWalletButton';
import './ConnectWallet.css';

export function ConnectWallet({ redirectOnAuth = false, className = '' }) {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // Redirect when authenticated
  useEffect(() => {
    if (redirectOnAuth && isAuthenticated) {
      navigate('/app');
    }
  }, [redirectOnAuth, isAuthenticated, navigate]);

  return (
    <div className={`connect-wallet ${className}`}>
      <SolanaWalletButton />
    </div>
  );
}

export function WalletStatus() {
  const { address, isConnected } = useUnifiedWallet();
  const { isAuthenticated, logout } = useAuth();

  if (!isConnected || !isAuthenticated) {
    return null;
  }

  const shortAddress = address
    ? `${address.slice(0, 6)}...${address.slice(-4)}`
    : '';

  return (
    <div className="wallet-status">
      <span className="wallet-chain-badge">Solana</span>
      <span className="wallet-address">{shortAddress}</span>
      <button onClick={logout} className="wallet-logout-btn">
        Disconnect
      </button>
    </div>
  );
}
