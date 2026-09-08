import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, ArrowLeft } from 'lucide-react';
import './NotFound.scss';

/**
 * Rendered inside the dashboard shell, so a mistyped URL still leaves the
 * sidebar and navbar in place. It used to be a bare `<div>404 Not Found</div>`
 * outside every layout — an unstyled dead end with no way back.
 */
const NotFound: React.FC = () => (
  <div className="not-found">
    <div className="not-found__icon">
      <Compass aria-hidden="true" />
    </div>
    <p className="not-found__code">404</p>
    <h1>This page isn&rsquo;t written in the stars</h1>
    <p className="not-found__text">
      The page you are looking for doesn&rsquo;t exist or may have been moved.
    </p>
    <Link to="/dashboard" className="not-found__btn">
      <ArrowLeft size={18} aria-hidden="true" /> Back to Dashboard
    </Link>
  </div>
);

export default NotFound;
