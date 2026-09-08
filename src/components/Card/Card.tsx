import React from 'react';

export interface CardProps {
  children: React.ReactNode;
  className?: string;
}

/** Elevated panel used by the auth screens. */
export const Card: React.FC<CardProps> = ({ children, className }) => (
  <div className={`login-card ${className || ''}`}>{children}</div>
);

export default Card;
