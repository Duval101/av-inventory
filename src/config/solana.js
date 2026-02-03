import { WalletAdapterNetwork } from '@solana/wallet-adapter-base';
import { clusterApiUrl } from '@solana/web3.js';
import {
  PhantomWalletAdapter,
  SolflareWalletAdapter,
  LedgerWalletAdapter,
  TorusWalletAdapter,
} from '@solana/wallet-adapter-wallets';

// Network configuration
export const SOLANA_NETWORK = WalletAdapterNetwork.Mainnet;
export const SOLANA_RPC_ENDPOINT =
  import.meta.env.VITE_SOLANA_RPC_URL || clusterApiUrl(SOLANA_NETWORK);

// Wallet adapters - initialized lazily
export const getSolanaWallets = () => [
  new PhantomWalletAdapter(),
  new SolflareWalletAdapter(),
  new LedgerWalletAdapter(),
  new TorusWalletAdapter(),
];

// USDC SPL Token Mint Address (Mainnet)
export const USDC_MINT_ADDRESS = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';
export const USDC_DECIMALS = 6;

// Solana network info for unified registry
export const SOLANA_NETWORK_INFO = {
  id: 'solana',
  name: 'Solana',
  chainType: 'solana',
  apiName: 'solana',
  nativeToken: 'SOL',
  tokens: ['SOL', 'USDC'],
};
