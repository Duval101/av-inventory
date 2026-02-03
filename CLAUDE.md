# CLAUDE.md - AV Inventory Project

This file provides guidance to Claude Code when working with this repository. **Update this file as you learn new information to preserve knowledge across sessions.**

## Project Overview

AV Inventory (avinventory.com) is a web-based asset management application for tracking audiovisual equipment. It features a modern React frontend with Web3 wallet integration and cryptocurrency-based subscription payments.

**Key Features:**
- Web3 wallet authentication (Sign-in with Ethereum AND Solana)
- Full CRUD operations for AV equipment management
- Cryptocurrency subscription payments (ETH, USDC, SOL, USDC-SPL)
- Multi-network support (Ethereum, Polygon, Arbitrum, Solana)

## Architecture

### Frontend Only Repository
This repository contains only the frontend. The backend API is hosted separately.

**Tech Stack:**
- React 19.2.0 with Vite 7.2.2
- React Router DOM 7.13.0 (client-side routing)
- Wagmi 2.19.5 + Viem 2.45.1 (EVM/Ethereum hooks)
- RainbowKit 2.2.10 (EVM wallet connection UI)
- Solana Wallet Adapter (Solana wallet integration)
- TanStack React Query 5.90.20 (data fetching)

### Provider Hierarchy

```
SolanaProviders (ConnectionProvider + WalletProvider + WalletModalProvider)
  └── WagmiProvider (EVM config)
        └── QueryClientProvider (TanStack React Query)
              └── RainbowKitProvider (EVM wallet UI)
                    └── WalletContextProvider (unified wallet abstraction)
                          └── Router
                                └── AuthProvider
                                      └── Routes
```

### Project Structure

```
av-inventory/
├── src/
│   ├── main.jsx                    # React entry point
│   ├── App.jsx                     # Root component with provider hierarchy
│   ├── App.css                     # App styles
│   ├── index.css                   # Global styles
│   ├── config/
│   │   ├── wallet.js               # EVM wallet config + unified chain types
│   │   └── solana.js               # Solana network config + wallet adapters
│   ├── providers/
│   │   └── SolanaProviders.jsx     # Solana provider wrapper
│   ├── contexts/
│   │   ├── AuthContext.jsx         # Multi-chain authentication (EVM + Solana)
│   │   └── WalletContext.jsx       # Unified wallet abstraction layer
│   ├── pages/
│   │   ├── AVInventory.jsx         # Landing/home page
│   │   ├── AVInventory.css         # Landing page styles
│   │   ├── AVInventoryApp.jsx      # Main inventory app (protected)
│   │   └── AVInventoryApp.css      # Inventory app styles
│   └── components/
│       ├── ConnectWallet.jsx       # Multi-chain wallet connection
│       ├── ConnectWallet.css
│       ├── ChainTypeSelector.jsx   # EVM vs Solana selection UI
│       ├── ChainTypeSelector.css
│       ├── SolanaWalletButton.jsx  # Solana-specific wallet button
│       ├── SolanaWalletButton.css
│       ├── PaymentModal.jsx        # Multi-chain payment modal
│       ├── PaymentModal.css
│       ├── SubscriptionStatus.jsx  # Subscription display
│       ├── SubscriptionStatus.css
│       └── ProtectedRoute.jsx      # Route protection
├── public/                         # Static assets
├── dist/                           # Production build
├── package.json
├── vite.config.js
├── eslint.config.js
└── index.html
```

## Development Commands

```bash
# Install dependencies
npm install

# Start dev server (http://localhost:5173)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run linter
npm run lint
```

## Environment Variables

```bash
# Required for EVM wallets
VITE_WALLETCONNECT_PROJECT_ID=<your-walletconnect-project-id>

# Optional: Custom Solana RPC (defaults to public mainnet)
VITE_SOLANA_RPC_URL=https://api.mainnet-beta.solana.com
```

Get WalletConnect Project ID from: https://cloud.walletconnect.com

## Routes

| Path | Component | Protected | Description |
|------|-----------|-----------|-------------|
| `/` | AVInventory.jsx | No | Landing page with features, pricing |
| `/app` | AVInventoryApp.jsx | Yes | Main inventory management app |

## Key Components

### WalletContext.jsx (NEW)
Unified wallet abstraction layer that provides:
- `address` - Current wallet address (hex for EVM, base58 for Solana)
- `isConnected` - Boolean connection state
- `chainType` - 'evm' or 'solana'
- `networkId` - Chain ID for EVM or 'solana' for Solana
- `evm` - EVM-specific state (address, chainId, isConnected)
- `solana` - Solana-specific state (publicKey, signMessage, disconnect, connection)

### AuthContext.jsx
Manages multi-chain wallet authentication:
1. Fetch nonce from backend (includes chainType)
2. Sign message with wallet:
   - EVM: ECDSA signature via Wagmi's `signMessageAsync`
   - Solana: Ed25519 signature via wallet adapter's `signMessage`
3. Verify signature on server (sends chainType for correct verification)
4. Receive and store JWT token

Stores token in localStorage. Handles logout and token expiration for both chain types.

### ChainTypeSelector.jsx (NEW)
UI component for choosing between EVM and Solana wallets:
- Two-button selector with icons
- Shows supported wallets for each chain type
- Used in ConnectWallet when no wallet is connected

### SolanaWalletButton.jsx (NEW)
Solana-specific wallet connection component:
- Wraps `WalletMultiButton` from Solana wallet adapter
- Handles auto-authentication on connect
- Shows connected address and disconnect button
- Styled to match existing dark theme

