import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { auth } from '../firebase';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification,
} from 'firebase/auth';

export default function Auth() {
  const [isLogin,       setIsLogin]       = useState(true);
  const [showPopup,     setShowPopup]     = useState(false);
  const [userName,      setUserName]      = useState('');
  const [email,         setEmail]         = useState('');
  const [password,      setPassword]      = useState('');
  const [errorMessage,  setErrorMessage]  = useState('');
  const [isLoading,     setIsLoading]     = useState(false);

  const navigate   = useNavigate();
  const isDarkMode = localStorage.getItem('aiMedicalTheme') === 'dark';

  const theme = {
    bg:       isDarkMode ? '#121212' : '#f4f7f6',
    cardBg:   isDarkMode ? '#1e1e1e' : '#ffffff',
    textMain: isDarkMode ? '#f1f1f1' : '#333333',
    textMuted:isDarkMode ? '#aaaaaa' : '#777777',
    inputBg:  isDarkMode ? '#2d2d2d' : '#f9f9f9',
    border:   isDarkMode ? '#333333' : '#dddddd',
    primary:  '#0277bd',
    danger:   '#e63946',
    success:  '#28a745',
  };

  // Redirect already-logged-in users straight to chat
  useEffect(() => {
    if (localStorage.getItem('aiMedicalLoggedIn') === 'true') {
      navigate('/chat');
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setIsLoading(true);

    if (!isLogin) {
      // ── SIGN UP ──────────────────────────────────────────────────────────
      try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await sendEmailVerification(userCredential.user);
        localStorage.setItem('aiMedicalTempName', userName);
        setShowPopup(true);
      } catch (error) {
        if (error.code === 'auth/email-already-in-use') {
          setErrorMessage('This email is already registered. Please login.');
        } else if (error.code === 'auth/weak-password') {
          setErrorMessage('Password must be at least 6 characters long.');
        } else {
          setErrorMessage('Something went wrong. Please try again.');
        }
      }
    } else {
      // ── LOGIN ─────────────────────────────────────────────────────────────
      try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);

        if (!userCredential.user.emailVerified) {
          setErrorMessage('Please verify your email first. Check your inbox or spam folder.');
          setIsLoading(false);
          return;
        }

        const savedName = localStorage.getItem('aiMedicalTempName') || 'Patient';
        localStorage.setItem('aiMedicalLoggedIn',   'true');
        localStorage.setItem('aiMedicalUserName',   savedName);
        localStorage.setItem('aiMedicalUserEmail',  userCredential.user.email);
        localStorage.removeItem('aiMedicalChat');

        navigate('/chat');
      } catch (error) {
        if (
          error.code === 'auth/user-not-found'    ||
          error.code === 'auth/wrong-password'    ||
          error.code === 'auth/invalid-credential'
        ) {
          setErrorMessage('Invalid email or password. Please try again.');
        } else {
          setErrorMessage('Login failed. Please try again.');
        }
      }
    }

    setIsLoading(false);
  };

  const closePopupAndSwitch = () => {
    setShowPopup(false);
    setIsLogin(true);
    setUserName('');
    setEmail('');
    setPassword('');
  };

  const inputStyle = {
    padding: '15px', borderRadius: '8px',
    border: `1px solid ${theme.border}`,
    backgroundColor: theme.inputBg,
    color: theme.textMain, fontSize: '15px',
    outline: 'none', width: '100%', boxSizing: 'border-box',
  };

  return (
    <div style={{
      position: 'absolute', top: 0, left: 0,
      width: '100vw', minHeight: '100vh',
      backgroundColor: theme.bg, color: theme.textMain,
      display: 'flex', flexDirection: 'column',
      justifyContent: 'center', alignItems: 'center',
      fontFamily: 'Arial, sans-serif', margin: 0, padding: 0,
    }}>
      <div style={{ position: 'absolute', top: '20px', left: '30px' }}>
        <Link to="/" style={{ textDecoration: 'none', color: theme.primary, fontWeight: 'bold', fontSize: '16px' }}>
          ← Back to Home
        </Link>
      </div>

      <div style={{
        backgroundColor: theme.cardBg,
        padding: '40px 50px', borderRadius: '15px',
        boxShadow: isDarkMode ? '0 10px 30px rgba(0,0,0,0.5)' : '0 10px 30px rgba(0,0,0,0.08)',
        width: '100%', maxWidth: '420px', textAlign: 'center',
        borderTop: `5px solid ${theme.primary}`,
      }}>
        <div style={{ fontSize: '40px', marginBottom: '10px' }}>🩺</div>

        <h2 style={{ margin: '0 0 8px 0', fontSize: '26px' }}>
          {isLogin ? 'Welcome Back' : 'Create Account'}
        </h2>
        <p style={{ color: theme.textMuted, marginBottom: '25px', fontSize: '15px' }}>
          {isLogin
            ? 'Login to access your AI Medical Assistant'
            : 'Sign up to get personalized medical advice'}
        </p>

        {errorMessage && (
          <div style={{
            backgroundColor: 'rgba(230,57,70,0.1)', color: theme.danger,
            padding: '12px', borderRadius: '8px', marginBottom: '20px',
            fontSize: '14px', border: `1px solid ${theme.danger}`, textAlign: 'left',
          }}>
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          {!isLogin && (
            <input
              type="text"
              placeholder="Full Name"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              required
              style={inputStyle}
            />
          )}
          <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={inputStyle}
          />
          <input
            type="password"
            placeholder="Password (min 6 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength="6"
            style={inputStyle}
          />
          <button
            type="submit"
            disabled={isLoading}
            style={{
              backgroundColor: isLoading ? theme.textMuted : theme.primary,
              color: 'white', padding: '15px', borderRadius: '8px',
              border: 'none', fontSize: '16px', fontWeight: 'bold',
              cursor: isLoading ? 'not-allowed' : 'pointer', marginTop: '5px',
            }}
          >
            {isLoading ? 'Processing... ⏳' : isLogin ? 'Login 🚀' : 'Sign Up 🚀'}
          </button>
        </form>

        <div style={{ marginTop: '25px', color: theme.textMuted, fontSize: '14px' }}>
          {isLogin ? "Don't have an account? " : 'Already have an account? '}
          <span
            onClick={() => { setIsLogin(!isLogin); setErrorMessage(''); }}
            style={{ color: theme.primary, fontWeight: 'bold', cursor: 'pointer', textDecoration: 'underline' }}
          >
            {isLogin ? 'Sign Up' : 'Login'}
          </span>
        </div>
      </div>

      {/* Email Verification Popup */}
      {showPopup && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
          backgroundColor: 'rgba(0,0,0,0.6)',
          display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 100,
        }}>
          <div style={{
            backgroundColor: theme.cardBg, padding: '35px 40px', borderRadius: '15px',
            textAlign: 'center', maxWidth: '360px',
            borderTop: `5px solid ${theme.success}`,
          }}>
            <div style={{ fontSize: '50px', marginBottom: '15px' }}>📧</div>
            <h3 style={{ margin: '0 0 10px 0', fontSize: '22px' }}>Verify Your Email</h3>
            <p style={{ color: theme.textMuted, marginBottom: '25px', fontSize: '15px', lineHeight: '1.6' }}>
              A verification link has been sent to <strong>{email}</strong>.
              Please check your inbox (or spam folder) and click the link before logging in.
            </p>
            <button
              onClick={closePopupAndSwitch}
              style={{
                backgroundColor: theme.success, color: 'white',
                padding: '12px 30px', borderRadius: '25px', border: 'none',
                fontSize: '16px', fontWeight: 'bold', cursor: 'pointer',
              }}
            >
              Go to Login
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
