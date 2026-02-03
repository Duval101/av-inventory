import { useState, useEffect, useRef } from 'react';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { useAccount } from 'wagmi';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useUnifiedWallet } from '../contexts/WalletContext';
import { CHAIN_TYPES } from '../config/wallet';
import { ChainTypeSelector } from './ChainTypeSelector';
import { SolanaWalletButton } from './SolanaWalletButton';
import './ConnectWallet.css';

export function ConnectWallet({ redirectOnAuth = false, className = '' }) {
  const [selectedChainType, setSelectedChainType] = useState(null);
  const { isConnected: evmConnected } = useAccount();
  const { isConnected, chainType } = useUnifiedWallet();
  const { isAuthenticated, isAuthenticating, authError, authenticate, logout } = useAuth();
  const navigate = useNavigate();

  // Track if we've attempted auth for this connection (prevents infinite retry loop)
  const hasAttemptedAuth = useRef(false);

  // Reset auth attempt tracking when wallet disconnects
  useEffect(() => {
    if (!evmConnected) {
      hasAttemptedAuth.current = false;
    }
  }, [evmConnected]);

  // Auto-authenticate once when EVM wallet connects (Solana handled in SolanaWalletButton)
  useEffect(() => {
    if (evmConnected && chainType === CHAIN_TYPES.EVM && !isAuthenticated && !isAuthenticating && !hasAttemptedAuth.current) {
      hasAttemptedAuth.current = true;
      authenticate();
    }
  }, [evmConnected, chainType, isAuthenticated, isAuthenticating, authenticate]);

  // Redirect when authenticated
  useEffect(() => {
    if (redirectOnAuth && isAuthenticated) {
      navigate('/app');
    }
  }, [redirectOnAuth, isAuthenticated, navigate]);

  // If already connected, show the appropriate connected state
  if (isConnected && chainType) {
    if (chainType === CHAIN_TYPES.SOLANA) {
      return (
        <div className={`connect-wallet ${className}`}>
          <SolanaWalletButton onBack={() => setSelectedChainType(null)} />
        </div>
      );
    }
    // EVM connected - fall through to RainbowKit UI below
  }

  // If not connected and no chain type selected, show selector
  if (!isConnected && !selectedChainType) {
    return (
      <div className={`connect-wallet ${className}`}>
        <ChainTypeSelector onSelect={setSelectedChainType} />
      </div>
    );
  }

  // If Solana selected (but not yet connected)
  if (selectedChainType === 'solana') {
    return (
      <div className={`connect-wallet ${className}`}>
        <SolanaWalletButton onBack={() => setSelectedChainType(null)} />
      </div>
    );
  }

  // EVM flow (selected or already connected)
  return (
    <div className={`connect-wallet ${className}`}>
      <ConnectButton.Custom>
        {({
          account,
          chain,
          openAccountModal,
          openChainModal,
          openConnectModal,
          mounted,
        }) => {
          const ready = mounted;
          const connected = ready && account && chain;

          return (
            <div
              {...(!ready && {
                'aria-hidden': true,
                style: {
                  opacity: 0,
                  pointerEvents: 'none',
                  userSelect: 'none',
                },
              })}
            >
              {(() => {
                if (!connected) {
                  return (
                    <div className="connect-wallet-evm-flow">
                      <button
                        onClick={openConnectModal}
                        type="button"
                        className="connect-wallet-btn"
                      >
                        Connect EVM Wallet
                      </button>
                      {!isConnected && (
                        <button
                          className="connect-wallet-back-btn"
                          onClick={() => setSelectedChainType(null)}
                        >
                          Back to network selection
                        </button>
                      )}
                    </div>
                  );
                }

                if (chain.unsupported) {
                  return (
                    <button
                      onClick={openChainModal}
                      type="button"
                      className="connect-wallet-btn wrong-network"
                    >
                      Wrong network
                    </button>
                  );
                }

                if (isAuthenticating) {
                  return (
                    <button
                      type="button"
                      className="connect-wallet-btn authenticating"
                      disabled
                    >
                      Signing in...
                    </button>
                  );
                }

                if (!isAuthenticated) {
                  return (
                    <div className="connect-wallet-auth">
                      <button
                        onClick={authenticate}
                        type="button"
                        className="connect-wallet-btn"
                      >
                        Sign In
                      </button>
                      {authError && (
                        <span className="connect-wallet-error">{authError}</span>
                      )}
                    </div>
                  );
                }

                return (
                  <div className="connect-wallet-connected">
                    <button
                      onClick={openChainModal}
                      type="button"
                      className="connect-wallet-chain"
                    >
                      {chain.hasIcon && (
                        <div className="connect-wallet-chain-icon">
                          {chain.iconUrl && (
                            <img
                              alt={chain.name ?? 'Chain icon'}
                              src={chain.iconUrl}
                              style={{ width: 16, height: 16 }}
                            />
                          )}
                        </div>
                      )}
                      {chain.name}
                    </button>

                    <button
                      onClick={openAccountModal}
                      type="button"
                      className="connect-wallet-account"
                    >
                      {account.displayName}
                      {account.displayBalance
                        ? ` (${account.displayBalance})`
                        : ''}
                    </button>

                    <button
                      onClick={logout}
                      type="button"
                      className="connect-wallet-disconnect"
                    >
                      Disconnect
                    </button>
                  </div>
                );
              })()}
            </div>
          );
        }}
      </ConnectButton.Custom>
    </div>
  );
}

export function WalletStatus() {
  const { address, isConnected, chainType } = useUnifiedWallet();
  const { isAuthenticated, logout } = useAuth();

  if (!isConnected || !isAuthenticated) {
    return null;
  }

  const shortAddress = address
    ? `${address.slice(0, 6)}...${address.slice(-4)}`
    : '';

  const chainLabel = chainType === CHAIN_TYPES.SOLANA ? 'Solana' : 'EVM';

  return (
    <div className="wallet-status">
      <span className="wallet-chain-badge">{chainLabel}</span>
      <span className="wallet-address">{shortAddress}</span>
      <button onClick={logout} className="wallet-logout-btn">
        Disconnect
      </button>
    </div>
  );
}