### ConnectWallet.jsx
Multi-chain wallet connection flow:
1. If not connected: Show ChainTypeSelector
2. If EVM selected: Show RainbowKit ConnectButton
3. If Solana selected: Show SolanaWalletButton
4. If connected: Show appropriate connected state based on chainType

### PaymentModal.jsx
Multi-chain subscription payment:
- Detects connected chain type automatically
- EVM: ETH, MATIC, or USDC on Ethereum/Polygon/Arbitrum
- Solana: SOL or USDC-SPL on Solana mainnet
- Shows USDC-SPL token mint address when paying with Solana USDC
- Transaction hash input adapts label (hash vs signature)

### ProtectedRoute.jsx
Wraps routes requiring authentication. Works with both EVM and Solana auth.

## API Endpoints

**Base URL:**
- Development: `http://localhost:3001/api`
- Production: `https://[domain]/api`

### Authentication
```
POST /api/wallet/nonce      # Get nonce for signing (accepts chainType)
POST /api/wallet/verify     # Verify signature, get JWT (accepts chainType)
GET  /api/wallet/me         # Get current user (requires auth)
```

**Note:** Backend must handle both EVM (ECDSA) and Solana (Ed25519) signature verification.

### Devices (all require auth)
```
GET    /api/devices         # List devices (supports ?search, ?status, ?type)
POST   /api/devices         # Create device
PUT    /api/devices/:id     # Update device
DELETE /api/devices/:id     # Delete device
```

### Subscriptions
```
GET  /api/subscriptions/plans          # Get plans & payment wallets (EVM + Solana)
POST /api/subscriptions/create         # Create subscription (accepts chainType)
POST /api/subscriptions/verify-payment # Verify tx (accepts chainType for chain-specific verification)
```

**Note:** Backend should return `solanaPaymentWallet` in plans endpoint for Solana payments.

## Data Models

### Device
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| id | int | auto | Unique identifier |
| name | string | yes | Device name |
| type | string | yes | Projector, Display, Camera, Microphone, Speaker, Mixer, Amplifier, Switcher, Recorder, Laptop, Tablet, Cable, Accessory, Other |
| serial_number | string | no | Manufacturer serial |
| asset_tag | string | no | Internal asset tag |
| manufacturer | string | no | Equipment manufacturer |
| model | string | no | Model number |
| location | string | no | Current location |
| status | string | yes | available, in-use, maintenance, retired, missing |
| notes | string | no | Additional notes |

### Subscription
| Field | Type | Description |
|-------|------|-------------|
| plan | string | starter, professional, enterprise |
| status | string | active, pending, expired |
| expires_at | timestamp | Expiration date |
| network | string | ethereum, polygon, arbitrum, solana |
| chainType | string | evm, solana |
| amount | number | Price in USD |

## Supported Networks & Tokens

### EVM Networks
- Ethereum (mainnet, chain ID: 1) - ETH, USDC
- Polygon (chain ID: 137) - MATIC, USDC
- Arbitrum (chain ID: 42161) - ETH, USDC

### Solana Network
- Solana Mainnet - SOL, USDC-SPL
- USDC-SPL Token Mint: `EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v`

## Wallet Integration

### EVM (via Wagmi + RainbowKit)
- MetaMask, Rainbow, Coinbase Wallet, WalletConnect, etc.
- ECDSA signatures for authentication
- Chain switching supported

### Solana (via Solana Wallet Adapter)
- Phantom, Solflare, Backpack, Ledger, Torus
- Ed25519 signatures for authentication
- Signatures encoded as base64 for transmission

## UI/Design Notes

- Dark theme with blue accent (#3b82f6)
- Solana gradient: #9945ff to #14f195
- Responsive/mobile-friendly layout
- Animated wave grid canvas on landing page
- Modal-based forms
- Status color coding:
  - Available: green
  - In-use: blue
  - Maintenance: yellow
  - Retired: gray
  - Missing: red

## Security

- JWT token-based authorization (Bearer token header)
- Nonce-based wallet signature authentication
- EVM: ECDSA (secp256k1) signature verification
- Solana: Ed25519 signature verification
- Protected routes require valid authentication
- Wallet address consistency validation (handles both hex and base58)

## Backend Requirements (for Solana support)

The backend (separate repo) needs:
1. **Ed25519 signature verification** - Use `@solana/web3.js` or `tweetnacl`
2. **Solana RPC queries** - For payment verification
3. **chainType field** - In wallet/subscription APIs
4. **Base58 address handling** - Alongside hex addresses
5. **Solana payment wallet** - Return in /api/subscriptions/plans

## Important Notes

- Backend is hosted separately (not in this repo)
- All device management requires authentication
- API URL is determined by hostname (localhost vs production)
- ESLint allows unused capitalized variables (component names)
- Solana wallet adapter CSS is imported in SolanaProviders.jsx

---

## Session Notes

*Add learnings from each session below to preserve knowledge:*

### Session Log
- **2026-02-03**: Initial CLAUDE.md created with full project documentation
- **2026-02-03**: Added Solana blockchain support
  - Installed @solana/wallet-adapter-* packages
  - Created SolanaProviders, WalletContext, ChainTypeSelector, SolanaWalletButton
  - Updated AuthContext for multi-chain signatures (ECDSA + Ed25519)
  - Updated ConnectWallet with chain type selection flow
  - Updated PaymentModal for SOL and USDC-SPL payments
  - Updated wallet.js with CHAIN_TYPES and ALL_NETWORKS registry
