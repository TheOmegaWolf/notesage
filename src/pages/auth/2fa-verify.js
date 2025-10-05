import { useState } from 'react';
import { useRouter } from 'next/router';
import { signOut, useSession } from 'next-auth/react';
import toast, { Toaster } from 'react-hot-toast';
import styles from '@/styles/Auth.module.css';

export default function TwoFAVerify() {
  const router = useRouter();
  const { data: session } = useSession();
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/auth/2fa/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Verification failed');
      toast.success('2FA verified!');
      if (typeof window !== 'undefined') {
        localStorage.setItem('2fa_verified', 'true');
      }
      router.push('/');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.authContainer}>
      <Toaster position="top-center" />
      <div className={styles.authBox}>
        <h1 className={styles.authTitle}>Two-Factor Verification</h1>
        <p className={styles.authSubtitle}>Enter your 2FA code to continue</p>
        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.inputGroup}>
            <label className={styles.label}>2FA Code</label>
            <input
              type="text"
              value={token}
              onChange={e => setToken(e.target.value.replace(/\D/g, '').slice(0, 6))}
              className={styles.input}
              placeholder="123456"
              maxLength={6}
              required
            />
          </div>
          <button type="submit" className={styles.btnPrimary} disabled={loading || token.length !== 6}>
            {loading ? 'Verifying...' : 'Verify'}
          </button>
        </form>
        <button
          onClick={() => signOut({ callbackUrl: '/auth/login' })}
          className={styles.btnSecondary}
          style={{ marginTop: '1rem' }}
        >
          Cancel & Logout
        </button>
      </div>
    </div>
  );
}
