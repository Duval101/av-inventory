import { useState, useEffect } from 'react';
import { useChainId, useSwitchChain } from 'wagmi';
import { ConnectWallet } from './ConnectWallet';
import { useAuth, API_URL } from '../contexts/AuthContext';
import { useUnifiedWallet } from '../contexts/WalletContext';
import { NETWORK_API_NAMES, NETWORK_NAMES, CHAIN_TYPES, ALL_NETWORKS } from '../config/wallet';
import { USDC_MINT_ADDRESS } from '../config/solana';
import './PaymentModal.css';

const PLANS = {
  starter: {
    name: 'Starter',
    priceUsd: 49,
    features: ['Up to 2,000 items', 'Basic reporting', 'Email support', 'Mobile access']
  },
  professional: {
    name: 'Professional',
    priceUsd: 149,
    features: ['Up to 2,000 items per site', 'Advanced analytics', 'Priority support', 'API access', 'Multiple locations']
  }
};

const SUPPORTED_EVM_CHAIN_IDS = [1, 137, 42161];

// Get available tokens for a network
function getTokensForNetwork(networkId, chainType) {
  if (chainType === CHAIN_TYPES.SOLANA) {
    return ['SOL', 'USDC'];
  }
  // EVM networks
  const network = ALL_NETWORKS[networkId];
  return network?.tokens || ['ETH', 'USDC'];
}

