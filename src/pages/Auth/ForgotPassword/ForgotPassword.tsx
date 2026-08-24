import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  Sparkles,
  Moon,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowLeft,
  KeyRound,
  Timer,
  Check,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import { apiFetch, errorMessage } from '@/config/api';
import './ForgotPassword.scss';

/* ==========================================================================
   REUSABLE COMPONENTS (same look & feel as the Login screen)
   ========================================================================== */

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  icon?: React.ReactNode;
  error?: string;
  onIconClick?: () => void;
  rightIcon?: React.ReactNode;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ icon, error, rightIcon, onIconClick, className, ...props }, ref) => (
    <div className="custom-input-wrapper">
      {icon && <div className="input-icon-left">{icon}</div>}
      <input
        ref={ref}
        className={`custom-input ${error ? 'custom-input--error' : ''} ${className || ''}`}
        {...props}
      />
      {rightIcon && (
        <button
          type="button"
          className="input-icon-right"
          onClick={onIconClick}
          aria-label="Toggle password visibility"
        >
          {rightIcon}
        </button>
      )}
      {error && <span className="error-message">{error}</span>}
    </div>
  )
);
Input.displayName = 'Input';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary';
  icon?: React.ReactNode;
}

const Button: React.FC<ButtonProps> = ({ children, variant = 'primary', icon, className, ...props }) => (
  <button className={`custom-button custom-button--${variant} ${className || ''}`} {...props}>
    {icon}
    {children}
  </button>
);

/* ==========================================================================
   STEP INDICATOR
   ========================================================================== */

const STEPS = ['Email', 'Verify OTP', 'New Password'];

const StepIndicator = React.memo(({ current }: { current: number }) => (
  <div className="step-indicator" role="list" aria-label="Password reset progress">
    {STEPS.map((label, index) => (
      <div className="step-indicator__item" key={label} role="listitem" aria-current={current === index}>
        <div
          className={`step-indicator__dot ${current === index ? 'step-indicator__dot--active' : current > index ? 'step-indicator__dot--done' : ''
            }`}
          title={label}
        >
          {current > index ? <Check aria-hidden="true" /> : index + 1}
        </div>
        {index < STEPS.length - 1 && (
          <div className={`step-indicator__line ${current > index ? 'step-indicator__line--done' : ''}`} />
        )}
      </div>
    ))}
  </div>
));
StepIndicator.displayName = 'StepIndicator';

/* ==========================================================================
   OTP INPUT — 6 boxes, keyboard + paste friendly
   ========================================================================== */

const OTP_LENGTH = 6;

interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
  hasError?: boolean;
  onComplete?: (value: string) => void;
}

const OtpInput: React.FC<OtpInputProps> = ({ value, onChange, hasError, onComplete }) => {
  const refs = useRef<Array<HTMLInputElement | null>>([]);

  // A cleared box keeps its slot as a space so later digits don't shift left.
  const setDigit = (index: number, digit: string) => {
    const chars = value.padEnd(OTP_LENGTH, ' ').split('');
    chars[index] = digit || ' ';
    const next = chars.join('').trimEnd();
    onChange(next);
  };

  const handleChange = (index: number, raw: string) => {
    const digits = raw.replace(/\D/g, '');
    if (!digits) {
      setDigit(index, '');
      return;
    }
    // Typing or pasting several digits at once fills the boxes forward.
    const chars = value.padEnd(OTP_LENGTH, ' ').split('');
    let cursor = index;
    for (const digit of digits) {
      if (cursor >= OTP_LENGTH) break;
      chars[cursor] = digit;
      cursor += 1;
    }
    const next = chars.join('').trimEnd();
    onChange(next);
    refs.current[Math.min(cursor, OTP_LENGTH - 1)]?.focus();
    if (/^\d{6}$/.test(next)) onComplete?.(next);
  };

  const handleKeyDown = (index: number, event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Backspace') {
      event.preventDefault();
      if (value[index]) {
        setDigit(index, '');
      } else if (index > 0) {
        setDigit(index - 1, '');
        refs.current[index - 1]?.focus();
      }
    } else if (event.key === 'ArrowLeft' && index > 0) {
      refs.current[index - 1]?.focus();
    } else if (event.key === 'ArrowRight' && index < OTP_LENGTH - 1) {
      refs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (event: React.ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault();
    const digits = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH);
    if (!digits) return;
    onChange(digits);
    refs.current[Math.min(digits.length, OTP_LENGTH - 1)]?.focus();
    if (digits.length === OTP_LENGTH) onComplete?.(digits);
  };

  useEffect(() => {
    refs.current[0]?.focus();
  }, []);

  return (
    <div className="otp-inputs">
      {Array.from({ length: OTP_LENGTH }).map((_, index) => (
        <input
          key={index}
          ref={(el) => {
            refs.current[index] = el;
          }}
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={OTP_LENGTH}
          value={value[index] ?? ''}
          onChange={(e) => handleChange(index, e.target.value)}
          onKeyDown={(e) => handleKeyDown(index, e)}
          onPaste={handlePaste}
          onFocus={(e) => e.target.select()}
          className={`${value[index] ? 'is-filled' : ''} ${hasError ? 'is-error' : ''}`}
          aria-label={`Digit ${index + 1} of ${OTP_LENGTH}`}
        />
      ))}
    </div>
  );
};

