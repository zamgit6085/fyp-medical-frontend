import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

import Home from './pages/Home';
import Auth from './pages/Auth';
import Chat from './pages/Chat';
import Profile from './pages/Profile';

// ✅ FIX: Removed the dev navbar that was showing above every page.
// Each page (Home, Auth, Chat, Profile) has its own navigation already.
// The global nav was causing a double-navbar issue on every screen.

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/"        element={<Home />} />
        <Route path="/auth"    element={<Auth />} />
        <Route path="/chat"    element={<Chat />} />
        <Route path="/profile" element={<Profile />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
