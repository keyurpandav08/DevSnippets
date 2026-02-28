import React from "react";
import PropTypes from "prop-types";

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error, errorInfo) {
    // Keep this for easier troubleshooting in local development.
    // eslint-disable-next-line no-console
    console.error("UI error boundary caught:", error, errorInfo);
  }

  render() {
    const { hasError, message } = this.state;
    const { children } = this.props;

    if (hasError) {
      return (
        <div className="panel error-panel">
          <h2>Something went wrong</h2>
          <p>{message || "Unexpected UI failure"}</p>
        </div>
      );
    }

    return children;
  }
}

ErrorBoundary.propTypes = {
  children: PropTypes.node.isRequired
};

export default ErrorBoundary;
