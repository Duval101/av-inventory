import { createContext, useContext, useMemo } from 'react';
import { useWallet as useSolanaWallet, useConnection } from '@solana/wallet-adapter-react';

const WalletContext = createContext(null);

export function WalletContextProvider({ children }) {
  // Solana state from Wallet Adapter
  const {
    publicKey: solanaPublicKey,
    connected: solanaConnected,
    signMessage: solanaSignMessage,
    disconnect: solanaDisconnect,
    wallet: solanaWallet,
  } = useSolanaWallet();
  const { connection: solanaConnection } = useConnection();

  const value = useMemo(() => {
    // Address in base58 format
    const address = solanaConnected && solanaPublicKey
      ? solanaPublicKey.toBase58()
      : null;

    return {
      // Unified state
      address,
      isConnected: solanaConnected,
      chainType: solanaConnected ? 'solana' : null,
      networkId: solanaConnected ? 'solana' : null,

      // Solana-specific
      solana: {
        publicKey: solanaPublicKey,
        isConnected: solanaConnected,
        signMessage: solanaSignMessage,
        disconnect: solanaDisconnect,
        connection: solanaConnection,
        wallet: solanaWallet,
      },
    };
  }, [
    solanaPublicKey,
    solanaConnected,
    solanaSignMessage,
    solanaDisconnect,
    solanaConnection,
    solanaWallet,
  ]);

  return (
    <WalletContext.Provider value={value}>
      {children}
    </WalletContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useUnifiedWallet() {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error('useUnifiedWallet must be used within WalletContextProvider');
  }
  return context;
}
