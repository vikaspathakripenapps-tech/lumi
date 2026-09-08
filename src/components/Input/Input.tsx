import React from 'react';

/* ==========================================================================
   SHARED INPUT
   This was copy-pasted into four pages (Login, ForgotPassword, Notifications,
   Profile), so a tweak to the focus ring or error slot had to be made four
   times — and they had already drifted apart. One definition now.
   ========================================================================== */

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  icon?: React.ReactNode;
  error?: string;
  rightIcon?: React.ReactNode;
  onIconClick?: () => void;
  /** Accessible name for the right-hand icon button. */
  rightIconLabel?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    { icon, error, rightIcon, onIconClick, rightIconLabel = 'Toggle password visibility', className, ...props },
    ref,
  ) => (
    <div className="custom-input-wrapper">
      {icon && <div className="input-icon-left">{icon}</div>}
      <input
        ref={ref}
        className={`custom-input ${error ? 'custom-input--error' : ''} ${className || ''}`}
        aria-invalid={error ? true : undefined}
        {...props}
      />
      {rightIcon && (
        <button type="button" className="input-icon-right" onClick={onIconClick} aria-label={rightIconLabel}>
          {rightIcon}
        </button>
      )}
      {error && <span className="error-message">{error}</span>}
    </div>
  ),
);
Input.displayName = 'Input';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ error, className, ...props }, ref) => (
    <div className="custom-input-wrapper">
      <textarea
        ref={ref}
        className={`custom-textarea ${error ? 'custom-textarea--error' : ''} ${className || ''}`}
        aria-invalid={error ? true : undefined}
        {...props}
      />
      {error && <span className="error-message">{error}</span>}
    </div>
  ),
);
Textarea.displayName = 'Textarea';

export default Input;
