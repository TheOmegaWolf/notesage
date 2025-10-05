// pages/index.js
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import NoteSage from './page';
import Link from "next/link";

export default function Home() {
  const { data: session, status } = useSession();
  const router = useRouter();


  // 2FA enforcement logic
  const [checked2FA, setChecked2FA] = useState(false);
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/login");
      return;
    }
    if (status === "authenticated" && session?.user?.twoFactorEnabled) {
      // Check if 2FA is verified for this session (e.g., via localStorage)
      if (typeof window !== 'undefined') {
        const verified = localStorage.getItem('2fa_verified');
        if (verified !== 'true') {
          router.replace('/auth/2fa-verify');
          return;
        }
      }
    }
    setChecked2FA(true);
  }, [status, session, router]);

  if (status === "loading" || (session?.user?.twoFactorEnabled && !checked2FA)) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'radial-gradient(1200px 600px at 20% 0%, #0b0f1a, #06080f)',
        color: '#e6e9ef'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: '50px',
            height: '50px',
            border: '4px solid rgba(255,255,255,.2)',
            borderTopColor: '#7c3aed',
            borderRadius: '50%',
            margin: '0 auto 1rem',
            animation: 'spin 1s linear infinite'
          }} />
          <p>Loading...</p>
        </div>
        <style jsx>{`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  return (
    <>
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        background: 'rgba(11, 15, 26, 0.95)',
        backdropFilter: 'blur(10px)',
        borderBottom: '1px solid rgba(255,255,255,0.1)',
        padding: '1rem 2rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        zIndex: 1000
      }}>
        <div style={{ color: '#e6e9ef' }}>
          Welcome, <strong>{session.user?.name || session.user?.email}</strong>
        </div>
        <Link href="/history" className="text-blue-400 hover:underline">Chat History</Link>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          {!session.user?.twoFactorEnabled && (
            <Link href="/settings/2fa" style={{
              padding: '0.5rem 1rem',
              borderRadius: '8px',
              background: 'rgba(124, 58, 237, 0.2)',
              border: '1px solid rgba(124, 58, 237, 0.4)',
              color: '#7c3aed',
              textDecoration: 'none',
              fontSize: '0.9rem',
              fontWeight: 600,
              transition: 'all 0.2s ease'
            }}>
              🔒 Enable 2FA
            </Link>
          )}
          <button
            onClick={() => signOut({ callbackUrl: '/auth/login' })}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: '8px',
              background: 'rgba(239, 68, 68, 0.2)',
              border: '1px solid rgba(239, 68, 68, 0.4)',
              color: '#ef4444',
              cursor: 'pointer',
              fontSize: '0.9rem',
              fontWeight: 600,
              transition: 'all 0.2s ease'
            }}
          >
            Logout
          </button>
        </div>
      </div>
      <div style={{ paddingTop: '70px' }}>
        <NoteSage />
      </div>
    </>
  );
}