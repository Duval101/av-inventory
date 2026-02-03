import './SubscriptionStatus.css';

export function SubscriptionStatus({ subscription }) {
  if (!subscription) {
    return (
      <div className="subscription-status free">
        <span className="subscription-badge">Free Tier</span>
      </div>
    );
  }

  const isActive = subscription.status === 'active';
  const isPending = subscription.status === 'pending';
  const expiresAt = subscription.expires_at ? new Date(subscription.expires_at) : null;
  const isExpired = expiresAt && expiresAt < new Date();

  const getPlanLabel = (plan) => {
    switch (plan) {
      case 'starter':
        return 'Starter';
      case 'professional':
        return 'Professional';
      case 'enterprise':
        return 'Enterprise';
      default:
        return plan;
    }
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  if (isExpired) {
    return (
      <div className="subscription-status expired">
        <span className="subscription-badge">Expired</span>
        <span className="subscription-plan">{getPlanLabel(subscription.plan)}</span>
      </div>
    );
  }

  if (isPending) {
    return (
      <div className="subscription-status pending">
        <span className="subscription-badge">Pending</span>
        <span className="subscription-plan">{getPlanLabel(subscription.plan)}</span>
      </div>
    );
  }

  if (isActive) {
    return (
      <div className="subscription-status active">
        <span className="subscription-badge">Active</span>
        <span className="subscription-plan">{getPlanLabel(subscription.plan)}</span>
        {expiresAt && (
          <span className="subscription-expires">
            until {formatDate(expiresAt)}
          </span>
        )}
      </div>
    );
  }

  return null;
}
