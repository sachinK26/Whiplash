import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import SearchModal from './components/SearchModal';
import ReviewModal from './components/ReviewModal';
import Home from './pages/Home';
import Explore from './pages/Explore';
import Profile from './pages/Profile';
import MusicDetails from './pages/MusicDetails';
import Login from './pages/Login';
import Register from './pages/Register';

function AppContent() {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [reviewTarget, setReviewTarget] = useState(null);
  const navigate = useNavigate();

  const handleOpenReviewModal = (item) => {
    setReviewTarget(item);
  };

  const handleSelectItem = (itemOrId) => {
    if (!itemOrId) return;
    if (typeof itemOrId === 'string') {
      navigate(`/album/${itemOrId}`);
      return;
    }
    const id = itemOrId.spotifyId || itemOrId.id;
    const type = itemOrId.targetType === 'track' ? 'track' : 'album';
    if (id) {
      navigate(`/${type}/${id}`);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-main)] flex flex-col font-sans selection:bg-[var(--color-beige-200)] selection:text-[var(--color-midnight-950)]">
      <Navbar onOpenSearch={() => setIsSearchOpen(true)} />

      <div className="flex-1">
        <Routes>
          <Route
            path="/"
            element={
              <Home
                onOpenSearch={() => setIsSearchOpen(true)}
                onSelectItem={handleSelectItem}
                onOpenReviewModal={handleOpenReviewModal}
              />
            }
          />
          <Route
            path="/explore"
            element={
              <Explore
                onSelectItem={handleSelectItem}
                onOpenReviewModal={handleOpenReviewModal}
              />
            }
          />
          <Route
            path="/album/:id"
            element={
              <MusicDetails
                targetType="album"
                onOpenReviewModal={handleOpenReviewModal}
              />
            }
          />
          <Route
            path="/track/:id"
            element={
              <MusicDetails
                targetType="track"
                onOpenReviewModal={handleOpenReviewModal}
              />
            }
          />
          <Route
            path="/profile/:username"
            element={
              <Profile
                onSelectItem={handleSelectItem}
                onOpenReviewModal={handleOpenReviewModal}
              />
            }
          />
          <Route
            path="/profile"
            element={
              <Profile
                onSelectItem={handleSelectItem}
                onOpenReviewModal={handleOpenReviewModal}
              />
            }
          />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Routes>
      </div>

      {/* Global Search & Review Modals */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectAlbum={handleSelectItem}
      />

      <ReviewModal
        isOpen={Boolean(reviewTarget)}
        targetItem={reviewTarget}
        onClose={() => setReviewTarget(null)}
      />
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
