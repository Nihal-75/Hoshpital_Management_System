import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '4rem 2.5rem', textAlign: 'center', maxWidth: '600px', margin: '0 auto' }}>
          <div style={{ fontSize: '4rem', marginBottom: '1.5rem' }}>⚠️</div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: '800', marginBottom: '1rem' }}>Something went wrong.</h1>
          <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
            We encountered an unexpected error while rendering this part of the application. 
            Please try refreshing the page or contact technical support if the issue persists.
          </p>
          <button 
            onClick={() => window.location.reload()} 
            className="btn-primary"
            style={{ width: 'auto', padding: '0.75rem 2rem' }}
          >
            Refresh System
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
