import React, { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { toast } from 'react-toastify';
import { setCredentials } from '@/redux/auth/authSlice';
import { Sparkles, Moon, Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { apiFetch, errorMessage } from '@/config/api';
import './Login.scss';

/* ==========================================================================
   REUSABLE COMPONENTS
   ========================================================================== */

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  icon?: React.ReactNode;
  error?: string;
  onIconClick?: () => void;
  rightIcon?: React.ReactNode;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ icon, error, rightIcon, onIconClick, className, ...props }, ref) => {
    return (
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
            aria-label="Toggle input"
          >
            {rightIcon}
          </button>
        )}
        {error && <span className="error-message">{error}</span>}
      </div>
    );
  }
);
Input.displayName = 'Input';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary';
  icon?: React.ReactNode;
}

const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  icon,
  className,
  ...props
}) => {
  return (
    <button
      className={`custom-button custom-button--${variant} ${className || ''}`}
      {...props}
    >
      {icon}
      {children}
    </button>
  );
};

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

const Card: React.FC<CardProps> = ({ children, className }) => {
  return <div className={`login-card ${className || ''}`}>{children}</div>;
};

/* ==========================================================================
   MAIN LOGIN COMPONENT
   ========================================================================== */

interface LoginForm {
  email: string;
  password: string;
  rememberMe: boolean;
}

const Login: React.FC = () => {
  const [showPassword, setShowPassword] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { control, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginForm>({
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    }
  });

  const onSubmit = async (data: LoginForm) => {
    try {
      const result = await apiFetch<any>('/api/admin/auth/login', {
        method: 'POST',
        body: { email: data.email, password: data.password },
      });

      const rawName = data.email.split('@')[0].replace(/[._-]+/g, ' ').trim();
      const fallbackName = rawName.replace(/\b\w/g, (char) => char.toUpperCase()) || 'Admin';

      const name = result?.user?.name || fallbackName;
      const role = result?.user?.role || 'Super Admin';
      const token = result?.token || result?.access_token || 'astro-admin-demo-token';

      dispatch(setCredentials({ user: { name, email: data.email, role }, token }));
      toast.success(`Welcome back, ${name} ✨`);
      navigate('/dashboard', { replace: true });
    } catch (error) {
      console.error('Login error:', error);
      toast.error(errorMessage(error, 'Login failed. Please check your credentials.'));
    }
  };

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
              Welcome Back <Sparkles size={32} color="#7b4dff" style={{ display: 'inline', marginLeft: '8px', opacity: 0.8 }} />
            </h1>
            <p className="welcome-description">
              Sign in to access your astrology platform<br />
              and manage everything in the universe.
            </p>
          </div>

          <div className="illustration" aria-hidden="true">
            {/* Stars */}
            <div className="star star--1"></div>
            <div className="star star--2"></div>
            <div className="star star--3"></div>
            <div className="star star--4"></div>
            <div className="star star--5"></div>

            <div className="moon"></div>
            <div className="zodiac-circle">
              <span className="zodiac-icon" style={{ '--angle': '0deg' } as React.CSSProperties}>♈</span>
              <span className="zodiac-icon" style={{ '--angle': '30deg' } as React.CSSProperties}>♉</span>
              <span className="zodiac-icon" style={{ '--angle': '60deg' } as React.CSSProperties}>♊</span>
              <span className="zodiac-icon" style={{ '--angle': '90deg' } as React.CSSProperties}>♋</span>
              <span className="zodiac-icon" style={{ '--angle': '120deg' } as React.CSSProperties}>♌</span>
              <span className="zodiac-icon" style={{ '--angle': '150deg' } as React.CSSProperties}>♍</span>
              <span className="zodiac-icon" style={{ '--angle': '180deg' } as React.CSSProperties}>♎</span>
              <span className="zodiac-icon" style={{ '--angle': '210deg' } as React.CSSProperties}>♏</span>
              <span className="zodiac-icon" style={{ '--angle': '240deg' } as React.CSSProperties}>♐</span>
              <span className="zodiac-icon" style={{ '--angle': '270deg' } as React.CSSProperties}>♑</span>
              <span className="zodiac-icon" style={{ '--angle': '300deg' } as React.CSSProperties}>♒</span>
              <span className="zodiac-icon" style={{ '--angle': '330deg' } as React.CSSProperties}>♓</span>
            </div>
            <div className="mountains"></div>
            <div className="clouds"></div>
            <div className="temple"></div>
          </div>
        </div>

        {/* RIGHT SIDE */}
        <div className="right-side">
          <Card>
            <div className="card-header">
              <div className="top-icon">
                <Moon aria-hidden="true" />
              </div>
              <h2 className="card-title">Admin Login</h2>
              <p className="card-subtitle">Please enter your credentials to continue</p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} noValidate>

              <div className="form-group">
                <label>
                  Email Address
                </label>
                <Controller
                  name="email"
                  control={control}
                  rules={{
                    required: 'Email is required',
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: 'Invalid email format'
                    }
                  }}
                  render={({ field }) => (
                    <Input
                      {...field}
                      type="email"
                      placeholder="Enter your email"
                      icon={<Mail />}
                      error={errors.email?.message}
                      aria-label="Email Address"
                    />
                  )}
                />
              </div>

              <div className="form-group">
                <label>
                  Password
                </label>
                <Controller
                  name="password"
                  control={control}
                  rules={{ required: 'Password is required' }}
                  render={({ field }) => (
                    <Input
                      {...field}
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Enter your password"
                      icon={<Lock />}
                      rightIcon={showPassword ? <EyeOff /> : <Eye />}
                      onIconClick={() => setShowPassword(!showPassword)}
                      error={errors.password?.message}
                      aria-label="Password"
                    />
                  )}
                />
              </div>

              <div className="form-options">
                <label className="remember-me">
                  <Controller
                    name="rememberMe"
                    control={control}
                    render={({ field: { value, onChange, ref } }) => (
                      <input
                        type="checkbox"
                        checked={value}
                        onChange={onChange}
                        ref={ref}
                        aria-label="Remember me"
                      />
                    )}
                  />
                  Remember me
                </label>

                <Link to="/forgot-password" className="forgot-password">
                  Forgot Password?
                </Link>
              </div>

              <Button type="submit" variant="primary" icon={<Sparkles size={18} />} disabled={isSubmitting}>
                {isSubmitting ? 'Logging in...' : 'Login to Dashboard'}
              </Button>

            </form>

            <div className="card-footer">
              &copy; 2025 Lumanerix. All rights reserved. <Sparkles size={12} color="#7b4dff" />
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Login;
