// pages/settings/2fa.js
import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import toast, { Toaster } from 'react-hot-toast';
import styles from '@/styles/Auth.module.css';

export default function TwoFactorAuth() {
  const { data: session, status, update } = useSession();
  const router = useRouter();
  const [qrCode, setQrCode] = useState('');
  const [secret, setSecret] = useState('');
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [setupComplete, setSetupComplete] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login');
    }
  }, [status, router]);

  const setupTwoFactor = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/auth/2fa/setup', {
        method: 'POST',
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Setup failed');
      }

      setQrCode(data.qrCode);
      setSecret(data.secret);
      setSetupComplete(true);
      toast.success('Scan the QR code with your authenticator app');
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const verifyAndEnable = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch('/api/auth/2fa/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Verification failed');
      }

      toast.success('2FA enabled successfully!');
      await update();
      setTimeout(() => router.push('/'), 2000);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  if (status === 'loading') {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'radial-gradient(1200px 600px at 20% 0%, #0b0f1a, #06080f)',
        color: '#e6e9ef'
      }}>
        Loading...
      </div>
    );
  }

  return (
    <div className={styles.authContainer}>
      <Toaster position="top-center" />
      <div className={styles.authBox}>
        <h1 className={styles.authTitle}>Two-Factor Authentication</h1>
        <p className={styles.authSubtitle}>Secure your account with 2FA</p>

        {!setupComplete ? (
          <div>
            <p style={{ marginBottom: '1.5rem', color: '#9ca3af' }}>
              Enable two-factor authentication to add an extra layer of security to your account.
            </p>
            <button
              onClick={setupTwoFactor}
              className={styles.btnPrimary}
              disabled={loading}
            >
              {loading ? 'Setting up...' : 'Setup 2FA'}
            </button>
          </div>
        ) : (
          <div>
            <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
              <img src={qrCode} alt="QR Code" style={{ maxWidth: '250px', margin: '0 auto' }} />
              <p style={{ marginTop: '1rem', fontSize: '0.9rem', color: '#9ca3af' }}>
                Scan this QR code with your authenticator app
                <br />
                (Google Authenticator, Authy, etc.)
              </p>
              <p style={{ 
                marginTop: '1rem', 
                padding: '0.5rem', 
                background: 'rgba(255,255,255,0.05)', 
                borderRadius: '4px',
                fontFamily: 'monospace',
                fontSize: '0.85rem',
                wordBreak: 'break-all'
              }}>
                Manual key: {secret}
              </p>
            </div>

            <form onSubmit={verifyAndEnable} className={styles.form}>
              <div className={styles.inputGroup}>
                <label className={styles.label}>Enter 6-digit code</label>
                <input
                  type="text"
                  value={token}
                  onChange={(e) => setToken(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className={styles.input}
                  placeholder="123456"
                  maxLength="6"
                  required
                />
              </div>

              <button
                type="submit"
                className={styles.btnPrimary}
                disabled={loading || token.length !== 6}
              >
                {loading ? 'Verifying...' : 'Verify & Enable'}
              </button>
            </form>
          </div>
        )}

        <button
          onClick={() => router.push('/')}
          style={{
            marginTop: '1rem',
            background: 'transparent',
            border: 'none',
            color: '#7c3aed',
            cursor: 'pointer',
            textDecoration: 'underline'
          }}
        >
          ← Back to Home
        </button>
      </div>
    </div>
  );
}