import { useState, useEffect } from 'react';
import { ConnectWallet } from './ConnectWallet';
import { useAuth, API_URL } from '../contexts/AuthContext';
import { useUnifiedWallet } from '../contexts/WalletContext';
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

const AVAILABLE_TOKENS = ['SOL', 'USDC'];

export function PaymentModal({ plan, onClose }) {
  // Unified wallet state
  const { isConnected, address } = useUnifiedWallet();
  const { token, isAuthenticated, authenticate, setSubscription } = useAuth();

  const [step, setStep] = useState('select'); // select, payment, verify, success
  const [selectedToken, setSelectedToken] = useState('SOL');
  const [solanaPaymentWallet, setSolanaPaymentWallet] = useState('');
  const [subscriptionId, setSubscriptionId] = useState(null);
  const [txHash, setTxHash] = useState('');
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const planData = PLANS[plan];

  // Fetch payment wallet address on mount
  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const response = await fetch(`${API_URL}/subscriptions/plans`);
        const data = await response.json();
        if (data.solanaPaymentWallet) {
          setSolanaPaymentWallet(data.solanaPaymentWallet);
        } else if (data.paymentWallet) {
          setSolanaPaymentWallet(data.paymentWallet);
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
      const response = await fetch(`${API_URL}/subscriptions/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          plan,
          network: 'solana',
          token: selectedToken,
          chainType: 'solana'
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
      setError('Please enter the transaction signature');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_URL}/subscriptions/verify-payment`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          subscriptionId,
          txHash: txHash.trim(),
          network: 'solana',
          chainType: 'solana'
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
        ) : step === 'select' ? (
          <div className="payment-modal-select">
            <div className="payment-modal-network-info">
              <span className="network-label">Network:</span>
              <span className="network-value solana">
                Solana
                <span className="network-badge">Solana</span>
              </span>
            </div>

            <div className="payment-modal-token-select">
              <label>Select payment token:</label>
              <div className="token-buttons">
                {AVAILABLE_TOKENS.map((tokenOption) => (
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
                <code>{solanaPaymentWallet}</code>
                <button onClick={() => copyToClipboard(solanaPaymentWallet)} className="copy-btn">
                  Copy
                </button>
              </div>

              <div className="payment-details">
                <p><strong>Network:</strong> Solana</p>
                <p><strong>Token:</strong> {selectedToken}</p>
                <p><strong>Amount:</strong> ${planData.priceUsd} USD equivalent</p>
              </div>

              {selectedToken === 'USDC' && (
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
              <h4>After sending, enter your transaction signature:</h4>
              <input
                type="text"
                placeholder="Transaction signature..."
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
