# CLAUDE.md - AV Inventory Project

This file provides guidance to Claude Code when working with this repository. **Update this file as you learn new information to preserve knowledge across sessions.**

## Project Overview

AV Inventory (avinventory.com) is a web-based asset management application for tracking audiovisual equipment. It features a modern React frontend with Solana wallet integration and cryptocurrency-based subscription payments.

**Key Features:**
- Web3 wallet authentication (Sign-in with Solana)
- Full CRUD operations for AV equipment management
- Cryptocurrency subscription payments (SOL, USDC-SPL)
- Solana network support

## Architecture

### Frontend Only Repository
This repository contains only the frontend. The backend API is hosted separately.

**Tech Stack:**
- React 19.2.0 with Vite 7.2.2
- React Router DOM 7.13.0 (client-side routing)
- Solana Wallet Adapter (Solana wallet integration)

### Provider Hierarchy

```
SolanaProviders (ConnectionProvider + WalletProvider + WalletModalProvider)
  └── WalletContextProvider (wallet state abstraction)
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
│   │   ├── wallet.js               # Solana network constants
│   │   └── solana.js               # Solana network config + wallet adapters
│   ├── providers/
│   │   └── SolanaProviders.jsx     # Solana provider wrapper
│   ├── contexts/
│   │   ├── AuthContext.jsx         # Solana authentication
│   │   └── WalletContext.jsx       # Wallet state abstraction
│   ├── pages/
│   │   ├── AVInventory.jsx         # Landing/home page
│   │   ├── AVInventory.css         # Landing page styles
│   │   ├── AVInventoryApp.jsx      # Main inventory app (protected)
│   │   └── AVInventoryApp.css      # Inventory app styles
│   └── components/
│       ├── ConnectWallet.jsx       # Wallet connection wrapper
│       ├── ConnectWallet.css
│       ├── SolanaWalletButton.jsx  # Solana wallet button
│       ├── SolanaWalletButton.css
│       ├── PaymentModal.jsx        # Solana payment modal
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
# Optional: Custom Solana RPC (defaults to public mainnet)
VITE_SOLANA_RPC_URL=https://api.mainnet-beta.solana.com
```

## Routes

| Path | Component | Protected | Description |
|------|-----------|-----------|-------------|
| `/` | AVInventory.jsx | No | Landing page with features, pricing |
| `/app` | AVInventoryApp.jsx | Yes | Main inventory management app |

## Key Components

### WalletContext.jsx
Wallet state abstraction layer that provides:
- `address` - Current wallet address (base58 format)
- `isConnected` - Boolean connection state
- `chainType` - Always 'solana' when connected
- `networkId` - Always 'solana' when connected
- `solana` - Solana-specific state (publicKey, signMessage, disconnect, connection)

### AuthContext.jsx
Manages Solana wallet authentication:
1. Fetch nonce from backend (includes chainType: 'solana')
2. Sign message with wallet (Ed25519 signature via wallet adapter's `signMessage`)
3. Verify signature on server
4. Receive and store JWT token

Stores token in localStorage. Handles logout and token expiration.

### SolanaWalletButton.jsx
Solana wallet connection component:
- Wraps `WalletMultiButton` from Solana wallet adapter
- Handles auto-authentication on connect
- Shows connected address and disconnect button
- Styled to match existing dark theme

### ConnectWallet.jsx
Wallet connection wrapper:
- Renders SolanaWalletButton
- Handles redirect on authentication if `redirectOnAuth` prop is true

### PaymentModal.jsx
Solana subscription payment:
- SOL or USDC-SPL on Solana mainnet
- Shows USDC-SPL token mint address when paying with USDC
- Transaction signature input for verification

### ProtectedRoute.jsx
Wraps routes requiring authentication.

## API Endpoints

**Base URL:**
- Development: `http://localhost:3001/api`
- Production: `https://[domain]/api`

### Authentication
```
POST /api/wallet/nonce      # Get nonce for signing (chainType: 'solana')
POST /api/wallet/verify     # Verify signature, get JWT (chainType: 'solana')
GET  /api/wallet/me         # Get current user (requires auth)
```

### Devices (all require auth)
```
GET    /api/devices         # List devices (supports ?search, ?status, ?type)
POST   /api/devices         # Create device
PUT    /api/devices/:id     # Update device
DELETE /api/devices/:id     # Delete device
```

### Subscriptions
```
GET  /api/subscriptions/plans          # Get plans & payment wallet
POST /api/subscriptions/create         # Create subscription (network: 'solana')
POST /api/subscriptions/verify-payment # Verify tx (network: 'solana')
```

**Note:** Backend should return `solanaPaymentWallet` in plans endpoint.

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
| network | string | solana |
| chainType | string | solana |
| amount | number | Price in USD |

## Supported Network & Tokens

### Solana Network
- Solana Mainnet - SOL, USDC-SPL
- USDC-SPL Token Mint: `EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v`

## Wallet Integration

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
- Solana: Ed25519 signature verification
- Protected routes require valid authentication
- Wallet address consistency validation (base58)

## Backend Requirements

The backend (separate repo) needs:
1. **Ed25519 signature verification** - Use `@solana/web3.js` or `tweetnacl`
2. **Solana RPC queries** - For payment verification
3. **chainType field** - In wallet/subscription APIs (always 'solana')
4. **Base58 address handling** - For Solana addresses
5. **Solana payment wallet** - Return in /api/subscriptions/plans

## Important Notes

- Backend is hosted separately (not in this repo)
- All device management requires authentication
- API URL is determined by hostname (localhost vs production)
- ESLint allows unused capitalized variables (component names)
- Solana wallet adapter CSS is imported in SolanaProviders.jsx

## Production Build Notes

### Memory Requirements
The production build requires significant memory due to Solana wallet adapter dependencies. If build fails with "JavaScript heap out of memory":

```bash
# Increase Node.js memory limit to 4GB
NODE_OPTIONS="--max-old-space-size=4096" npm run build

# Or for CI/CD environments, set environment variable:
export NODE_OPTIONS="--max-old-space-size=4096"
npm run build
```

### Build Warnings (Safe to Ignore)
- `/*#__PURE__*/` annotation warnings from `ox` package - Rollup removes these automatically
- Module externalization warnings for `crypto` and `stream` - Expected for browser builds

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
- **2026-02-03**: Fixed wallet connection cancel loop bug
  - **Problem**: After selecting chain type (EVM/Solana) and canceling wallet connection, UI stayed stuck showing "Connect EVM Wallet" button instead of returning to chain selector
  - **Solution**: Added modal close detection for both wallet types
- **2026-02-05**: Removed EVM wallet support (Ethereum/Polygon/Arbitrum)
  - **Removed packages**: @rainbow-me/rainbowkit, wagmi, viem, @tanstack/react-query
  - **Deleted files**: ChainTypeSelector.jsx, ChainTypeSelector.css
  - **Simplified components**:
    - WalletContext.jsx - Solana-only state
    - AuthContext.jsx - Solana Ed25519 signatures only
    - ConnectWallet.jsx - Renders only SolanaWalletButton
    - PaymentModal.jsx - Solana network only
    - ProtectedRoute.jsx - Uses useUnifiedWallet
    - SolanaWalletButton.jsx - Removed onBack prop
    - App.jsx - Removed WagmiProvider, QueryClientProvider, RainbowKitProvider
    - wallet.js - Minimal Solana constants only
    - ConnectWallet.css - Removed EVM-specific styles
  - **Provider hierarchy simplified**: SolanaProviders -> WalletContextProvider -> Router -> AuthProvider
