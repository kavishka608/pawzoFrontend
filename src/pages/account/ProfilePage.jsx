
import { useRef, useState } from 'react';
import {
  Camera,
  Trash2,
  Save,
  KeyRound,
  ShieldCheck,
  Mail,
  Phone,
  PawPrint,
  Sparkles,
  CalendarDays,
  UserRound,
} from 'lucide-react';
import toast from 'react-hot-toast';

import {
  Card,
  CardHeader,
  Button,
  Input,
  Avatar,
  Badge,
  Alert,
} from '@/components/ui';

import { useAuth } from '@/context/AuthContext';
import { authService } from '@/services/authService';
import { getErrorMessage } from '@/services/apiClient';
import { useForm } from '@/hooks/useForm';
import { formatDate } from '@/utils/format';

import './ProfilePage.css';

// ==========================================
// PASSWORD VALIDATION
// ORIGINAL LOGIC PRESERVED
// ==========================================

const pwFields = [
  {
    name: 'current_password',
    label: 'Current password',
    required: true,
  },
  {
    name: 'password',
    label: 'New password',
    required: true,
    minLength: 8,
    validate: (v, all) =>
      !/[A-Za-z]/.test(v) || !/[0-9]/.test(v)
        ? 'Password must contain letters and numbers.'
        : v === all.current_password
          ? 'New password must be different.'
          : undefined,
  },
  {
    name: 'password_confirmation',
    label: 'Confirm password',
    required: true,
    match: 'password',
    matchMessage: 'Passwords do not match.',
  },
];

// ==========================================
// MAIN PROFILE PAGE
// ==========================================

