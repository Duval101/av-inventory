import { Navigate } from 'react-router-dom';
import { useUnifiedWallet } from '../contexts/WalletContext';
import { useAuth } from '../contexts/AuthContext';

export function ProtectedRoute({ children }) {
  const { isConnected } = useUnifiedWallet();
  const { isAuthenticated, isAuthenticating } = useAuth();

  // Show loading state while authenticating
  if (isAuthenticating) {
    return (
      <div className="protected-route-loading">
        <div className="loading-spinner"></div>
        <p>Authenticating...</p>
      </div>
    );
  }

  // Redirect to home if not connected or not authenticated
  if (!isConnected || !isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return children;
}
