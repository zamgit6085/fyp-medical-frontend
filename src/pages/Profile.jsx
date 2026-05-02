import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';

export default function Profile() {
  const navigate = useNavigate();

  // Security guard — redirect if not logged in
  useEffect(() => {
    if (localStorage.getItem('aiMedicalLoggedIn') !== 'true') {
      navigate('/auth');
    }
  }, [navigate]);

  const userName  = localStorage.getItem('aiMedicalUserName')  || 'Patient';
  const userEmail = localStorage.getItem('aiMedicalUserEmail') || '';

  const [isDarkMode,    setIsDarkMode]    = useState(() => localStorage.getItem('aiMedicalTheme') === 'dark');
  const [age,           setAge]           = useState(() => localStorage.getItem(`aiMedical_Age_${userEmail}`)        || '');
  const [gender,        setGender]        = useState(() => localStorage.getItem(`aiMedical_Gender_${userEmail}`)     || '');
  const [bloodGroup,    setBloodGroup]    = useState(() => localStorage.getItem(`aiMedical_Blood_${userEmail}`)      || '');
  const [allergies,     setAllergies]     = useState(() => localStorage.getItem(`aiMedical_Allergies_${userEmail}`)  || '');
  const [profilePic,    setProfilePic]    = useState(() => localStorage.getItem(`aiMedical_ProfilePic_${userEmail}`) || '');

  const [showSaveModal,   setShowSaveModal]   = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  useEffect(() => {
    localStorage.setItem('aiMedicalTheme', isDarkMode ? 'dark' : 'light');
  }, [isDarkMode]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setProfilePic(reader.result);
    reader.readAsDataURL(file);
  };

  const saveMedicalProfile = (e) => {
    e.preventDefault();
    localStorage.setItem(`aiMedical_Age_${userEmail}`,        age);
    localStorage.setItem(`aiMedical_Gender_${userEmail}`,     gender);
    localStorage.setItem(`aiMedical_Blood_${userEmail}`,      bloodGroup);
    localStorage.setItem(`aiMedical_Allergies_${userEmail}`,  allergies);
    localStorage.setItem(`aiMedical_ProfilePic_${userEmail}`, profilePic);
    setShowSaveModal(true);
  };

  const confirmLogout = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error('Sign out error:', err);
    }
    localStorage.removeItem('aiMedicalLoggedIn');
    localStorage.removeItem('aiMedicalUserName');
    localStorage.removeItem('aiMedicalUserEmail');
    localStorage.removeItem('aiMedicalChat');
    navigate('/');
  };

  const theme = {
    bgGradient: isDarkMode
      ? 'linear-gradient(135deg, #121212 0%, #1a242f 100%)'
      : 'linear-gradient(135deg, #f4f7f6 0%, #e0f7fa 100%)',
    cardBg:   isDarkMode ? '#1e1e1e' : '#ffffff',
    textMain: isDarkMode ? '#f1f1f1' : '#333333',
    textMuted:isDarkMode ? '#aaaaaa' : '#777777',
    border:   isDarkMode ? '#333333' : '#dddddd',
    inputBg:  isDarkMode ? '#2d2d2d' : '#f9f9f9',
    avatarBg: isDarkMode ? '#2d2d2d' : '#e0f7fa',
    primary:  '#0277bd',
    danger:   '#dc3545',
    success:  '#28a745',
  };

  const inputStyle = {
    width: '100%', padding: '12px',
    borderRadius: '8px', border: `1px solid ${theme.border}`,
    backgroundColor: theme.inputBg, color: theme.textMain,
    outline: 'none', marginTop: '5px', boxSizing: 'border-box',
    fontSize: '15px',
  };

  const labelStyle = { fontSize: '13px', color: theme.textMuted, fontWeight: 'bold' };

  return (
    <div style={{
      position: 'absolute', top: 0, left: 0,
      width: '100vw', minHeight: '100vh',
      background: theme.bgGradient, color: theme.textMain,
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      fontFamily: 'Arial, sans-serif', padding: '40px 0',
      overflowY: 'auto', transition: '0.3s',
    }}>

      {/* Top bar */}
      <div style={{
        width: '100%', maxWidth: '600px',
        display: 'flex', justifyContent: 'space-between',
        marginBottom: '20px', padding: '0 20px', boxSizing: 'border-box',
      }}>
        <Link to="/chat" style={{ textDecoration: 'none', color: theme.primary, fontWeight: 'bold', fontSize: '16px' }}>
          ← Back to Chat
        </Link>
        <button
          onClick={() => setShowLogoutModal(true)}
          style={{ background: 'none', border: 'none', color: theme.danger, fontSize: '16px', fontWeight: 'bold', cursor: 'pointer' }}
        >
          🚪 Log Out
        </button>
      </div>

      {/* Profile card */}
      <div style={{
        backgroundColor: theme.cardBg, padding: '40px',
        borderRadius: '15px',
        boxShadow: isDarkMode ? '0 10px 30px rgba(0,0,0,0.5)' : '0 10px 30px rgba(0,0,0,0.08)',
        width: '90%', maxWidth: '600px',
        borderTop: `5px solid ${theme.primary}`,
      }}>

        {/* ── Avatar + user info ─────────────────────────────────────────── */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: '25px',
          borderBottom: `1px solid ${theme.border}`,
          paddingBottom: '30px', marginBottom: '30px',
        }}>
          <div style={{ position: 'relative', flexShrink: 0 }}>
            <div style={{
              width: '100px', height: '100px',
              backgroundColor: theme.avatarBg, borderRadius: '50%',
              display: 'flex', justifyContent: 'center', alignItems: 'center',
              fontSize: profilePic ? '0px' : '45px',
              border: `3px solid ${theme.primary}`, overflow: 'hidden',
            }}>
              {profilePic
                ? <img src={profilePic} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                : '👤'}
            </div>
            <label htmlFor="photo-upload" style={{
              position: 'absolute', bottom: 0, right: 0,
              backgroundColor: theme.primary, color: 'white',
              width: '32px', height: '32px', borderRadius: '50%',
              display: 'flex', justifyContent: 'center', alignItems: 'center',
              cursor: 'pointer', border: `2px solid ${theme.cardBg}`, fontSize: '16px',
            }}>
              📷
            </label>
            <input id="photo-upload" type="file" accept="image/*" onChange={handleImageChange} style={{ display: 'none' }} />
          </div>

          <div style={{ flex: 1 }}>
            <h2 style={{ margin: '0 0 4px 0', fontSize: '24px' }}>{userName}</h2>
            <p style={{ color: theme.success, margin: '0 0 6px 0', fontSize: '13px', fontWeight: 'bold' }}>
              ● Active Member
            </p>
            <p style={{ color: theme.textMuted, margin: '0 0 15px 0', fontSize: '13px' }}>{userEmail}</p>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={() => navigate('/chat')}
                style={{
                  backgroundColor: theme.primary, color: 'white',
                  padding: '8px 16px', borderRadius: '8px',
                  border: 'none', fontSize: '14px', fontWeight: 'bold', cursor: 'pointer',
                }}
              >
                💬 Go to Chat
              </button>
              <button
                onClick={() => setIsDarkMode(!isDarkMode)}
                style={{
                  backgroundColor: 'transparent', color: theme.textMain,
                  padding: '8px 14px', borderRadius: '8px',
                  border: `1px solid ${theme.border}`, fontSize: '14px', cursor: 'pointer',
                }}
              >
                {isDarkMode ? '☀️' : '🌙'}
              </button>
            </div>
          </div>
        </div>

        {/* ── Medical profile form ───────────────────────────────────────── */}
        <h3 style={{ margin: '0 0 20px 0', color: theme.primary, display: 'flex', alignItems: 'center', gap: '8px' }}>
          📋 Patient Medical Profile
        </h3>
        <p style={{ color: theme.textMuted, fontSize: '14px', marginBottom: '20px', marginTop: '-10px' }}>
          Fill out your medical details so the AI can provide more accurate and personalized advice.
        </p>

        <form onSubmit={saveMedicalProfile} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', gap: '15px' }}>
            <div style={{ flex: 1 }}>
              <label style={labelStyle}>Age</label>
              <input type="number" value={age} onChange={(e) => setAge(e.target.value)} placeholder="e.g. 25" style={inputStyle} />
            </div>
            <div style={{ flex: 1 }}>
              <label style={labelStyle}>Gender</label>
              <select value={gender} onChange={(e) => setGender(e.target.value)} style={inputStyle}>
                <option value="">Select...</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div>
            <label style={labelStyle}>Blood Group</label>
            <select value={bloodGroup} onChange={(e) => setBloodGroup(e.target.value)} style={inputStyle}>
              <option value="">Select...</option>
              {['A+','A-','B+','B-','O+','O-','AB+','AB-'].map(g => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </div>

          <div>
            <label style={labelStyle}>Known Allergies / Past Illnesses</label>
            <textarea
              value={allergies}
              onChange={(e) => setAllergies(e.target.value)}
              placeholder="e.g. Allergic to Penicillin, past history of asthma..."
              rows="3"
              style={{ ...inputStyle, resize: 'vertical' }}
            />
            <p style={{ fontSize: '12px', color: theme.textMuted, marginTop: '4px' }}>
              This is used by the AI to avoid suggesting medications that may conflict with your allergies.
            </p>
          </div>

          <button
            type="submit"
            style={{
              backgroundColor: theme.success, color: 'white',
              padding: '15px', borderRadius: '8px', border: 'none',
              fontSize: '16px', fontWeight: 'bold', cursor: 'pointer', marginTop: '5px',
            }}
          >
            💾 Save Medical Profile
          </button>
        </form>
      </div>

      {/* ── Save success modal ─────────────────────────────────────────────── */}
      {showSaveModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
          backgroundColor: 'rgba(0,0,0,0.6)',
          display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 100,
        }}>
          <div style={{
            backgroundColor: theme.cardBg, padding: '35px 40px',
            borderRadius: '15px', textAlign: 'center',
            borderTop: `5px solid ${theme.success}`, maxWidth: '350px',
          }}>
            <div style={{ fontSize: '50px', marginBottom: '15px' }}>✅</div>
            <h3 style={{ margin: '0 0 10px 0', fontSize: '22px' }}>Profile Saved!</h3>
            <p style={{ color: theme.textMuted, marginBottom: '25px', fontSize: '15px' }}>
              Your medical details have been updated. The AI will use these during consultations.
            </p>
            <button
              onClick={() => setShowSaveModal(false)}
              style={{
                backgroundColor: theme.success, color: 'white',
                padding: '10px 30px', borderRadius: '25px',
                border: 'none', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer',
              }}
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* ── Logout modal ───────────────────────────────────────────────────── */}
      {showLogoutModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
          backgroundColor: 'rgba(0,0,0,0.6)',
          display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 100,
        }}>
          <div style={{
            backgroundColor: theme.cardBg, padding: '30px',
            borderRadius: '15px', textAlign: 'center',
            borderTop: `5px solid ${theme.danger}`, maxWidth: '350px', width: '90%',
          }}>
            <div style={{ fontSize: '50px', marginBottom: '15px' }}>🚪</div>
            <h3 style={{ margin: '0 0 10px 0', fontSize: '22px' }}>Logging Out?</h3>
            <p style={{ color: theme.textMuted, marginBottom: '25px', fontSize: '15px' }}>
              Are you sure you want to log out?
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '15px' }}>
              <button
                onClick={() => setShowLogoutModal(false)}
                style={{
                  backgroundColor: 'transparent', color: theme.textMain,
                  padding: '10px 20px', borderRadius: '8px',
                  border: `1px solid ${theme.border}`, cursor: 'pointer', fontSize: '15px',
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