/* ==========================================================================
   PASSWORD STRENGTH
   ========================================================================== */

const getStrength = (password: string) => {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password) && password.length >= 10) score += 1;
  const levels = ['weak', 'weak', 'fair', 'good', 'strong'] as const;
  const labels = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong password'];
  return { level: levels[score], label: labels[score] };
};

/* ==========================================================================
   MAIN COMPONENT
   ========================================================================== */

type Step = 0 | 1 | 2 | 3; // 3 = success

const RESEND_SECONDS = 60;

const ZODIAC_SIGNS = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'];

const ForgotPassword: React.FC = () => {
  const navigate = useNavigate();

  const [step, setStep] = useState<Step>(0);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [otpError, setOtpError] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [resetToken, setResetToken] = useState('');

  /* ---------- Step 1: email ---------- */
  const emailForm = useForm({ defaultValues: { email: '' } });

  /* ---------- Step 3: passwords ---------- */
  const passwordForm = useForm({ defaultValues: { password: '', confirmPassword: '' } });
  const passwordValue = passwordForm.watch('password');
  const strength = useMemo(() => getStrength(passwordValue || ''), [passwordValue]);

  /* ---------- Resend countdown ---------- */
  useEffect(() => {
    if (step !== 1 || secondsLeft <= 0) return;
    const id = setInterval(() => setSecondsLeft((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(id);
  }, [step, secondsLeft]);

  const submitEmail = emailForm.handleSubmit(async (data) => {
    setSubmitting(true);
    try {
      const result = await apiFetch<any>('/api/admin/auth/forgot-password', {
        method: 'POST',
        body: { email: data.email },
      });

      setEmail(data.email);
      setOtp('');
      setOtpError('');
      setSecondsLeft(RESEND_SECONDS);
      setStep(1);
      toast.success(result?.message || 'OTP sent successfully!');
    } catch (error) {
      console.error('Forgot password error:', error);
      toast.error(errorMessage(error, 'Failed to send OTP. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  });

  const verifyOtp = useCallback(
    async (code: string) => {
      if (!/^\d{6}$/.test(code)) {
        setOtpError('Please enter all 6 digits');
        return;
      }
      setSubmitting(true);
      try {
        const result = await apiFetch<any>('/api/admin/auth/forgot-password/verify', {
          method: 'POST',
          body: { email, code },
        });

        setOtpError('');
        setStep(2);
        setResetToken(result?.reset_token || result?.token || '');
        toast.success(result?.message || 'OTP verified successfully!');
      } catch (error) {
        console.error('Verify OTP error:', error);
        setOtpError(errorMessage(error, 'Invalid OTP. Please try again.'));
      } finally {
        setSubmitting(false);
      }
    },
    [email]
  );

  const resendOtp = async () => {
    if (secondsLeft > 0) return;
    setSubmitting(true);
    try {
      await apiFetch('/api/admin/auth/forgot-password', {
        method: 'POST',
        body: { email },
      });

      setOtp('');
      setOtpError('');
      setSecondsLeft(RESEND_SECONDS);
      toast.success('OTP resent successfully!');
    } catch (error) {
      console.error('Resend OTP error:', error);
      toast.error(errorMessage(error, 'Failed to resend OTP.'));
    } finally {
      setSubmitting(false);
    }
  };

  const submitPassword = passwordForm.handleSubmit(async (data) => {
    setSubmitting(true);
    try {
      const result = await apiFetch<any>('/api/admin/auth/reset-password', {
        method: 'POST',
        body: {
          reset_token: resetToken,
          new_password: data.password,
          confirm_password: data.confirmPassword,
        },
      });

      setStep(3);
      toast.success(result?.message || 'Password reset successfully!');
    } catch (error) {
      console.error('Reset password error:', error);
      toast.error(errorMessage(error, 'Failed to reset password.'));
    } finally {
      setSubmitting(false);
    }
  });

  const goToLogin = () => navigate('/login');

  return (
    <div className="login-container">
      <div className="login-content">
        {/* LEFT SIDE */}
        <div className="left-side">
          <div className="left-content">
            <div className="logo">
              <Sparkles className="logo__icon" aria-hidden="true" />
              <div className="logo__text-wrapper">
                <span className="logo__title">Lumanerix</span>
                <span className="logo__subtitle">Admin Panel</span>
              </div>
            </div>

            <h1 className="welcome-heading">
              Forgot Password?
              <Sparkles
                size={32}
                color="#7b4dff"
                style={{ display: 'inline', marginLeft: '8px', opacity: 0.8 }}
              />
            </h1>
            <p className="welcome-description">
              No worries — the stars have a plan.
              <br />
              Reset your password in three quick steps.
            </p>
          </div>

          <div className="illustration" aria-hidden="true">
            <div className="star star--1" />
            <div className="star star--2" />
            <div className="star star--3" />
            <div className="star star--4" />
            <div className="star star--5" />

            <div className="moon" />
            <div className="zodiac-circle">
              {ZODIAC_SIGNS.map((sign, index) => (
                <span
                  key={sign}
                  className="zodiac-icon"
                  style={{ '--angle': `${index * 30}deg` } as React.CSSProperties}
                >
                  {sign}
                </span>
              ))}
            </div>
            <div className="mountains" />
            <div className="clouds" />
            <div className="temple" />
          </div>
        </div>

        {/* RIGHT SIDE */}
        <div className="right-side">
          <div className="login-card">
            {step < 3 && <StepIndicator current={step} />}

            {/* ---------------- STEP 1: EMAIL ---------------- */}
            {step === 0 && (
              <div className="step-pane">
                <button type="button" className="back-link" onClick={goToLogin}>
                  <ArrowLeft aria-hidden="true" /> Back to Login
                </button>

                <div className="card-header">
                  <div className="top-icon">
                    <Mail aria-hidden="true" />
                  </div>
                  <h2 className="card-title">Forgot Password</h2>
                  <p className="card-subtitle">
                    Enter your registered email and we&apos;ll send you a verification code
                  </p>
                </div>

                <form onSubmit={submitEmail} noValidate>
                  <div className="form-group">
                    <label htmlFor="fp-email">Email Address</label>
                    <Controller
                      name="email"
                      control={emailForm.control}
                      rules={{
                        required: 'Email is required',
                        pattern: {
                          value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                          message: 'Invalid email format',
                        },
                      }}
                      render={({ field }) => (
                        <Input
                          {...field}
                          id="fp-email"
                          type="email"
                          placeholder="Enter your email"
                          icon={<Mail />}
                          error={emailForm.formState.errors.email?.message}
                        />
                      )}
                    />
                  </div>

                  <div style={{ height: 8 }} />

                  <Button type="submit" variant="primary" disabled={submitting} icon={<Sparkles size={18} />}>
                    {submitting ? 'Sending OTP…' : 'Send OTP'}
                  </Button>

                  <div className="divider">or</div>

                  <Button
                    type="button"
                    variant="secondary"
                    onClick={goToLogin}
                    icon={<ShieldCheck size={18} color="#7b4dff" />}
                  >
                    Back to Login
                  </Button>
                </form>
              </div>
            )}

            {/* ---------------- STEP 2: OTP ---------------- */}
            {step === 1 && (
              <div className="step-pane">
                <button type="button" className="back-link" onClick={() => setStep(0)}>
                  <ArrowLeft aria-hidden="true" /> Change Email
                </button>

                <div className="card-header">
                  <div className="top-icon">
                    <KeyRound aria-hidden="true" />
                  </div>
                  <h2 className="card-title">Verify OTP</h2>
                  <p className="card-subtitle">
                    We sent a 6-digit code to <span className="otp-email">{email}</span>
                  </p>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    verifyOtp(otp);
                  }}
                  noValidate
                >
                  <OtpInput
                    value={otp}
                    onChange={(next) => {
                      setOtp(next);
                      if (otpError) setOtpError('');
                    }}
                    hasError={Boolean(otpError)}
                  />
                  {otpError && <span className="field-error">{otpError}</span>}

                  <div className="otp-meta">
                    {secondsLeft > 0 ? (
                      <span className="otp-timer">
                        <Timer aria-hidden="true" />
                        Resend in {String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:
                        {String(secondsLeft % 60).padStart(2, '0')}
                      </span>
                    ) : (
                      <span>Didn&apos;t receive the code?</span>
                    )}
                    <button type="button" className="resend-btn" onClick={resendOtp} disabled={secondsLeft > 0}>
                      Resend OTP
                    </button>
                  </div>

                  <Button type="submit" variant="primary" disabled={submitting} icon={<ShieldCheck size={18} />}>
                    {submitting ? 'Verifying…' : 'Verify OTP'}
                  </Button>
                </form>
              </div>
            )}

            {/* ---------------- STEP 3: NEW PASSWORD ---------------- */}
            {step === 2 && (
              <div className="step-pane">
                <button type="button" className="back-link" onClick={() => setStep(1)}>
                  <ArrowLeft aria-hidden="true" /> Back
                </button>

                <div className="card-header">
                  <div className="top-icon">
                    <Lock aria-hidden="true" />
                  </div>
                  <h2 className="card-title">Create Password</h2>
                  <p className="card-subtitle">Your new password must be different from previous ones</p>
                </div>

                <form onSubmit={submitPassword} noValidate>
                  <div className="form-group">
                    <label htmlFor="fp-password">New Password</label>
                    <Controller
                      name="password"
                      control={passwordForm.control}
                      rules={{
                        required: 'Password is required',
                        minLength: { value: 8, message: 'Must be at least 8 characters' },
                        validate: (value) =>
                          (/[A-Za-z]/.test(value) && /\d/.test(value)) ||
                          'Use at least one letter and one number',
                      }}
                      render={({ field }) => (
                        <Input
                          {...field}
                          id="fp-password"
                          type={showPassword ? 'text' : 'password'}
                          placeholder="Enter new password"
                          icon={<Lock />}
                          rightIcon={showPassword ? <EyeOff /> : <Eye />}
                          onIconClick={() => setShowPassword((s) => !s)}
                          error={passwordForm.formState.errors.password?.message}
                        />
                      )}
                    />
                  </div>

                  {passwordValue && (
                    <div className={`strength strength--${strength.level}`}>
                      <div className="strength__bar">
                        <span />
                        <span />
                        <span />
                        <span />
                      </div>
                      <span className="strength__label">{strength.label}</span>
                    </div>
                  )}

                  <div className="form-group">
                    <label htmlFor="fp-confirm">Confirm Password</label>
                    <Controller
                      name="confirmPassword"
                      control={passwordForm.control}
                      rules={{
                        required: 'Please confirm your password',
                        validate: (value) =>
                          value === passwordForm.getValues('password') || 'Passwords do not match',
                      }}
                      render={({ field }) => (
                        <Input
                          {...field}
                          id="fp-confirm"
                          type={showConfirm ? 'text' : 'password'}
                          placeholder="Re-enter new password"
                          icon={<Lock />}
                          rightIcon={showConfirm ? <EyeOff /> : <Eye />}
                          onIconClick={() => setShowConfirm((s) => !s)}
                          error={passwordForm.formState.errors.confirmPassword?.message}
                        />
                      )}
                    />
                  </div>

                  <div style={{ height: 8 }} />

                  <Button type="submit" variant="primary" disabled={submitting} icon={<Sparkles size={18} />}>
                    {submitting ? 'Updating…' : 'Reset Password'}
                  </Button>
                </form>
              </div>
            )}

            {/* ---------------- STEP 4: SUCCESS ---------------- */}
            {step === 3 && (
              <div className="step-pane success-body">
                <div className="success-icon">
                  <CheckCircle2 aria-hidden="true" />
                </div>
                <h2 className="card-title">Password Reset!</h2>
                <p>
                  Your password has been changed successfully.
                  <br />
                  You can now sign in with your new credentials.
                </p>
                <Button type="button" variant="primary" onClick={goToLogin} icon={<Moon size={18} />}>
                  Back to Login
                </Button>
              </div>
            )}

            <div className="card-footer">
              &copy; 2025 Lumanerix. All rights reserved. <Sparkles size={12} color="#7b4dff" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
