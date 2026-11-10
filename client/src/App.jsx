import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import SearchModal from './components/SearchModal';
import ItemDetailsModal from './components/ItemDetailsModal';
import ReviewModal from './components/ReviewModal';
import Home from './pages/Home';
import Explore from './pages/Explore';
import Profile from './pages/Profile';
import Login from './pages/Login';
import Register from './pages/Register';

function App() {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [reviewTarget, setReviewTarget] = useState(null);

  const handleOpenReviewModal = (item) => {
    setReviewTarget(item);
  };

  const handleSelectItem = (item) => {
    setSelectedItem(item);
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

        {/* Global Modals */}
        <SearchModal
          isOpen={isSearchOpen}
          onClose={() => setIsSearchOpen(false)}
          onSelectAlbum={(itemOrId) => {
            if (typeof itemOrId === 'string') {
              setSelectedItem({ id: itemOrId, targetType: 'album' });
            } else {
              setSelectedItem(itemOrId);
            }
          }}
        />

        <ItemDetailsModal
          isOpen={Boolean(selectedItem)}
          selectedItem={selectedItem}
          onClose={() => setSelectedItem(null)}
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