export function PaymentModal({ plan, onClose }) {
  // EVM-specific state (for chain switching)
  const evmChainId = useChainId();
  const { switchChain } = useSwitchChain();

  // Unified wallet state
  const { isConnected, address, chainType, networkId } = useUnifiedWallet();
  const { token, isAuthenticated, authenticate, setSubscription } = useAuth();

  const [step, setStep] = useState('select'); // select, payment, verify, success
  const [selectedToken, setSelectedToken] = useState(null); // Will be set based on network
  const [paymentWallet, setPaymentWallet] = useState('');
  const [solanaPaymentWallet, setSolanaPaymentWallet] = useState('');
  const [subscriptionId, setSubscriptionId] = useState(null);
  const [txHash, setTxHash] = useState('');
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const planData = PLANS[plan];

  // Determine network info based on chain type
  const isSolana = chainType === CHAIN_TYPES.SOLANA;
  const networkName = isSolana ? 'Solana' : (NETWORK_NAMES[evmChainId] || 'Unknown');
  const isSupported = isSolana || SUPPORTED_EVM_CHAIN_IDS.includes(evmChainId);
  const availableTokens = getTokensForNetwork(networkId, chainType);

  // Set default token when network changes
  useEffect(() => {
    if (availableTokens.length > 0 && !selectedToken) {
      setSelectedToken(availableTokens[0]);
    }
  }, [availableTokens, selectedToken]);

  // Fetch payment wallet addresses on mount
  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const response = await fetch(`${API_URL}/subscriptions/plans`);
        const data = await response.json();
        setPaymentWallet(data.paymentWallet);
        // Backend should also return a Solana payment wallet
        if (data.solanaPaymentWallet) {
          setSolanaPaymentWallet(data.solanaPaymentWallet);
        }
      } catch (err) {
        console.error('Failed to fetch plans:', err);
      }
    };
    fetchPlans();
  }, []);

  const handleCreateSubscription = async () => {
    if (!isAuthenticated) {
      const success = await authenticate();
      if (!success) {
        setError('Please sign in with your wallet first');
        return;
      }
    }

    setIsLoading(true);
    setError(null);

    try {
      const networkApiName = isSolana ? 'solana' : NETWORK_API_NAMES[evmChainId];
      if (!networkApiName) {
        throw new Error('Please switch to a supported network');
      }

      const response = await fetch(`${API_URL}/subscriptions/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          plan,
          network: networkApiName,
          token: selectedToken,
          chainType: chainType
        })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to create subscription');
      }

      const data = await response.json();
      setSubscriptionId(data.subscriptionId);
      setStep('payment');
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyPayment = async () => {
    if (!txHash.trim()) {
      setError('Please enter the transaction hash/signature');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const networkApiName = isSolana ? 'solana' : NETWORK_API_NAMES[evmChainId];

      const response = await fetch(`${API_URL}/subscriptions/verify-payment`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          subscriptionId,
          txHash: txHash.trim(),
          network: networkApiName,
          chainType: chainType
        })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to verify payment');
      }

      const data = await response.json();
      setSubscription(data.subscription);
      setStep('success');
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
  };

  if (!planData) {
    return null;
  }

  // Get the appropriate payment wallet address
  const activePaymentWallet = isSolana ? (solanaPaymentWallet || paymentWallet) : paymentWallet;
  const shortAddress = address
    ? `${address.slice(0, 6)}...${address.slice(-4)}`
    : '';

  return (
    <div className="payment-modal-overlay" onClick={onClose}>
      <div className="payment-modal" onClick={(e) => e.stopPropagation()}>
        <button className="payment-modal-close" onClick={onClose}>&times;</button>

        <div className="payment-modal-header">
          <h2>Subscribe to {planData.name}</h2>
          <p className="payment-modal-price">${planData.priceUsd}/month</p>
        </div>

        {!isConnected ? (
          <div className="payment-modal-connect">
            <p>Connect your wallet to continue</p>
            <ConnectWallet />
          </div>
        ) : !isSupported ? (
          <div className="payment-modal-network">
            <p>Please switch to a supported network</p>
            <div className="payment-modal-network-buttons">
              <button onClick={() => switchChain({ chainId: 1 })}>Ethereum</button>
              <button onClick={() => switchChain({ chainId: 137 })}>Polygon</button>
              <button onClick={() => switchChain({ chainId: 42161 })}>Arbitrum</button>
            </div>
            <p className="payment-modal-network-hint">
              Or disconnect and connect with a Solana wallet
            </p>
          </div>
        ) : step === 'select' ? (
          <div className="payment-modal-select">
            <div className="payment-modal-network-info">
              <span className="network-label">Network:</span>
              <span className={`network-value ${isSolana ? 'solana' : 'evm'}`}>
                {networkName}
                {isSolana && <span className="network-badge">Solana</span>}
              </span>
            </div>

            <div className="payment-modal-token-select">
              <label>Select payment token:</label>
              <div className="token-buttons">
                {availableTokens.map((tokenOption) => (
                  <button
                    key={tokenOption}
                    className={selectedToken === tokenOption ? 'active' : ''}
                    onClick={() => setSelectedToken(tokenOption)}
                  >
                    {tokenOption}
                  </button>
                ))}
              </div>
            </div>

            <div className="payment-modal-features">
              <h4>Included:</h4>
              <ul>
                {planData.features.map((feature, i) => (
                  <li key={i}>{feature}</li>
                ))}
              </ul>
            </div>

            {error && <p className="payment-modal-error">{error}</p>}

            <button
              className="payment-modal-btn primary"
              onClick={handleCreateSubscription}
              disabled={isLoading}
            >
              {isLoading ? 'Processing...' : 'Continue to Payment'}
            </button>
          </div>
        ) : step === 'payment' ? (
          <div className="payment-modal-payment">
            <div className="payment-instructions">
              <h3>Send Payment</h3>
              <p>Send <strong>${planData.priceUsd}</strong> worth of <strong>{selectedToken}</strong> to:</p>

              <div className="payment-address">
                <code>{activePaymentWallet}</code>
                <button onClick={() => copyToClipboard(activePaymentWallet)} className="copy-btn">
                  Copy
                </button>
              </div>

              <div className="payment-details">
                <p><strong>Network:</strong> {networkName}</p>
                <p><strong>Token:</strong> {selectedToken}</p>
                <p><strong>Amount:</strong> ${planData.priceUsd} USD equivalent</p>
              </div>

              {isSolana && selectedToken === 'USDC' && (
                <div className="payment-spl-notice">
                  <strong>USDC-SPL Token:</strong>
                  <code className="token-mint">{USDC_MINT_ADDRESS}</code>
                  <small>Make sure you're sending USDC-SPL (native Solana USDC)</small>
                </div>
              )}

              <div className="payment-warning">
                <strong>Important:</strong> Make sure to send from wallet: {shortAddress}
              </div>
            </div>

            <div className="payment-verify">
              <h4>After sending, enter your {isSolana ? 'transaction signature' : 'transaction hash'}:</h4>
              <input
                type="text"
                placeholder={isSolana ? 'Transaction signature...' : '0x...'}
                value={txHash}
                onChange={(e) => setTxHash(e.target.value)}
                className="tx-hash-input"
              />

              {error && <p className="payment-modal-error">{error}</p>}

              <button
                className="payment-modal-btn primary"
                onClick={handleVerifyPayment}
                disabled={isLoading || !txHash.trim()}
              >
                {isLoading ? 'Verifying...' : "I've Paid - Verify Transaction"}
              </button>

              <button
                className="payment-modal-btn secondary"
                onClick={() => setStep('select')}
                disabled={isLoading}
              >
                Back
              </button>
            </div>
          </div>
        ) : step === 'success' ? (
          <div className="payment-modal-success">
            <div className="success-icon">&#10003;</div>
            <h3>Payment Verified!</h3>
            <p>Your {planData.name} subscription is now active.</p>
            <button className="payment-modal-btn primary" onClick={onClose}>
              Start Using AV Inventory
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
