import React from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary';
  icon?: React.ReactNode;
}

/** Shared pill button used by the auth screens and page-level actions. */
export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  icon,
  className,
  type = 'button',
  ...props
}) => (
  <button type={type} className={`custom-button custom-button--${variant} ${className || ''}`} {...props}>
    {icon}
    {children}
  </button>
);

export default Button;
