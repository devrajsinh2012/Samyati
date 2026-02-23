import React from "react";

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    // Log to console; in production wire up to Sentry etc.
    console.error("ErrorBoundary caught:", error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.href = "/home";
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: "80vh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            background: "#0f0f1a",
            color: "#e0e6ef",
            textAlign: "center",
            padding: "40px 20px",
          }}
        >
          <div style={{ fontSize: "60px", marginBottom: "16px" }}>⚠️</div>
          <h2 style={{ color: "#e0e6ef", marginBottom: "8px" }}>Something went wrong</h2>
          <p style={{ color: "#6b8fa8", marginBottom: "24px", maxWidth: "400px" }}>
            An unexpected error occurred. Our team has been notified. Please try
            refreshing the page or going back to home.
          </p>
          {process.env.NODE_ENV === "development" && this.state.error && (
            <pre
              style={{
                background: "#1a1a2e",
                border: "1px solid rgba(239,68,68,0.3)",
                color: "#ef4444",
                padding: "16px",
                borderRadius: "8px",
                fontSize: "12px",
                maxWidth: "600px",
                overflow: "auto",
                marginBottom: "20px",
                textAlign: "left",
              }}
            >
              {this.state.error.toString()}
            </pre>
          )}
          <button
            onClick={this.handleReset}
            style={{
              background: "linear-gradient(135deg, #00d4ff, #0099bb)",
              color: "#fff",
              border: "none",
              borderRadius: "8px",
              padding: "12px 28px",
              fontSize: "15px",
              fontWeight: "600",
              cursor: "pointer",
            }}
          >
            Go to Home
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
