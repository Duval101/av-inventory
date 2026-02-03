import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ConnectWallet } from '../components/ConnectWallet';
import { PaymentModal } from '../components/PaymentModal';
import { useAuth } from '../contexts/AuthContext';
import './AVInventory.css';

// Grid wave with particles
function WaveGrid() {
  const canvasRef = useRef(null);
  const particlesRef = useRef([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animationId;
    let time = 0;

    const initParticles = (width, height) => {
      const particles = [];
      const particleCount = 120;

      for (let i = 0; i < particleCount; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          baseX: Math.random() * width,
          baseY: Math.random() * height,
          size: Math.random() * 3 + 1,
          speedX: (Math.random() - 0.5) * 0.15,
          speedY: (Math.random() - 0.5) * 0.1,
          oscillationSpeed: Math.random() * 0.008 + 0.004,
          oscillationAmount: Math.random() * 30 + 10,
          phase: Math.random() * Math.PI * 2,
          alpha: Math.random() * 0.5 + 0.3,
          pulseSpeed: Math.random() * 0.8 + 0.4,
        });
      }
      particlesRef.current = particles;
    };

    const resize = () => {
      canvas.width = canvas.offsetWidth * window.devicePixelRatio;
      canvas.height = canvas.offsetHeight * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
      initParticles(canvas.offsetWidth, canvas.offsetHeight);
    };

    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      const width = canvas.offsetWidth;
      const height = canvas.offsetHeight;

      ctx.clearRect(0, 0, width, height);

      const rows = 25;
      const cols = 40;
      const perspective = 400;
      const viewHeight = height * 0.6;
      const gridDepth = 800;

      // Draw horizontal wave lines
      for (let row = 0; row < rows; row++) {
        const z = (row / rows) * gridDepth;
        const scale = perspective / (perspective + z);
        const y = viewHeight + (z * scale * 0.5);

        if (y > height) continue;

        ctx.beginPath();
        ctx.strokeStyle = `rgba(59, 130, 246, ${0.8 - (row / rows) * 0.6})`;
        ctx.lineWidth = Math.max(0.5, 2 * scale);

        for (let col = 0; col <= cols; col++) {
          const x = (col / cols) * width;
          const waveOffset = Math.sin((col / cols) * Math.PI * 4 + time * 0.8 + row * 0.3) * 20 * scale;
          const waveOffset2 = Math.sin((col / cols) * Math.PI * 2 + time * 0.6) * 15 * scale;
          const finalY = y + waveOffset + waveOffset2;

          if (col === 0) {
            ctx.moveTo(x, finalY);
          } else {
            ctx.lineTo(x, finalY);
          }
        }
        ctx.stroke();
      }

      // Draw vertical lines
      for (let col = 0; col <= cols; col++) {
        ctx.beginPath();
        const x = (col / cols) * width;

        for (let row = 0; row < rows; row++) {
          const z = (row / rows) * gridDepth;
          const scale = perspective / (perspective + z);
          const baseY = viewHeight + (z * scale * 0.5);

          if (baseY > height) continue;

          const waveOffset = Math.sin((col / cols) * Math.PI * 4 + time * 0.8 + row * 0.3) * 20 * scale;
          const waveOffset2 = Math.sin((col / cols) * Math.PI * 2 + time * 0.6) * 15 * scale;
          const y = baseY + waveOffset + waveOffset2;

          const alpha = 0.6 - (row / rows) * 0.5;
          ctx.strokeStyle = `rgba(139, 92, 246, ${alpha})`;
          ctx.lineWidth = Math.max(0.3, 1.5 * scale);

          if (row === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.stroke();
      }

      // Draw random floating particles
      particlesRef.current.forEach((particle) => {
        // Update particle position with drift and oscillation
        particle.baseX += particle.speedX;
        particle.baseY += particle.speedY;

        // Wrap around screen
        if (particle.baseX < -20) particle.baseX = width + 20;
        if (particle.baseX > width + 20) particle.baseX = -20;
        if (particle.baseY < -20) particle.baseY = height + 20;
        if (particle.baseY > height + 20) particle.baseY = -20;

        // Add oscillation
        particle.x = particle.baseX + Math.sin(time * particle.oscillationSpeed * 50 + particle.phase) * particle.oscillationAmount;
        particle.y = particle.baseY + Math.cos(time * particle.oscillationSpeed * 30 + particle.phase) * particle.oscillationAmount * 0.5;

        const pulseSize = Math.max(0.5, particle.size + Math.sin(time * particle.pulseSpeed + particle.phase) * 1.5);
        const glowSize = Math.max(1, pulseSize * 4);
        const alpha = particle.alpha + Math.sin(time * particle.pulseSpeed * 0.5 + particle.phase) * 0.2;

        // Outer glow
        const gradient = ctx.createRadialGradient(
          particle.x, particle.y, 0,
          particle.x, particle.y, glowSize
        );
        gradient.addColorStop(0, `rgba(139, 92, 246, ${alpha * 0.6})`);
        gradient.addColorStop(0.4, `rgba(59, 130, 246, ${alpha * 0.3})`);
        gradient.addColorStop(1, 'rgba(59, 130, 246, 0)');

        ctx.beginPath();
        ctx.arc(particle.x, particle.y, glowSize, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();

        // Inner bright core
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, pulseSize, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.9})`;
        ctx.fill();
      });

      time += 0.015;
      animationId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationId);
    };
  }, []);

  return <canvas ref={canvasRef} className="wave-grid-canvas" />;
}

function AVInventory() {
  const [showVideo, setShowVideo] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const videoRef = useRef(null);
  const { isAuthenticated } = useAuth();

  const openVideo = () => {
    setShowVideo(true);
  };

  const closeVideo = () => {
    setShowVideo(false);
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  };

  const handlePricingClick = (plan) => {
    if (plan === 'enterprise') {
      // Enterprise requires contacting sales
      window.location.href = 'mailto:sales@avinventory.com?subject=Enterprise%20Plan%20Inquiry';
      return;
    }
    setSelectedPlan(plan);
    setShowPaymentModal(true);
  };

  const closePaymentModal = () => {
    setShowPaymentModal(false);
    setSelectedPlan(null);
  };

  return (
    <div className="av-inventory-page">
      {showVideo && (
        <div className="video-modal-overlay" onClick={closeVideo}>
          <div className="video-modal" onClick={(e) => e.stopPropagation()}>
            <button className="video-close-btn" onClick={closeVideo}>&times;</button>
            <video
              ref={videoRef}
              className="demo-video"
              controls
              autoPlay
              src="/av-inventory-demo.mp4"
            >
              Your browser does not support the video tag.
            </video>
          </div>
        </div>
      )}
      <header className="hero-section">
        <WaveGrid />
        <div className="hero-content">
          <h1 className="hero-title">AV Inventory</h1>
          <p className="hero-subtitle">
            Enterprise-Grade Inventory Tracking
          </p>
          <p className="hero-description">
            Streamline your audiovisual equipment management with real-time tracking
            and comprehensive reporting.
          </p>
          <div className="hero-buttons">
            {isAuthenticated ? (
              <Link to="/app" className="cta-button">Go to Dashboard</Link>
            ) : (
              <ConnectWallet redirectOnAuth={true} className="hero-connect" />
            )}
            <button className="cta-button secondary" onClick={openVideo}>Video Demo</button>
          </div>
        </div>
      </header>

      <section className="features-section">
        <h2 className="section-title">Key Features</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">📦</div>
            <h3>Real-Time Tracking</h3>
            <p>
              Monitor your AV equipment inventory in real-time with instant updates
              and location tracking across multiple sites.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">🤝</div>
            <h3>Seamless Handover</h3>
            <p>
              Streamline the transition from commissioning to end user with
              complete documentation, training records, and asset transfer tracking.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">📊</div>
            <h3>Advanced Analytics</h3>
            <p>
              Generate detailed reports on equipment utilization, maintenance costs,
              and ROI insights to optimize your inventory.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">🔐</div>
            <h3>Secure & Compliant</h3>
            <p>
              Enterprise-grade security with role-based access control and compliance
              with industry standards.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">📱</div>
            <h3>Mobile Access</h3>
            <p>
              Manage inventory on-the-go with our mobile-responsive platform and
              native mobile apps.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">🔗</div>
            <h3>Seamless Integration</h3>
            <p>
              Connect with your existing tools through our API and pre-built
              integrations with popular business software.
            </p>
          </div>
        </div>
      </section>

      <section className="benefits-section">
        <div className="benefits-container">
          <h2 className="section-title">Why Choose AV Inventory?</h2>
          <div className="benefits-list">
          <div className="benefit-item">
            <h3>Reduce Equipment Loss</h3>
            <p>
              Track every piece of equipment from purchase to disposal, reducing
              loss and theft by up to 80%.
            </p>
          </div>
          <div className="benefit-item">
            <h3>Increase Efficiency</h3>
            <p>
              Save hundreds of hours with tracking and reporting, allowing your team to focus on what matters.
            </p>
          </div>
          <div className="benefit-item">
            <h3>Lower Maintenance Costs</h3>
            <p>
              Proactive maintenance scheduling extends equipment life and reduces
              unexpected repair costs.
            </p>
          </div>
          <div className="benefit-item">
            <h3>Scale with Confidence</h3>
            <p>
              Cloud-based infrastructure that grows with your business, from
              startups to enterprise organizations.
            </p>
          </div>
          </div>
        </div>
      </section>

      <section className="pricing-section">
        <h2 className="section-title">Simple, Transparent Pricing</h2>
        <p className="pricing-subtitle">Pay with ETH or USDC on Ethereum, Polygon, or Arbitrum</p>
        <div className="pricing-grid">
          <div className="pricing-card">
            <h3>Starter</h3>
            <p className="price">$49<span>/month</span></p>
            <ul className="features-list">
              <li>Up to 2,000 items</li>
              <li>Basic reporting</li>
              <li>Email support</li>
              <li>Mobile access</li>
            </ul>
            <button className="pricing-button" onClick={() => handlePricingClick('starter')}>
              Subscribe with Crypto
            </button>
          </div>

          <div className="pricing-card featured">
            <div className="popular-badge">Most Popular</div>
            <h3>Professional</h3>
            <p className="price">$149<span>/month</span></p>
            <ul className="features-list">
              <li>Up to 2,000 items per site</li>
              <li>Advanced analytics</li>
              <li>Priority support</li>
              <li>API access</li>
              <li>Multiple locations</li>
            </ul>
            <button className="pricing-button primary" onClick={() => handlePricingClick('professional')}>
              Subscribe with Crypto
            </button>
          </div>

          <div className="pricing-card">
            <h3>Enterprise</h3>
            <p className="price">Custom</p>
            <ul className="features-list">
              <li>Unlimited items</li>
              <li>Custom integrations</li>
              <li>Dedicated support</li>
              <li>On-premise option</li>
              <li>SLA guarantee</li>
            </ul>
            <button className="pricing-button" onClick={() => handlePricingClick('enterprise')}>
              Contact Sales
            </button>
          </div>
        </div>
      </section>

      {showPaymentModal && selectedPlan && (
        <PaymentModal plan={selectedPlan} onClose={closePaymentModal} />
      )}

      <section className="cta-section">
        <h2>Ready to Transform Your Inventory Management?</h2>
        <p>Join thousands of companies already using AV Inventory</p>
        <div className="cta-buttons">
          <button className="cta-button primary">Start Free 30-Day Trial</button>
          <button className="cta-button secondary">Schedule a Demo</button>
        </div>
      </section>
    </div>
  );
}

export default AVInventory;
