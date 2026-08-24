import React from 'react';
import './Loader.scss';

interface LoaderProps {
  /** Fill the viewport instead of the parent block (route-level fallback). */
  fullscreen?: boolean;
  label?: string;
}

const Loader: React.FC<LoaderProps> = ({ fullscreen = true, label = 'Loading…' }) => (
  <div className={`loader ${fullscreen ? 'loader--fullscreen' : ''}`} role="status" aria-live="polite">
    <span className="loader__spinner" aria-hidden="true" />
    <span className="loader__label">{label}</span>
  </div>
);

export default Loader;
