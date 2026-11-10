const router = require('express').Router();
const User = require('../models/User.model');
const Review = require('../models/Review.model');
const { protect, optionalAuth } = require('../middleware/auth.middleware');

/**
 * @route   GET /api/users/profile/:username
 * @desc    Get user profile with Letterboxd-style stats, hearlist, and favourites
 * @access  Public
 */
router.get('/profile/:username', optionalAuth, async (req, res) => {
  try {
    const user = await User.findOne({
      username: new RegExp(`^${req.params.username}$`, 'i'),
    }).select('-password');

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Fetch review counts broken down by albums and tracks
    const [albumReviewsCount, trackReviewsCount, recentReviews] = await Promise.all([
      Review.countDocuments({ author: user._id, targetType: 'album' }),
      Review.countDocuments({ author: user._id, targetType: 'track' }),
      Review.find({ author: user._id })
        .sort({ createdAt: -1 })
        .limit(10)
        .lean(),
    ]);

    const isOwner = req.user && req.user._id.toString() === user._id.toString();

    return res.json({
      success: true,
      data: {
        id: user._id,
        username: user.username,
        displayName: user.displayName || user.username,
        avatar: user.avatar,
        bio: user.bio,
        createdAt: user.createdAt,
        stats: {
          totalReviews: albumReviewsCount + trackReviewsCount,
          albumReviews: albumReviewsCount,
          trackReviews: trackReviewsCount,
          hearlistCount: user.hearlist ? user.hearlist.length : 0,
          favouritesCount: user.favourites ? user.favourites.length : 0,
        },
        favourites: user.favourites || [],
        hearlist: user.hearlist || [],
        recentReviews,
        isOwner,
      },
    });
  } catch (error) {
    console.error('Profile fetch error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route   POST /api/users/hearlist
 * @desc    Add or remove an album or track from hearlist (toggle)
 * @access  Private
 */
router.post('/hearlist', protect, async (req, res) => {
  const { spotifyId, targetType, title, artistNames, coverImage, releaseYear } = req.body;

  if (!spotifyId || !targetType) {
    return res.status(400).json({ success: false, message: 'spotifyId and targetType are required' });
  }

  try {
    const user = await User.findById(req.user._id);
    const existingIndex = user.hearlist.findIndex((item) => item.spotifyId === spotifyId);

    let inHearlist = false;
    if (existingIndex > -1) {
      // Remove from hearlist
      user.hearlist.splice(existingIndex, 1);
      inHearlist = false;
    } else {
      // Add to hearlist
      user.hearlist.unshift({
        spotifyId,
        targetType,
        title: title || '',
        artistNames: Array.isArray(artistNames) ? artistNames : [],
        coverImage: coverImage || '',
        releaseYear: releaseYear || null,
        addedAt: new Date(),
      });
      inHearlist = true;
    }

    await user.save();
    return res.json({
      success: true,
      inHearlist,
      hearlist: user.hearlist,
      message: inHearlist ? 'Added to your Hearlist' : 'Removed from your Hearlist',
    });
  } catch (error) {
    console.error('Hearlist toggle error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route   POST /api/users/favourites
 * @desc    Toggle item in user's top 4 favourites
 * @access  Private
 */
router.post('/favourites', protect, async (req, res) => {
  const { spotifyId, targetType, title, artistNames, coverImage, releaseYear } = req.body;

  if (!spotifyId || !targetType) {
    return res.status(400).json({ success: false, message: 'spotifyId and targetType are required' });
  }

  try {
    const user = await User.findById(req.user._id);
    const existingIndex = user.favourites.findIndex((item) => item.spotifyId === spotifyId);

    let isFavourite = false;
    if (existingIndex > -1) {
      user.favourites.splice(existingIndex, 1);
      isFavourite = false;
    } else {
      if (user.favourites.length >= 4) {
        return res.status(400).json({
          success: false,
          message: 'You can only have up to 4 top favourites on your profile. Remove one first.',
        });
      }
      user.favourites.push({
        spotifyId,
        targetType,
        title: title || '',
        artistNames: Array.isArray(artistNames) ? artistNames : [],
        coverImage: coverImage || '',
        releaseYear: releaseYear || null,
      });
      isFavourite = true;
    }

    await user.save();
    return res.json({
      success: true,
      isFavourite,
      favourites: user.favourites,
      message: isFavourite ? 'Added to your top favourites' : 'Removed from favourites',
    });
  } catch (error) {
    console.error('Favourites toggle error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route   PUT /api/users/profile
 * @desc    Update user profile bio/displayName/avatar
 * @access  Private
 */
router.put('/profile', protect, async (req, res) => {
  const { displayName, bio, avatar } = req.body;
  try {
    const user = await User.findById(req.user._id);
    if (displayName !== undefined) user.displayName = displayName.trim();
    if (bio !== undefined) user.bio = bio.trim();
    if (avatar !== undefined) user.avatar = avatar.trim();

    await user.save();
    return res.json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        id: user._id,
        username: user.username,
        displayName: user.displayName,
        bio: user.bio,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
