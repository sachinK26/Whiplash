import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import SearchModal from './components/SearchModal';
import AlbumDetailsModal from './components/AlbumDetailsModal';
import ReviewModal from './components/ReviewModal';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';

function App() {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [selectedAlbumId, setSelectedAlbumId] = useState(null);
  const [reviewTarget, setReviewTarget] = useState(null);

  const handleOpenReviewModal = (albumOrTrack) => {
    setReviewTarget(albumOrTrack);
  };

  return (
    <Router>
      <div className="min-h-screen bg-[var(--color-bg-base)] text-[var(--color-text-main)] flex flex-col font-sans selection:bg-[var(--color-accent)] selection:text-[var(--color-plum-950)]">
        <Navbar onOpenSearch={() => setIsSearchOpen(true)} />

        <div className="flex-1">
          <Routes>
            <Route
              path="/"
              element={
                <Home
                  onOpenSearch={() => setIsSearchOpen(true)}
                  onSelectAlbum={(id) => setSelectedAlbumId(id)}
                  onOpenReviewModal={handleOpenReviewModal}
                />
              }
            />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Routes>
        </div>

        {/* Global Modals */}
        <SearchModal
          isOpen={isSearchOpen}
          onClose={() => setIsSearchOpen(false)}
          onSelectAlbum={(id) => setSelectedAlbumId(id)}
        />

        <AlbumDetailsModal
          isOpen={Boolean(selectedAlbumId)}
          spotifyId={selectedAlbumId}
          onClose={() => setSelectedAlbumId(null)}
          onOpenReviewModal={handleOpenReviewModal}
        />

        <ReviewModal
          isOpen={Boolean(reviewTarget)}
          targetItem={reviewTarget}
          onClose={() => setReviewTarget(null)}
        />
      </div>
    </Router>
  );
}

export default App;
