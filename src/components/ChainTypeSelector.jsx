import './ChainTypeSelector.css';

export function ChainTypeSelector({ onSelect, className = '' }) {
  return (
    <div className={`chain-type-selector ${className}`}>
      <h3 className="chain-type-title">Choose Network Type</h3>
      <div className="chain-type-options">
        <button
          className="chain-type-option evm"
          onClick={() => onSelect('evm')}
        >
          <div className="chain-type-icons">
            <span className="chain-icon eth">ETH</span>
            <span className="chain-icon matic">MATIC</span>
            <span className="chain-icon arb">ARB</span>
          </div>
          <span className="chain-type-name">EVM Networks</span>
          <span className="chain-type-desc">Ethereum, Polygon, Arbitrum</span>
          <span className="chain-type-wallets">MetaMask, Rainbow, Coinbase...</span>
        </button>

        <button
          className="chain-type-option solana"
          onClick={() => onSelect('solana')}
        >
          <div className="chain-type-icons">
            <span className="chain-icon sol">SOL</span>
          </div>
          <span className="chain-type-name">Solana</span>
          <span className="chain-type-desc">Fast, low-cost transactions</span>
          <span className="chain-type-wallets">Phantom, Solflare, Backpack...</span>
        </button>
      </div>
    </div>
  );
}
