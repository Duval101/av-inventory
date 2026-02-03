import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { mainnet, polygon, arbitrum } from 'wagmi/chains';

// WalletConnect Project ID - get yours at https://cloud.walletconnect.com
const projectId = import.meta.env.VITE_WALLETCONNECT_PROJECT_ID || 'YOUR_PROJECT_ID';

export const config = getDefaultConfig({
  appName: 'AV Inventory',
  projectId,
  chains: [mainnet, polygon, arbitrum],
  ssr: false,
});

// Chain type discriminator for multi-chain support
export const CHAIN_TYPES = {
  EVM: 'evm',
  SOLANA: 'solana',
};

// Unified network registry - includes both EVM and Solana
export const ALL_NETWORKS = {
  // EVM Networks (keyed by chain ID)
  1: {
    name: 'Ethereum',
    chainType: CHAIN_TYPES.EVM,
    apiName: 'ethereum',
    tokens: ['ETH', 'USDC'],
  },
  137: {
    name: 'Polygon',
    chainType: CHAIN_TYPES.EVM,
    apiName: 'polygon',
    tokens: ['MATIC', 'USDC'],
  },
  42161: {
    name: 'Arbitrum',
    chainType: CHAIN_TYPES.EVM,
    apiName: 'arbitrum',
    tokens: ['ETH', 'USDC'],
  },
  // Solana (keyed by string since no numeric chain ID)
  solana: {
    name: 'Solana',
    chainType: CHAIN_TYPES.SOLANA,
    apiName: 'solana',
    tokens: ['SOL', 'USDC'],
  },
};

// Network display names (legacy - kept for backwards compatibility)
export const NETWORK_NAMES = {
  1: 'Ethereum',
  137: 'Polygon',
  42161: 'Arbitrum',
  solana: 'Solana',
};

// Network to API name mapping (legacy - kept for backwards compatibility)
export const NETWORK_API_NAMES = {
  1: 'ethereum',
  137: 'polygon',
  42161: 'arbitrum',
  solana: 'solana',
};

// Supported EVM chains for payments
export const SUPPORTED_CHAINS = [mainnet, polygon, arbitrum];

// All supported chain IDs (EVM numeric + Solana string)
export const SUPPORTED_CHAIN_IDS = [1, 137, 42161, 'solana'];
