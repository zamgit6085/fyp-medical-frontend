import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

// ✅ FIX 1: Removed direct browser-side Gemini SDK import.
// The frontend now calls our FastAPI backend which handles Gemini.
// This matches the documented 3-tier architecture:
//   React → FastAPI → Gemini → SQLite

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000';

export default function Chat() {
  const navigate = useNavigate();

  // Security guard — redirect if not logged in
  useEffect(() => {
    if (localStorage.getItem('aiMedicalLoggedIn') !== 'true') {
      navigate('/auth');
    }
  }, [navigate]);

  const storedName  = localStorage.getItem('aiMedicalUserName')  || 'Guest';
  const userEmail   = localStorage.getItem('aiMedicalUserEmail') || '';

  const defaultMsg = {
    sender: 'ai',
    text: `Hello ${storedName}! I am your AI Medical Assistant. How are you feeling today?`,
  };

  const [messages, setMessages] = useState(() => {
    const saved = localStorage.getItem('aiMedicalChat');
    return saved ? JSON.parse(saved) : [defaultMsg];
  });

  const [chatHistory, setChatHistory] = useState(() => {
    const savedHist = localStorage.getItem('aiMedicalHistory');
    return savedHist ? JSON.parse(savedHist) : [];
  });

  const [currentChatId,  setCurrentChatId]  = useState(null);
  const [userProfilePic, setUserProfilePic] = useState(
    () => localStorage.getItem(`aiMedical_ProfilePic_${userEmail}`) || null
  );

  const [inputText,      setInputText]      = useState('');
  const [isTyping,       setIsTyping]       = useState(false);
  const [isSidebarOpen,  setIsSidebarOpen]  = useState(true);
  const [isDarkMode,     setIsDarkMode]     = useState(
    () => localStorage.getItem('aiMedicalTheme') === 'dark'
  );

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [chatToDelete,    setChatToDelete]    = useState(null);
  const [editingChatId,   setEditingChatId]   = useState(null);
  const [editingTitle,    setEditingTitle]    = useState('');
  const [showDisclaimer,  setShowDisclaimer]  = useState(false);

  // ✅ Show disclaimer once per user
  useEffect(() => {
    if (userEmail && localStorage.getItem(`aiMedical_DisclaimerSeen_${userEmail}`) !== 'true') {
      setShowDisclaimer(true);
    }
  }, [userEmail]);

  const acceptDisclaimer = () => {
    localStorage.setItem(`aiMedical_DisclaimerSeen_${userEmail}`, 'true');
    setShowDisclaimer(false);
  };

  const messagesEndRef = useRef(null);

  // Persist state to localStorage
  useEffect(() => { localStorage.setItem('aiMedicalHistory', JSON.stringify(chatHistory)); }, [chatHistory]);
  useEffect(() => { localStorage.setItem('aiMedicalChat',    JSON.stringify(messages));    }, [messages]);
  useEffect(() => { localStorage.setItem('aiMedicalTheme',   isDarkMode ? 'dark' : 'light'); }, [isDarkMode]);
  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, isTyping]);

  // ─── Chat history actions ──────────────────────────────────────────────────

  const handleDeleteClick = (id, e) => {
    e.stopPropagation();
    setChatToDelete(id);
    setShowDeleteModal(true);
  };

  const confirmDelete = () => {
    if (chatToDelete !== null) {
      setChatHistory(chatHistory.filter(c => c.id !== chatToDelete));
      if (currentChatId === chatToDelete) {
        setMessages([defaultMsg]);
        setCurrentChatId(null);
      }
    }
    setShowDeleteModal(false);
    setChatToDelete(null);
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
    setChatToDelete(null);
  };

  const startEditing = (id, currentTitle, e) => {
    e.stopPropagation();
    setEditingChatId(id);
    setEditingTitle(currentTitle);
  };

  const saveEdit = (id, e) => {
    if (e) e.stopPropagation();
    if (editingTitle.trim() !== '') {
      setChatHistory(chatHistory.map(c => c.id === id ? { ...c, title: editingTitle } : c));
    }
    setEditingChatId(null);
  };

  const cancelEdit = (e) => {
    if (e) e.stopPropagation();
    setEditingChatId(null);
  };

  // ─── AI response via FastAPI backend ──────────────────────────────────────
  // ✅ FIX 2: Frontend now POSTs to FastAPI backend instead of calling
  // Gemini directly. This means:
  //   - No API key exposed in the browser
  //   - Every consultation is saved to SQLite via the backend
  //   - Architecture matches the documentation exactly

  const getAIResponse = async (userMessage) => {
    try {
      const patientAllergies =
        localStorage.getItem(`aiMedical_Allergies_${userEmail}`) || 'None';

      const response = await fetch(`${BACKEND_URL}/api/consultation`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          symptoms:  userMessage,
          allergies: patientAllergies,
        }),
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.detail || `Server error ${response.status}`);
      }

      const data = await response.json();
      return data.ai_response;

    } catch (error) {
      console.error('Backend error:', error.message);
      return `⚠️ Could not connect to the medical server.\n\nPlease make sure the backend is running at ${BACKEND_URL} and try again.`;
    }
  };

  // ─── Send message ──────────────────────────────────────────────────────────

  const startNewChat = () => {
    setMessages([defaultMsg]);
    setCurrentChatId(null);
    setInputText('');
  };

  const sendMsg = async () => {
    if (!inputText.trim() || isTyping) return;
    const text = inputText.trim();

    const updatedMessages = [...messages, { sender: 'user', text }];
    setMessages(updatedMessages);
    setInputText('');
    setIsTyping(true);

    const aiReply = await getAIResponse(text);
    const finalMessages = [...updatedMessages, { sender: 'ai', text: aiReply }];

    setIsTyping(false);
    setMessages(finalMessages);

    if (currentChatId === null) {
      const newId = Date.now();
      setChatHistory(prev => [
        { id: newId, title: text.substring(0, 20) + '...', savedChat: finalMessages },
        ...prev,
      ]);
      setCurrentChatId(newId);
    } else {
      setChatHistory(prev =>
        prev.map(c => c.id === currentChatId ? { ...c, savedChat: finalMessages } : c)
      );
    }
  };

  // ─── Theme ────────────────────────────────────────────────────────────────

  const theme = {
    bg:      isDarkMode ? '#121212' : '#fafbfc',
    side:    isDarkMode ? '#1e1e1e' : '#f0f4f8',
    head:    isDarkMode ? '#1f1f1f' : '#ffffff',
    text:    isDarkMode ? '#f1f1f1' : '#333333',
    border:  isDarkMode ? '#333333' : '#dddddd',
    bubble:  isDarkMode ? '#2d2d2d' : '#ffffff',
    inputBg: isDarkMode ? '#2d2d2d' : '#f9f9f9',
    muted:   isDarkMode ? '#aaaaaa' : '#888888',
    danger:  '#dc3545',
    primary: '#0277bd',
  };

  // ─── Render ───────────────────────────────────────────────────────────────

  return (
    <div style={{
      position: 'absolute', top: 0, left: 0, width: '100vw', height: '100vh',
      display: 'flex', fontFamily: 'Arial, sans-serif',
      backgroundColor: theme.bg, color: theme.text,
      overflow: 'hidden', margin: 0, padding: 0,
    }}>

      {/* ── SIDEBAR ────────────────────────────────────────────────────────── */}
      <div style={{
        width: isSidebarOpen ? '280px' : '0px',
        backgroundColor: theme.side,
        borderRight: isSidebarOpen ? `1px solid ${theme.border}` : 'none',
        transition: '0.3s', overflow: 'hidden',
        display: 'flex', flexDirection: 'column', flexShrink: 0,
      }}>
        <div style={{ width: '280px', display: 'flex', flexDirection: 'column', height: '100%' }}>
          <div style={{ padding: '20px' }}>
            <button
              onClick={startNewChat}
              style={{
                width: '100%', padding: '12px',
                backgroundColor: theme.primary, color: 'white',
                border: 'none', borderRadius: '8px',
                cursor: 'pointer', fontWeight: 'bold', fontSize: '15px',
              }}
            >
              ➕ New Chat
            </button>
          </div>

          <div style={{ flex: 1, overflowY: 'auto', padding: '0 15px' }}>
            <p style={{ fontSize: '12px', color: theme.muted, fontWeight: 'bold', letterSpacing: '0.05em' }}>
              RECENT CHATS
            </p>

            {chatHistory.length === 0 && (
              <p style={{ fontSize: '13px', color: theme.muted, textAlign: 'center', marginTop: '30px' }}>
                No chats yet. Start a new consultation!
              </p>
            )}

            {chatHistory.map((chat) => (
              <div
                key={chat.id}
                onClick={() => {
                  if (editingChatId !== chat.id) {
                    setMessages(chat.savedChat);
                    setCurrentChatId(chat.id);
                  }
                }}
                style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '10px',
                  backgroundColor: currentChatId === chat.id
                    ? (isDarkMode ? '#333' : '#e0eaf0') : theme.bubble,
                  borderRadius: '8px', marginBottom: '8px', cursor: 'pointer',
                  border: currentChatId === chat.id ? `1px solid ${theme.primary}` : 'none',
                }}
              >
                {editingChatId === chat.id ? (
                  <div
                    style={{ display: 'flex', width: '100%', alignItems: 'center', gap: '5px' }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <input
                      type="text"
                      value={editingTitle}
                      onChange={(e) => setEditingTitle(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter')  saveEdit(chat.id);
                        if (e.key === 'Escape') cancelEdit();
                      }}
                      autoFocus
                      style={{
                        flex: 1, padding: '5px', borderRadius: '4px',
                        border: `1px solid ${theme.primary}`,
                        backgroundColor: theme.inputBg, color: theme.text,
                        outline: 'none', fontSize: '13px',
                      }}
                    />
                    <span onClick={(e) => saveEdit(chat.id, e)} style={{ cursor: 'pointer' }} title="Save">✔️</span>
                    <span onClick={(e) => cancelEdit(e)} style={{ cursor: 'pointer' }} title="Cancel">❌</span>
                  </div>
                ) : (
                  <>
                    <div style={{
                      fontSize: '14px', whiteSpace: 'nowrap',
                      overflow: 'hidden', textOverflow: 'ellipsis', paddingRight: '10px',
                    }}>
                      💬 {chat.title}
                    </div>
                    <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
                      <span onClick={(e) => startEditing(chat.id, chat.title, e)} style={{ cursor: 'pointer' }}>✏️</span>
                      <span onClick={(e) => handleDeleteClick(chat.id, e)} style={{ cursor: 'pointer' }}>🗑️</span>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── MAIN CHAT AREA ─────────────────────────────────────────────────── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100vh' }}>

        {/* HEADER */}
        <div style={{
          padding: '15px 20px', borderBottom: `1px solid ${theme.border}`,
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          backgroundColor: theme.head,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              style={{ background: 'none', border: 'none', fontSize: '22px', cursor: 'pointer', color: theme.text }}
              aria-label="Toggle sidebar"
            >
              ☰
            </button>
            <div style={{
              width: '40px', height: '40px', backgroundColor: theme.primary,
              borderRadius: '50%', display: 'flex', alignItems: 'center',
              justifyContent: 'center', color: 'white', fontSize: '20px', overflow: 'hidden',
            }}>
              {userProfilePic
                ? <img src={userProfilePic} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="Profile" />
                : '👤'}
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '20px', fontWeight: '800' }}>🩺 Medical Chatbot</h3>
              <p style={{ margin: 0, fontSize: '13px', color: '#28a745' }}>● Online</p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <button
              onClick={() => navigate('/profile')}
              style={{
                background: 'transparent', border: 'none', cursor: 'pointer',
                color: theme.text, fontSize: '15px', fontWeight: 'bold',
              }}
            >
              👤 Profile
            </button>
            <button
              onClick={() => navigate('/')}
              style={{
                background: 'transparent', border: 'none', cursor: 'pointer',
                color: theme.text, fontSize: '15px', fontWeight: 'bold',
              }}
            >
              🏠 Home
            </button>
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              style={{
                background: 'none', border: `1px solid ${theme.border}`,
                borderRadius: '20px', padding: '5px 15px', cursor: 'pointer',
                color: theme.text, display: 'flex', alignItems: 'center', gap: '5px',
              }}
            >
              {isDarkMode ? '☀️ Light' : '🌙 Dark'}
            </button>
          </div>
        </div>

        {/* MESSAGES */}
        <div style={{ flex: 1, padding: '20px', overflowY: 'auto', backgroundColor: theme.bg }}>
          {messages.map((msg, idx) => (
            <div
              key={idx}
              style={{
                display: 'flex', flexDirection: 'column',
                alignItems: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                marginBottom: '20px',
              }}
            >
              <div style={{
                maxWidth: '65%', padding: '15px 20px', borderRadius: '18px',
                backgroundColor: msg.sender === 'user' ? theme.primary : theme.bubble,
                color: msg.sender === 'user' ? 'white' : theme.text,
                border: msg.sender === 'ai' ? `1px solid ${theme.border}` : 'none',
                lineHeight: '1.7', whiteSpace: 'pre-wrap', fontSize: '15px',
              }}>
                {msg.text}
              </div>
            </div>
          ))}

          {isTyping && (
            <div style={{ display: 'flex', alignItems: 'flex-start', marginBottom: '20px' }}>
              <div style={{
                padding: '12px 20px', borderRadius: '18px',
                backgroundColor: theme.bubble, color: theme.muted,
                fontStyle: 'italic', border: `1px solid ${theme.border}`,
              }}>
                AI is analyzing... ⏳
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* INPUT BAR */}
        <div style={{ padding: '20px', borderTop: `1px solid ${theme.border}`, backgroundColor: theme.head }}>
          <div style={{
            display: 'flex', maxWidth: '850px', margin: '0 auto',
            border: `1px solid ${theme.border}`, borderRadius: '30px',
            overflow: 'hidden', backgroundColor: theme.inputBg,
          }}>
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              // ✅ FIX 3: onKeyPress is deprecated — replaced with onKeyDown
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && sendMsg()}
              placeholder="Describe your symptoms (e.g., fever, headache)..."
              disabled={isTyping}
              style={{
                flex: 1, padding: '16px 25px', border: 'none', outline: 'none',
                background: 'transparent', color: theme.text, fontSize: '16px',
                cursor: isTyping ? 'not-allowed' : 'text',
              }}
            />
            <button
              onClick={sendMsg}
              disabled={isTyping || !inputText.trim()}
              style={{
                padding: '0 30px',
                backgroundColor: isTyping || !inputText.trim() ? theme.muted : theme.primary,
                color: 'white', border: 'none',
                cursor: isTyping || !inputText.trim() ? 'not-allowed' : 'pointer',
                fontWeight: 'bold', fontSize: '16px', transition: '0.3s',
              }}
            >
              {isTyping ? '⏳' : 'Send 🚀'}
            </button>
          </div>
          <p style={{ textAlign: 'center', fontSize: '12px', color: theme.muted, marginTop: '8px' }}>
            AI-generated advice is not a substitute for professional medical consultation.
          </p>
        </div>
      </div>

      {/* ── DISCLAIMER MODAL ───────────────────────────────────────────────── */}
      {showDisclaimer && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
          backgroundColor: 'rgba(0,0,0,0.7)',
          display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 999,
        }}>
          <div style={{
            backgroundColor: theme.head, padding: '40px', borderRadius: '20px',
            textAlign: 'center', maxWidth: '450px', width: '90%',
            borderTop: `6px solid ${theme.primary}`,
          }}>
            <div style={{ fontSize: '60px', marginBottom: '20px' }}>🏥</div>
            <h2 style={{ margin: '0 0 15px 0', color: theme.text, fontSize: '26px', fontWeight: '900' }}>
              Medical Disclaimer
            </h2>
            <p style={{ color: theme.muted, marginBottom: '15px', fontSize: '16px', lineHeight: '1.6' }}>
              This AI chatbot provides <strong>general medical information only</strong>. It is not a replacement for professional medical advice, diagnosis, or treatment.
            </p>
            <div style={{
              backgroundColor: isDarkMode ? '#3a2a2a' : '#fff3cd',
              borderLeft: `4px solid ${theme.danger}`,
              padding: '15px', borderRadius: '5px', marginBottom: '30px', textAlign: 'left',
            }}>
              <p style={{ margin: 0, color: isDarkMode ? '#ffb3b3' : '#856404', fontSize: '14px', lineHeight: '1.5' }}>
                <strong>⚠️ Emergency:</strong> In a severe medical emergency, visit a hospital or call emergency services immediately.
              </p>
            </div>
            <button
              onClick={acceptDisclaimer}
              style={{
                backgroundColor: theme.primary, color: 'white',
                padding: '14px 30px', borderRadius: '30px', border: 'none',
                fontSize: '16px', fontWeight: 'bold', cursor: 'pointer', width: '100%',
              }}
            >
              I Understand & Agree
            </button>
          </div>
        </div>
      )}

      {/* ── DELETE MODAL ───────────────────────────────────────────────────── */}
      {showDeleteModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
          backgroundColor: 'rgba(0,0,0,0.6)',
          display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 100,
        }}>
          <div style={{
            backgroundColor: theme.head, padding: '30px', borderRadius: '15px',
            textAlign: 'center', borderTop: `5px solid ${theme.danger}`,
            maxWidth: '350px', width: '90%',
          }}>
            <div style={{ fontSize: '50px', marginBottom: '15px' }}>⚠️</div>
            <h3 style={{ margin: '0 0 10px 0', color: theme.text, fontSize: '22px' }}>Delete Chat?</h3>
            <p style={{ color: theme.muted, marginBottom: '25px', fontSize: '15px', lineHeight: '1.5' }}>
              Are you sure you want to permanently delete this conversation?
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '15px' }}>
              <button
                onClick={cancelDelete}
                style={{
                  backgroundColor: 'transparent', color: theme.text,
                  padding: '10px 20px', borderRadius: '8px',
                  border: `1px solid ${theme.border}`, fontSize: '15px', cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                style={{
                  backgroundColor: theme.danger, color: 'white',
                  padding: '10px 20px', borderRadius: '8px',
                  border: 'none', fontSize: '15px', fontWeight: 'bold', cursor: 'pointer',
                }}
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
