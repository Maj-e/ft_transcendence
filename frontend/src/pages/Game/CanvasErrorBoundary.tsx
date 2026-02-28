/**
 * CanvasErrorBoundary.tsx — React error boundary for 3-D Canvas crashes.
 *
 * Catches any runtime rendering error inside the Three.js Canvas tree and
 * shows a user-friendly fallback with a Retry button instead of a blank screen.
 */

import React from 'react';

export default class CanvasErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: '' };
  }

  static getDerivedStateFromError(err: Error) {
    return { hasError: true, error: err.message || String(err) };
  }

  componentDidCatch(err: Error, info: React.ErrorInfo) {
    console.error('[CanvasErrorBoundary]', err, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ff6666', flexDirection: 'column', gap: 12, padding: 24, textAlign: 'center' }}>
          <h2 style={{ color: '#c4a35a', margin: 0 }}>⚠ Render Error</h2>
          <p style={{ maxWidth: 500, fontSize: 13, lineHeight: 1.5, opacity: 0.8 }}>{this.state.error}</p>
          <button onClick={() => this.setState({ hasError: false, error: '' })} style={{ padding: '8px 20px', background: '#c4a35a', border: 'none', borderRadius: 6, color: '#1a1a2e', fontWeight: 600, cursor: 'pointer' }}>Retry</button>
        </div>
      );
    }
    return this.props.children;
  }
}
