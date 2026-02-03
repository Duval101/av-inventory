import { createContext, useContext, useMemo } from 'react';
import { useAccount as useWagmiAccount, useChainId } from 'wagmi';
import { useWallet as useSolanaWallet, useConnection } from '@solana/wallet-adapter-react';
import { CHAIN_TYPES } from '../config/wallet';

const WalletContext = createContext(null);

export function WalletContextProvider({ children }) {
  // EVM state from Wagmi
  const {
    address: evmAddress,
    isConnected: evmConnected,
  } = useWagmiAccount();
  const evmChainId = useChainId();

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
    // Determine active chain type - Solana takes precedence if both connected
    // (edge case, but we need a deterministic choice)
    let chainType = null;
    if (solanaConnected && solanaPublicKey) {
      chainType = CHAIN_TYPES.SOLANA;
    } else if (evmConnected && evmAddress) {
      chainType = CHAIN_TYPES.EVM;
    }

    // Unified address (base58 for Solana, hex for EVM)
    const address = chainType === CHAIN_TYPES.SOLANA
      ? solanaPublicKey?.toBase58()
      : evmAddress;

    // Unified connected state
    const isConnected = evmConnected || solanaConnected;

    // Network identifier (chain ID for EVM, 'solana' for Solana)
    const networkId = chainType === CHAIN_TYPES.SOLANA
      ? 'solana'
      : evmChainId;

    return {
      // Unified state
      address,
      isConnected,
      chainType,
      networkId,

      // EVM-specific (for components that need direct access)
      evm: {
        address: evmAddress,
        isConnected: evmConnected,
        chainId: evmChainId,
      },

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
    evmAddress,
    evmConnected,
    evmChainId,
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