export default function ProfilePage() {
  const { user, updateUser } = useAuth();

  // Original form hooks
  const profile = useForm({
    name: user?.name || '',
    phone: user?.phone || '',
  });

  const pw = useForm({
    current_password: '',
    password: '',
    password_confirmation: '',
  });

  // Original state
  const [saving, setSaving] = useState(false);
  const [changing, setChanging] = useState(false);
  const [avatarBusy, setAvatarBusy] = useState(false);

  const fileRef = useRef(null);

  // ========================================
  // SAVE PROFILE
  // ORIGINAL API LOGIC
  // ========================================

  const saveProfile = async (e) => {
    e.preventDefault();

    if (
      !profile.validate([
        {
          name: 'name',
          label: 'Name',
          required: true,
          maxLength: 255,
        },
        {
          name: 'phone',
          label: 'Phone',
          maxLength: 20,
        },
      ])
    ) {
      return;
    }

    setSaving(true);

    try {
      const res = await authService.updateProfile({
        name: profile.values.name,
        phone: profile.values.phone || null,
      });

      updateUser(res.user);
      toast.success('Profile updated.');
    } catch (err) {
      profile.setServerErrors(err);
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  // ========================================
  // CHANGE PASSWORD
  // ORIGINAL API LOGIC
  // ========================================

  const changePassword = async (e) => {
    e.preventDefault();

    if (!pw.validate(pwFields)) return;

    setChanging(true);

    try {
      const res = await authService.changePassword(
        pw.values
      );

      toast.success(
        res.message || 'Password changed.'
      );

      pw.reset({
        current_password: '',
        password: '',
        password_confirmation: '',
      });
    } catch (err) {
      if (
        err?.response?.status === 422 &&
        err.response.data?.errors
      ) {
        pw.setServerErrors(err);
      }

      toast.error(getErrorMessage(err));
    } finally {
      setChanging(false);
    }
  };

  // ========================================
  // UPLOAD AVATAR
  // ORIGINAL API LOGIC
  // ========================================

  const uploadAvatar = async (file) => {
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      toast.error('Avatar must be 2 MB or smaller.');
      return;
    }

    setAvatarBusy(true);

    try {
      const res = await authService.uploadAvatar(file);

      updateUser(res.user);
      toast.success('Avatar updated.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setAvatarBusy(false);
    }
  };

  // ========================================
  // REMOVE AVATAR
  // ORIGINAL API LOGIC
  // ========================================

  const removeAvatar = async () => {
    setAvatarBusy(true);

    try {
      const res = await authService.removeAvatar();

      updateUser(res.user);
      toast.success('Avatar removed.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setAvatarBusy(false);
    }
  };

  // ========================================
  // PAGE UI
  // ========================================

  return (
    <div className="pawzo-profile-page">

      {/* ================================== */}
      {/* 01. PREMIUM PAGE HEADER */}
      {/* ================================== */}

      <header className="pawzo-profile-hero">

        <div className="pawzo-profile-hero-content">

          <div className="pawzo-profile-hero-icon">
            <ShieldCheck
              size={32}
              strokeWidth={2}
              aria-hidden="true"
            />
          </div>

          <div className="pawzo-profile-hero-text">

            <h1>Profile &amp; security</h1>

            <p>
              Manage your personal details, photo and password.
            </p>

          </div>

        </div>

        {/* Decorative background */}

        <div
          className="pawzo-profile-hero-wave"
          aria-hidden="true"
        />

        <PawPrint
          className="pawzo-profile-hero-paw pawzo-profile-hero-paw-one"
          aria-hidden="true"
        />

        <PawPrint
          className="pawzo-profile-hero-paw pawzo-profile-hero-paw-two"
          aria-hidden="true"
        />

        <Sparkles
          className="pawzo-profile-hero-sparkle"
          aria-hidden="true"
        />

      </header>

      {/* ================================== */}
      {/* 02. MAIN TWO-COLUMN LAYOUT */}
      {/* ================================== */}

      <div className="pawzo-profile-layout">

        {/* ================================= */}
        {/* LEFT: PROFILE IDENTITY CARD */}
        {/* ================================= */}

        <Card className="pawzo-profile-identity-card">

          {/* Decorative cover */}

          <div className="pawzo-profile-cover">

            <div className="pawzo-profile-cover-wave" />

            <PawPrint
              className="pawzo-profile-cover-paw"
              aria-hidden="true"
            />

          </div>

          <div className="pawzo-profile-identity-content">

            {/* Profile photo */}

            <div className="pawzo-profile-avatar-area">

              <div className="pawzo-profile-avatar-frame">

                <Avatar
                  src={user?.avatar}
                  name={user?.name}
                  size="xl"
                />

              </div>

              {/* Change avatar button */}

              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={avatarBusy}
                className="pawzo-profile-camera-button"
                aria-label="Change avatar"
                title="Change avatar"
              >
                <Camera
                  size={19}
                  strokeWidth={2.2}
                />
              </button>

              {/* Existing upload input */}

              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) =>
                  uploadAvatar(e.target.files?.[0])
                }
              />

            </div>

            {/* User information */}

            <div className="pawzo-profile-user-info">

              <h2>{user?.name}</h2>

              <p className="pawzo-profile-user-email">
                {user?.email}
              </p>

              {/* Original badges */}

              <div className="pawzo-profile-badges">

                <Badge
                  tone={
                    user?.role === 'admin'
                      ? 'violet'
                      : 'primary'
                  }
                >
                  {user?.role === 'admin'
                    ? 'Admin'
                    : 'Member'}
                </Badge>

                {user?.email_verified_at ? (
                  <Badge tone="green">
                    Email verified
                  </Badge>
                ) : (
                  <Badge tone="amber">
                    Not verified
                  </Badge>
                )}

              </div>

            </div>

            {/* Member since information */}

            <div className="pawzo-profile-member-card">

              <div className="pawzo-profile-member-icon">
                <CalendarDays
                  size={23}
                  strokeWidth={1.9}
                />
              </div>

              <div className="pawzo-profile-member-info">

                <span>Member since</span>

                <strong>
                  {formatDate(user?.created_at)}
                </strong>

              </div>

            </div>

            {/* Existing remove photo button */}

            {user?.avatar && (

              <div className="pawzo-profile-remove-area">

                <Button
                  size="sm"
                  variant="danger-ghost"
                  icon={Trash2}
                  loading={avatarBusy}
                  onClick={removeAvatar}
                >
                  Remove photo
                </Button>

              </div>

            )}

          </div>

        </Card>

        {/* ================================= */}
        {/* RIGHT: FORMS */}
        {/* ================================= */}

        <div className="pawzo-profile-settings">

          {/* ============================== */}
          {/* 03. PERSONAL DETAILS */}
          {/* ============================== */}

          <Card className="pawzo-profile-details-card">

            <div className="pawzo-profile-section-header">

              <div className="pawzo-profile-section-icon">
                <UserRound
                  size={25}
                  strokeWidth={2}
                />
              </div>

              <div className="pawzo-profile-section-title">
                <h2>Personal details</h2>
              </div>

            </div>

            <form
              onSubmit={saveProfile}
              className="pawzo-profile-details-form"
              noValidate
            >

              {/* Name and phone */}

              <div className="pawzo-profile-input-row">

                <Input
                  label="Full name"
                  icon={UserRound}
                  {...profile.bind('name')}
                />

                <Input
                  label="Phone"
                  type="tel"
                  icon={Phone}
                  {...profile.bind('phone')}
                />

              </div>

              {/* Email remains disabled */}

              <Input
                label="Email"
                icon={Mail}
                value={user?.email || ''}
                disabled
                hint="Email can't be changed."
              />

              {/* Save button */}

              <div className="pawzo-profile-form-actions">

                <Button
                  type="submit"
                  icon={Save}
                  loading={saving}
                >
                  Save changes
                </Button>

              </div>

            </form>

          </Card>

          {/* ============================== */}
          {/* 04. CHANGE PASSWORD */}
          {/* ============================== */}

          <Card className="pawzo-profile-password-card">

            <div className="pawzo-profile-section-header">

              <div className="pawzo-profile-section-icon">
                <KeyRound
                  size={25}
                  strokeWidth={2}
                />
              </div>

              <div className="pawzo-profile-section-title">

                <h2>Change password</h2>

                <p>
                  Other devices will be signed out.
                </p>

              </div>

            </div>

            {/* Existing social login notice */}

            {(user?.google_id || user?.facebook_id) && (

              <Alert
                tone="info"
                className="mb-4"
              >
                You signed up with social login — use
                “Forgot password” on the sign-in page
                to set a password first.
              </Alert>

            )}

            <form
              onSubmit={changePassword}
              className="pawzo-profile-password-form"
              noValidate
            >

              {/* Password inputs */}

              <div className="pawzo-profile-password-inputs">

                <Input
                  label="Current password"
                  type="password"
                  autoComplete="current-password"
                  {...pw.bind('current_password')}
                />

                <Input
                  label="New password"
                  type="password"
                  autoComplete="new-password"
                  {...pw.bind('password')}
                />

                <Input
                  label="Confirm"
                  type="password"
                  autoComplete="new-password"
                  {...pw.bind('password_confirmation')}
                />

              </div>

              {/* Original update button */}

              <div className="pawzo-profile-form-actions">

                <Button
                  type="submit"
                  loading={changing}
                  icon={KeyRound}
                >
                  Update password
                </Button>

              </div>

            </form>

          </Card>

        </div>

      </div>

    </div>
  );
}
