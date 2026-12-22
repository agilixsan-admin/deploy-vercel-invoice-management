import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Mail,
  Lock,
  User,
  ArrowRight,
  Loader2,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { authService } from '../../services/authService';
import PasswordChecklist from '../../components/PasswordChecklist/PasswordChecklist';
import {
  PASSWORD_MAX_LENGTH,
  PASSWORD_POLICY_MESSAGE,
  isPasswordPolicyValid,
} from '../../lib/validators';
import '../style.css';

const INVALID_LINK_MESSAGE =
  'Link tidak valid atau sudah kedaluwarsa. Minta admin mengirim ulang undangan.';

const getServerMessage = (error) => {
  const msg = error?.response?.data?.message;
  if (Array.isArray(msg) && msg.length > 0) return msg.join(', ');
  if (typeof msg === 'string' && msg) return msg;
  return null;
};

const isInvalidTokenError = (error) => {
  const msg = getServerMessage(error);
  return error?.response?.status === 400 && typeof msg === 'string' && /invalid|expired/i.test(msg);
};

const linkButtonStyle = { textDecoration: 'none' };
const readOnlyInputStyle = { opacity: 0.75, cursor: 'default' };

const SetPassword = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';

  // status: loading | invalid | error | ready | success
  const [status, setStatus] = useState(token ? 'loading' : 'invalid');
  const [loadError, setLoadError] = useState('');
  const [invitation, setInvitation] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (!token) {
      setStatus('invalid');
      return undefined;
    }

    let cancelled = false;
    setStatus('loading');
    setLoadError('');

    authService
      .verifyInvitation(token)
      .then((data) => {
        if (cancelled) return;
        setInvitation(data || {});
        setStatus('ready');
      })
      .catch((error) => {
        if (cancelled) return;
        if (error?.response && error.response.status < 500) {
          // 400/404 etc. → token is invalid or expired
          setStatus('invalid');
        } else {
          // Network failure / server error → let the user retry
          setLoadError(
            getServerMessage(error) ||
              'Tidak dapat terhubung ke server. Periksa koneksi Anda lalu coba lagi.',
          );
          setStatus('error');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [token, reloadKey]);

  const clearError = () => {
    if (errorMessage) setErrorMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!isPasswordPolicyValid(password)) {
      setErrorMessage(PASSWORD_POLICY_MESSAGE);
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage('Password dan konfirmasi password tidak cocok.');
      return;
    }

    setIsSubmitting(true);
    try {
      await authService.setPassword(token, password);
      setStatus('success');
    } catch (error) {
      if (isInvalidTokenError(error)) {
        setStatus('invalid');
      } else {
        setErrorMessage(
          getServerMessage(error) || 'Gagal mengatur password. Silakan coba lagi.',
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const passwordValid = isPasswordPolicyValid(password);
  const confirmMismatch = confirmPassword.length > 0 && password !== confirmPassword;
  const canSubmit = passwordValid && confirmPassword.length > 0 && !confirmMismatch;

  const renderBody = () => {
    if (status === 'loading') {
      return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px', color: '#94a3b8', padding: '24px 0' }}>
          <Loader2 size={20} className="animate-spin" />
          <span>Memeriksa link undangan...</span>
        </div>
      );
    }

    if (status === 'invalid') {
      return (
        <>
          <div className="login-error-alert" role="alert" style={{ marginTop: 0 }}>
            <AlertCircle size={16} className="login-error-icon" />
            <span>{INVALID_LINK_MESSAGE}</span>
          </div>
          <Link to="/login" className="login-button" style={{ ...linkButtonStyle, marginTop: '24px' }}>
            Ke Halaman Login
            <ArrowRight className="login-button-icon" />
          </Link>
        </>
      );
    }

    if (status === 'error') {
      return (
        <>
          <div className="login-error-alert" role="alert" style={{ marginTop: 0 }}>
            <AlertCircle size={16} className="login-error-icon" />
            <span>{loadError}</span>
          </div>
          <button
            type="button"
            className="login-button"
            style={{ marginTop: '24px' }}
            onClick={() => setReloadKey((k) => k + 1)}
          >
            Coba Lagi
          </button>
        </>
      );
    }

    if (status === 'success') {
      return (
        <div style={{ textAlign: 'center' }}>
          <CheckCircle2 size={48} color="#22c55e" style={{ marginBottom: '12px' }} />
          <h2 style={{ color: '#f8fafc', fontSize: '20px', fontWeight: 700, margin: '0 0 8px' }}>
            Password berhasil diatur
          </h2>
          <p className="login-subtitle">
            Silakan login menggunakan email dan password baru Anda.
          </p>
          <Link to="/login" className="login-button" style={{ ...linkButtonStyle, marginTop: '24px' }}>
            Ke Halaman Login
            <ArrowRight className="login-button-icon" />
          </Link>
        </div>
      );
    }

    // status === 'ready'
    return (
      <form onSubmit={handleSubmit} className="login-form" noValidate>
        <div className="login-input-group">
          <label>Nama</label>
          <div className="login-input-wrapper">
            <User className="login-input-icon" />
            <input type="text" value={invitation?.fullName || '-'} readOnly tabIndex={-1} style={readOnlyInputStyle} />
          </div>
        </div>

        <div className="login-input-group">
          <label>Email</label>
          <div className="login-input-wrapper">
            <Mail className="login-input-icon" />
            <input type="email" value={invitation?.email || '-'} readOnly tabIndex={-1} style={readOnlyInputStyle} />
          </div>
        </div>

        <div className="login-input-group">
          <label>Password</label>
          <div className="login-input-wrapper">
            <Lock className="login-input-icon" />
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Huruf, angka, dan simbol"
              aria-describedby="set-password-rules"
              autoComplete="new-password"
              value={password}
              maxLength={PASSWORD_MAX_LENGTH}
              onChange={(e) => {
                setPassword(e.target.value);
                clearError();
              }}
              style={{ paddingRight: '44px' }}
              required
              autoFocus
            />
            <button
              type="button"
              className="password-toggle-btn"
              onClick={() => setShowPassword((v) => !v)}
              title={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
              aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          <div id="set-password-rules">
            <PasswordChecklist password={password} variant="dark" />
          </div>
        </div>

        <div className="login-input-group">
          <label>Konfirmasi Password</label>
          <div className="login-input-wrapper">
            <Lock className="login-input-icon" />
            <input
              type={showConfirm ? 'text' : 'password'}
              placeholder="Ulangi password"
              autoComplete="new-password"
              value={confirmPassword}
              maxLength={PASSWORD_MAX_LENGTH}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                clearError();
              }}
              style={{ paddingRight: '44px' }}
              required
            />
            <button
              type="button"
              className="password-toggle-btn"
              onClick={() => setShowConfirm((v) => !v)}
              title={showConfirm ? 'Sembunyikan password' : 'Tampilkan password'}
              aria-label={showConfirm ? 'Sembunyikan password' : 'Tampilkan password'}
            >
              {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {confirmMismatch && (
            <div className="field-error" role="alert">
              Password dan konfirmasi password tidak cocok.
            </div>
          )}
        </div>

        <button type="submit" className="login-button" disabled={isSubmitting || !canSubmit}>
          {isSubmitting ? (
            <>
              <Loader2 className="login-button-icon animate-spin" />
              Menyimpan...
            </>
          ) : (
            <>
              Atur Password
              <ArrowRight className="login-button-icon" />
            </>
          )}
        </button>

        {errorMessage && (
          <div className="login-error-alert" role="alert">
            <AlertCircle size={16} className="login-error-icon" />
            <span>{errorMessage}</span>
          </div>
        )}
      </form>
    );
  };

  return (
    <div className="login-container">
      <div className="login-background">
        <div className="login-blob blob-1"></div>
        <div className="login-blob blob-2"></div>
      </div>

      <div className="login-card">
        <div className="login-header">
          <div className="login-logo">
            <div className="login-logo-icon"></div>
            <h1>POSAgilix</h1>
          </div>
          <p className="login-subtitle">
            {status === 'ready'
              ? 'Atur password untuk mengaktifkan akun Anda.'
              : 'Aktivasi akun Agilix Console'}
          </p>
        </div>

        {renderBody()}

        {status !== 'success' && (
          <p className="login-footer">
            Sudah punya password? <Link to="/login">Login</Link>
          </p>
        )}
      </div>

      <div style={{ position: 'absolute', bottom: '20px', color: 'rgba(255,255,255,0.7)', fontSize: '12px', fontWeight: '500' }}>
        Agilix Console v{__APP_VERSION__}
      </div>
    </div>
  );
};

export default SetPassword;
