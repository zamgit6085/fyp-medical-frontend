import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';

export default function Home() {
  const navigate = useNavigate();

  const [isLoggedIn,      setIsLoggedIn]      = useState(() => localStorage.getItem('aiMedicalLoggedIn') === 'true');
  const [isDarkMode,      setIsDarkMode]      = useState(() => localStorage.getItem('aiMedicalTheme') === 'dark');
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  useEffect(() => {
    localStorage.setItem('aiMedicalTheme', isDarkMode ? 'dark' : 'light');
  }, [isDarkMode]);

  const handleConsultationClick = () => navigate(isLoggedIn ? '/chat' : '/auth');

  // ✅ FIX: Home logout now also signs out from Firebase (was only clearing localStorage)
  const confirmLogout = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error('Firebase sign out error:', err);
    }
    localStorage.removeItem('aiMedicalLoggedIn');
    localStorage.removeItem('aiMedicalUserName');
    localStorage.removeItem('aiMedicalUserEmail');
    localStorage.removeItem('aiMedicalAge');
    localStorage.removeItem('aiMedicalGender');
    localStorage.removeItem('aiMedicalBlood');
    localStorage.removeItem('aiMedicalAllergies');
    localStorage.removeItem('aiMedicalChat');
    localStorage.removeItem('aiMedicalHistory');
    setIsLoggedIn(false);
    setShowLogoutModal(false);
  };

  const theme = {
    bg:          isDarkMode ? '#121212'  : '#ffffff',
    navBg:       isDarkMode ? '#1f1f1f'  : 'white',
    heroBg:      isDarkMode ? '#1a242f'  : '#e0f7fa',
    cardBg:      isDarkMode ? '#1e1e1e'  : '#ffffff',
    textMain:    isDarkMode ? '#f1f1f1'  : '#333333',
    textHeading: isDarkMode ? '#64b5f6'  : '#01579b',
    textMuted:   isDarkMode ? '#aaaaaa'  : '#555555',
    border:      isDarkMode ? '#333333'  : '#eeeeee',
    heroBorder:  isDarkMode ? '#2c3e50'  : '#b2ebf2',
    danger:      '#dc3545',
    primary:     '#0277bd',
  };

  const btnStyle = {
    base: {
      background: 'transparent', border: 'none',
      color: theme.textMain, fontWeight: 'bold',
      fontSize: '16px', cursor: 'pointer',
    },
    danger: {
      background: 'transparent', border: 'none',
      color: theme.danger, fontWeight: 'bold',
      fontSize: '16px', cursor: 'pointer',
    },
  };

  return (
    <div style={{
      position: 'absolute', top: 0, left: 0,
      width: '100vw', minHeight: '100vh', overflowX: 'hidden',
      fontFamily: 'Arial, sans-serif',
      backgroundColor: theme.bg, color: theme.textMain,
      display: 'flex', flexDirection: 'column',
      margin: 0, padding: 0, transition: '0.3s',
    }}>

      {/* ── NAV ──────────────────────────────────────────────────────────────── */}
      <nav style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '20px 50px',
        backgroundColor: theme.navBg, borderBottom: `1px solid ${theme.border}`,
        transition: '0.3s',
      }}>
        <div style={{ fontSize: '22px', fontWeight: '900', color: theme.textHeading, letterSpacing: '1px' }}>
          🩺 AI Driven Medical Chat-bot
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          {!isLoggedIn ? (
            <Link to="/auth" style={{ textDecoration: 'none', color: theme.textMain, fontWeight: 'bold', fontSize: '16px' }}>
              Login / Signup
            </Link>
          ) : (
            <>
              <Link to="/profile" style={{ textDecoration: 'none', ...btnStyle.base }}>My Profile</Link>
              <button onClick={() => setShowLogoutModal(true)} style={btnStyle.danger}>Log Out</button>
            </>
          )}
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            style={{
              cursor: 'pointer', background: 'transparent',
              border: `1px solid ${theme.border}`, borderRadius: '20px',
              padding: '8px 15px', color: theme.textMain, fontSize: '15px',
              display: 'flex', alignItems: 'center', gap: '5px', fontWeight: 'bold',
            }}
          >
            {isDarkMode ? '☀️ Light' : '🌙 Dark'}
          </button>
        </div>
      </nav>

      {/* ── HERO ─────────────────────────────────────────────────────────────── */}
      <div style={{
        flex: 1, display: 'flex', flexDirection: 'column',
        justifyContent: 'center', alignItems: 'center',
        textAlign: 'center', padding: '60px 20px',
        backgroundColor: theme.heroBg,
        borderBottom: `1px solid ${theme.heroBorder}`, transition: '0.3s',
      }}>
        <h1 style={{
          fontSize: '52px', color: theme.textHeading,
          marginBottom: '20px', fontWeight: '900',
          maxWidth: '800px', lineHeight: '1.2',
        }}>
          Your Personal AI Medical Assistant
        </h1>
        <p style={{
          fontSize: '19px', color: theme.textMuted,
          maxWidth: '640px', margin: '0 auto 40px auto', lineHeight: '1.7',
        }}>
          Get instant, AI-driven symptom analysis and preliminary medical advice 24/7.
          Describe your symptoms and receive structured guidance within seconds.
        </p>
        <button
          onClick={handleConsultationClick}
          style={{
            cursor: 'pointer', border: 'none',
            backgroundColor: theme.primary, color: 'white',
            padding: '16px 44px', borderRadius: '30px',
            fontSize: '18px', fontWeight: 'bold', transition: '0.3s',
          }}
        >
          Start Free Consultation 🚀
        </button>
      </div>

      {/* ── FEATURE CARDS ────────────────────────────────────────────────────── */}
      <div style={{
        display: 'flex', justifyContent: 'center',
        gap: '30px', padding: '50px 20px', flexWrap: 'wrap',
        backgroundColor: theme.bg,
      }}>
        {[
          { icon: '⚡', title: 'Instant Analysis',      color: theme.primary },
          { icon: '🔒', title: 'Private & Secure',      color: '#28a745'     },
          { icon: '💊', title: 'Allergy-Aware Advice',  color: '#e67e22'     },
          { icon: '📋', title: 'Consultation History',  color: '#8e44ad'     },
        ].map((f) => (
          <div
            key={f.title}
            style={{
              backgroundColor: theme.cardBg, padding: '30px 25px',
              borderRadius: '15px', width: '200px', textAlign: 'center',
              boxShadow: '0 4px 10px rgba(0,0,0,0.05)',
              borderTop: `4px solid ${f.color}`,
            }}
          >
            <div style={{ fontSize: '40px', marginBottom: '12px' }}>{f.icon}</div>
            <h3 style={{ color: theme.textMain, fontSize: '16px', margin: 0 }}>{f.title}</h3>
          </div>
        ))}
      </div>

      {/* ── FOOTER ───────────────────────────────────────────────────────────── */}
      <footer style={{
        textAlign: 'center', padding: '20px',
        backgroundColor: theme.navBg, color: theme.textMuted,
        fontSize: '14px', borderTop: `1px solid ${theme.border}`,
      }}>
        © 2026 AI Driven Medical Chat-bot · PMAS-Arid Agriculture University Rawalpindi
      </footer>

      {/* ── LOGOUT MODAL ─────────────────────────────────────────────────────── */}
      {showLogoutModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
          backgroundColor: 'rgba(0,0,0,0.6)',
          display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000,
        }}>
          <div style={{
            backgroundColor: theme.cardBg, padding: '35px',
            borderRadius: '15px', textAlign: 'center',
            borderTop: `5px solid ${theme.danger}`,
            maxWidth: '350px', width: '90%',
          }}>
            <div style={{ fontSize: '50px', marginBottom: '15px' }}>🚪</div>
            <h3 style={{ margin: '0 0 10px 0', color: theme.textMain, fontSize: '22px' }}>Logging Out?</h3>
            <p style={{ color: theme.textMuted, marginBottom: '25px', fontSize: '15px', lineHeight: '1.5' }}>
              Are you sure you want to log out of your Medical Assistant account?
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '15px' }}>
              <button
                onClick={() => setShowLogoutModal(false)}
                style={{
                  backgroundColor: 'transparent', color: theme.textMain,
                  padding: '10px 20px', borderRadius: '8px',
                  border: `1px solid ${theme.border}`, fontSize: '15px', cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                onClick={confirmLogout}
                style={{
                  backgroundColor: theme.danger, color: 'white',
                  padding: '10px 20px', borderRadius: '8px',
                  border: 'none', fontSize: '15px', fontWeight: 'bold', cursor: 'pointer',
                }}
              >
                Yes, Log Out
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
