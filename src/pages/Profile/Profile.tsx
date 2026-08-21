import React, { useMemo, useRef, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import {
  Camera,
  Lock,
  Mail,
  Phone,
  User,
  Eye,
  EyeOff,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { updateProfile } from '@/redux/auth/authSlice';
import type { RootState } from '@/redux/store';
import { getInitials } from '@/utils/helpers';
import './Profile.scss';

/* ==========================================================================
   REUSABLE INPUT (same look & feel as the auth screens)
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

const MAX_AVATAR_BYTES = 2 * 1024 * 1024; // 2MB

const Profile: React.FC = () => {
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.auth.user);
  const fileRef = useRef<HTMLInputElement>(null);

  const [savingInfo, setSavingInfo] = useState(false);
  const [savingPass, setSavingPass] = useState(false);
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const infoForm = useForm({
    defaultValues: {
      name: user?.name ?? '',
      email: user?.email ?? '',
      phone: user?.phone ?? '',
    },
  });

  const passForm = useForm({
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });

  const newPassword = passForm.watch('newPassword');
  const strength = useMemo(() => getStrength(newPassword || ''), [newPassword]);

  /* ---------- Avatar upload ---------- */
  const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please choose an image file (JPG or PNG)');
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      toast.error('Image must be under 2MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      // TODO: replace with the real "upload avatar" API call
      dispatch(updateProfile({ avatar: reader.result as string }));
      toast.success('Profile photo updated');
    };
    reader.readAsDataURL(file);
  };

  const removeAvatar = () => {
    dispatch(updateProfile({ avatar: undefined }));
    toast.success('Profile photo removed');
  };

  /* ---------- Save profile info ---------- */
  const saveInfo = infoForm.handleSubmit(async (data) => {
    setSavingInfo(true);
    // TODO: replace with the real "update profile" API call
    await new Promise((resolve) => setTimeout(resolve, 600));
    dispatch(updateProfile({ name: data.name, email: data.email, phone: data.phone }));
    setSavingInfo(false);
    toast.success('Profile updated successfully');
  });

  /* ---------- Change password ---------- */
  const savePassword = passForm.handleSubmit(async () => {
    setSavingPass(true);
    // TODO: replace with the real "change password" API call
    await new Promise((resolve) => setTimeout(resolve, 700));
    setSavingPass(false);
    passForm.reset();
    toast.success('Password changed successfully');
  });

  return (
    <div className="profile-page">
      <div className="profile-grid">
        {/* ---------------- PROFILE INFORMATION ---------------- */}
        <section className="profile-card">
          <header className="profile-card__head">
            <div className="profile-card__head-icon">
              <User aria-hidden="true" />
            </div>
            <div>
              <h2>Profile Information</h2>
              <p>Update your photo and personal details</p>
            </div>
          </header>

          <div className="avatar-uploader">
            <div className="avatar-uploader__preview">
              {user?.avatar ? (
                <img className="avatar-uploader__img" src={user.avatar} alt="Admin avatar" />
              ) : (
                <div className="avatar-uploader__initials">{getInitials(user?.name)}</div>
              )}
              <button
                type="button"
                className="avatar-uploader__edit"
                onClick={() => fileRef.current?.click()}
                aria-label="Change profile photo"
              >
                <Camera aria-hidden="true" />
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/png, image/jpeg, image/webp"
                onChange={handleAvatarChange}
                hidden
              />
            </div>

            <div className="avatar-uploader__meta">
              <strong>{user?.name ?? 'Admin'}</strong>
              <span className="role-badge">
                <Sparkles size={12} aria-hidden="true" /> {user?.role ?? 'Super Admin'}
              </span>
              <span className="avatar-uploader__hint">JPG, PNG or WEBP — max 2MB</span>
              {user?.avatar && (
                <button type="button" className="remove-photo" onClick={removeAvatar}>
                  Remove photo
                </button>
              )}
            </div>
          </div>

          <form onSubmit={saveInfo} noValidate>
            <div className="form-group">
              <label htmlFor="pf-name">Full Name</label>
              <Controller
                name="name"
                control={infoForm.control}
                rules={{
                  required: 'Name is required',
                  minLength: { value: 2, message: 'Name is too short' },
                }}
                render={({ field }) => (
                  <Input
                    {...field}
                    id="pf-name"
                    type="text"
                    placeholder="Enter your full name"
                    icon={<User />}
                    error={infoForm.formState.errors.name?.message}
                  />
                )}
              />
            </div>

            <div className="form-group">
              <label htmlFor="pf-email">Email Address</label>
              <Controller
                name="email"
                control={infoForm.control}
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
                    id="pf-email"
                    type="email"
                    placeholder="Enter your email"
                    icon={<Mail />}
                    error={infoForm.formState.errors.email?.message}
                  />
                )}
              />
            </div>

            <div className="form-group">
              <label htmlFor="pf-phone">Phone Number</label>
              <Controller
                name="phone"
                control={infoForm.control}
                rules={{
                  pattern: {
                    value: /^[0-9+\-()\s]{7,15}$/,
                    message: 'Invalid phone number',
                  },
                }}
                render={({ field }) => (
                  <Input
                    {...field}
                    id="pf-phone"
                    type="tel"
                    placeholder="Enter your phone number"
                    icon={<Phone />}
                    error={infoForm.formState.errors.phone?.message}
                  />
                )}
              />
            </div>

            <button type="submit" className="profile-btn" disabled={savingInfo}>
              <Sparkles size={17} aria-hidden="true" />
              {savingInfo ? 'Saving…' : 'Save Changes'}
            </button>
          </form>
        </section>

        {/* ---------------- CHANGE PASSWORD ---------------- */}
        <section className="profile-card">
          <header className="profile-card__head">
            <div className="profile-card__head-icon">
              <ShieldCheck aria-hidden="true" />
            </div>
            <div>
              <h2>Change Password</h2>
              <p>Keep your admin account secure</p>
            </div>
          </header>

          <form onSubmit={savePassword} noValidate>
            <div className="form-group">
              <label htmlFor="pf-current">Current Password</label>
              <Controller
                name="currentPassword"
                control={passForm.control}
                rules={{ required: 'Current password is required' }}
                render={({ field }) => (
                  <Input
                    {...field}
                    id="pf-current"
                    type={showCurrent ? 'text' : 'password'}
                    placeholder="Enter current password"
                    icon={<Lock />}
                    rightIcon={showCurrent ? <EyeOff /> : <Eye />}
                    onIconClick={() => setShowCurrent((s) => !s)}
                    error={passForm.formState.errors.currentPassword?.message}
                  />
                )}
              />
            </div>

            <div className="form-group">
              <label htmlFor="pf-new">New Password</label>
              <Controller
                name="newPassword"
                control={passForm.control}
                rules={{
                  required: 'New password is required',
                  minLength: { value: 8, message: 'Must be at least 8 characters' },
                  validate: {
                    letterAndNumber: (value) =>
                      (/[A-Za-z]/.test(value) && /\d/.test(value)) ||
                      'Use at least one letter and one number',
                    notSame: (value) =>
                      value !== passForm.getValues('currentPassword') ||
                      'New password must be different from current',
                  },
                }}
                render={({ field }) => (
                  <Input
                    {...field}
                    id="pf-new"
                    type={showNew ? 'text' : 'password'}
                    placeholder="Enter new password"
                    icon={<Lock />}
                    rightIcon={showNew ? <EyeOff /> : <Eye />}
                    onIconClick={() => setShowNew((s) => !s)}
                    error={passForm.formState.errors.newPassword?.message}
                  />
                )}
              />
            </div>

            {newPassword && (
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
              <label htmlFor="pf-confirm">Confirm New Password</label>
              <Controller
                name="confirmPassword"
                control={passForm.control}
                rules={{
                  required: 'Please confirm your new password',
                  validate: (value) =>
                    value === passForm.getValues('newPassword') || 'Passwords do not match',
                }}
                render={({ field }) => (
                  <Input
                    {...field}
                    id="pf-confirm"
                    type={showConfirm ? 'text' : 'password'}
                    placeholder="Re-enter new password"
                    icon={<Lock />}
                    rightIcon={showConfirm ? <EyeOff /> : <Eye />}
                    onIconClick={() => setShowConfirm((s) => !s)}
                    error={passForm.formState.errors.confirmPassword?.message}
                  />
                )}
              />
            </div>

            <button type="submit" className="profile-btn" disabled={savingPass}>
              <ShieldCheck size={17} aria-hidden="true" />
              {savingPass ? 'Updating…' : 'Update Password'}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
};

export default Profile;
