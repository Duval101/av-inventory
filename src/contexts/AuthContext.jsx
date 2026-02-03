import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useSignMessage, useDisconnect } from 'wagmi';
import { useUnifiedWallet } from './WalletContext';
import { CHAIN_TYPES } from '../config/wallet';

const AuthContext = createContext(null);

export const API_URL = (() => {
  const host = window.location.hostname;
  const protocol = window.location.protocol;
  if (host === 'localhost' || host === '127.0.0.1') {
    return `${protocol}//${host}:3001/api`;
  }
  return `${protocol}//${host}/api`;
})();

export function AuthProvider({ children }) {
  // Unified wallet state (works for both EVM and Solana)
  const { address, isConnected, chainType, solana } = useUnifiedWallet();

  // EVM-specific hooks
  const { signMessageAsync: evmSignMessage } = useSignMessage();
  const { disconnect: evmDisconnect } = useDisconnect();

  const [token, setToken] = useState(() => localStorage.getItem('wallet_token'));
  const [user, setUser] = useState(null);
  const [subscription, setSubscription] = useState(null);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [authError, setAuthError] = useState(null);

  // Check if user is authenticated with a wallet
  // Requires: token + user data + wallet actually connected
  const isAuthenticated = !!token && !!user && isConnected;

  // Fetch current user data
  const fetchUser = useCallback(async () => {
    if (!token) return;

    try {
      const response = await fetch(`${API_URL}/wallet/me`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        if (response.status === 401) {
          // Token expired or invalid - clear auth state directly
          localStorage.removeItem('wallet_token');
          setToken(null);
          setUser(null);
          setSubscription(null);
          return;
        }
        throw new Error('Failed to fetch user');
      }

      const data = await response.json();
      setUser(data.user);
      setSubscription(data.subscription);
    } catch (error) {
      console.error('Error fetching user:', error);
    }
  }, [token]);

  // Authenticate with wallet signature (supports both EVM and Solana)
  const authenticate = useCallback(async () => {
    if (!address || !isConnected || !chainType) {
      setAuthError('Wallet not connected');
      return false;
    }

    setIsAuthenticating(true);
    setAuthError(null);

    try {
      // Step 1: Get nonce from server (include chainType for backend awareness)
      const nonceResponse = await fetch(`${API_URL}/wallet/nonce`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          walletAddress: address,
          chainType: chainType
        })
      });

      if (!nonceResponse.ok) {
        throw new Error('Failed to get nonce');
      }

      const { nonce } = await nonceResponse.json();

      // Step 2: Sign message with wallet (different methods for EVM vs Solana)
      const message = `Sign this message to authenticate with AV Inventory.\n\nNonce: ${nonce}`;
      let signature;

      if (chainType === CHAIN_TYPES.SOLANA) {
        // Solana: Ed25519 signature
        if (!solana.signMessage) {
          throw new Error('Solana wallet does not support message signing');
        }
        const encodedMessage = new TextEncoder().encode(message);
        const signatureBytes = await solana.signMessage(encodedMessage);
        // Convert Uint8Array to base64 for transmission
        signature = btoa(String.fromCharCode(...signatureBytes));
      } else {
        // EVM: ECDSA signature via Wagmi
        signature = await evmSignMessage({ message });
      }

      // Step 3: Verify signature on server (include chainType for correct verification)
      const verifyResponse = await fetch(`${API_URL}/wallet/verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          walletAddress: address,
          signature,
          chainType: chainType
        })
      });

      if (!verifyResponse.ok) {
        const error = await verifyResponse.json();
        throw new Error(error.error || 'Verification failed');
      }

      const { token: newToken, user: userData } = await verifyResponse.json();

      // Save token and user
      localStorage.setItem('wallet_token', newToken);
      setToken(newToken);
      setUser(userData);

      // Fetch full user data including subscription
      await fetchUser();

      return true;
    } catch (error) {
      console.error('Authentication error:', error);
      setAuthError(error.message || 'Authentication failed');
      return false;
    } finally {
      setIsAuthenticating(false);
    }
  }, [address, isConnected, chainType, solana, evmSignMessage, fetchUser]);

  // Logout - handles both EVM and Solana disconnection
  const logout = useCallback(() => {
    // Clear auth state first
    localStorage.removeItem('wallet_token');
    setToken(null);
    setUser(null);
    setSubscription(null);

    // Disconnect both wallet types to ensure clean state
    // (only one will actually be connected, but calling both is safe)
    try {
      if (solana.disconnect) {
        solana.disconnect();
      }
    } catch (e) {
      console.log('Solana disconnect:', e);
    }

    try {
      evmDisconnect();
    } catch (e) {
      console.log('EVM disconnect:', e);
    }
  }, [solana, evmDisconnect]);

  // Fetch user on token change
  useEffect(() => {
    if (token) {
      fetchUser();
    }
  }, [token, fetchUser]);

  // Clear auth state when wallet disconnects externally
  useEffect(() => {
    if (!isConnected && token) {
      // Wallet disconnected from wallet app - clear auth state
      localStorage.removeItem('wallet_token');
      setToken(null);
      setUser(null);
      setSubscription(null);
    }
  }, [isConnected, token]);

  // Check if stored wallet address matches connected address
  useEffect(() => {
    if (user && address) {
      // Compare addresses (handle both hex and base58 formats)
      const storedAddress = user.walletAddress;
      const connectedAddress = address;

      // Normalize comparison based on chain type
      let addressesMatch = false;
      if (chainType === CHAIN_TYPES.SOLANA) {
        // Solana addresses are case-sensitive (base58)
        addressesMatch = storedAddress === connectedAddress;
      } else {
        // EVM addresses are case-insensitive (hex)
        addressesMatch = storedAddress.toLowerCase() === connectedAddress.toLowerCase();
      }

      if (!addressesMatch) {
        // Different wallet connected, clear auth
        logout();
      }
    }
  }, [user, address, chainType, logout]);

  const value = {
    token,
    user,
    subscription,
    isAuthenticated,
    isAuthenticating,
    authError,
    authenticate,
    logout,
    fetchUser,
    setSubscription,
    chainType, // Expose chain type for components that need it
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
