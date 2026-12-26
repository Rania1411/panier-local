import { Component } from "react";

export default class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" className="p-8 text-center">
        <p className="mb-3">Une erreur est survenue sur cette page.</p>
        <button onClick={() => window.location.reload()} className="underline">
          Recharger
        </button>
      </div>
    );
  }
}
