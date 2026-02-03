import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { useAuth } from '../contexts/AuthContext';
import { useEffect, useRef } from 'react';
import './SolanaWalletButton.css';

export function SolanaWalletButton({ onBack, className = '' }) {
  const { connected, publicKey } = useWallet();
  const { isAuthenticated, isAuthenticating, authError, authenticate, logout } = useAuth();

  // Track if we've attempted auth for this connection (prevents infinite retry loop)
  const hasAttemptedAuth = useRef(false);

  // Reset auth attempt tracking when wallet disconnects
  useEffect(() => {
    if (!connected) {
      hasAttemptedAuth.current = false;
    }
  }, [connected]);

  // Auto-authenticate once when wallet connects
  useEffect(() => {
    if (connected && publicKey && !isAuthenticated && !isAuthenticating && !hasAttemptedAuth.current) {
      hasAttemptedAuth.current = true;
      authenticate();
    }
  }, [connected, publicKey, isAuthenticated, isAuthenticating, authenticate]);

  // Handle disconnect/reset
  const handleDisconnect = () => {
    logout();
    if (onBack) onBack();
  };

  return (
    <div className={`solana-wallet-button-container ${className}`}>
      {!connected ? (
        <>
          <WalletMultiButton className="solana-connect-btn" />
          {onBack && (
            <button className="solana-back-btn" onClick={onBack}>
              Back to network selection
            </button>
          )}
        </>
      ) : isAuthenticating ? (
        <>
          <button className="solana-status-btn" disabled>
            Signing in...
          </button>
          <button className="solana-disconnect-btn" onClick={handleDisconnect}>
            Cancel
          </button>
        </>
      ) : isAuthenticated ? (
        <div className="solana-connected-info">
          <div className="solana-address">
            {publicKey?.toBase58().slice(0, 4)}...{publicKey?.toBase58().slice(-4)}
          </div>
          <button className="solana-disconnect-btn" onClick={handleDisconnect}>
            Disconnect
          </button>
        </div>
      ) : (
        <div className="solana-auth-error">
          {authError && <p className="error-message">{authError}</p>}
          <button className="solana-retry-btn" onClick={authenticate}>
            Retry Sign In
          </button>
          <button className="solana-disconnect-btn" onClick={handleDisconnect}>
            Disconnect
          </button>
        </div>
      )}
    </div>
  );
}
