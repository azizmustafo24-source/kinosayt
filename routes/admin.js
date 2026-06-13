const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const Movie = require('../models/Movie');
const User = require('../models/User');
const Comment = require('../models/Comment');
const { isAdmin } = require('../middleware/auth');

// Poster storage
const posterStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (file.fieldname === 'posterFile') cb(null, 'public/uploads/posters');
    else cb(null, 'public/uploads/videos');
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, Date.now() + '-' + file.fieldname + ext);
  }
});

const upload = multer({
  storage: posterStorage,
  limits: { fileSize: 2048 * 1024 * 1024 }, // 2GB
  fileFilter: (req, file, cb) => {
    if (file.fieldname === 'posterFile') {
      const allowed = ['.jpg', '.jpeg', '.png', '.webp'];
      const ext = path.extname(file.originalname).toLowerCase();
      if (allowed.includes(ext)) cb(null, true);
      else cb(new Error('Faqat rasm fayllari!'));
    } else if (file.fieldname === 'videoFile') {
      const allowed = ['.mp4', '.mkv', '.avi', '.webm'];
      const ext = path.extname(file.originalname).toLowerCase();
      if (allowed.includes(ext)) cb(null, true);
      else cb(new Error('Faqat video fayllari!'));
    } else {
      cb(null, true);
    }
  }
});

const uploadFields = upload.fields([
  { name: 'posterFile', maxCount: 1 },
  { name: 'videoFile', maxCount: 1 }
]);

router.get('/', isAdmin, async (req, res) => {
  try {
    const totalMovies = await Movie.countDocuments();
    const totalUsers = await User.countDocuments();
    const totalComments = await Comment.countDocuments();
    const latestMovies = await Movie.find().sort({ createdAt: -1 }).limit(10);
    res.render('admin/index', { title: 'Admin panel', totalMovies, totalUsers, totalComments, latestMovies });
  } catch (err) {
    console.error(err);
    res.redirect('/');
  }
});

router.get('/movies', isAdmin, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 20;
    const skip = (page - 1) * limit;
    const movies = await Movie.find().sort({ createdAt: -1 }).skip(skip).limit(limit);
    const total = await Movie.countDocuments();
    const totalPages = Math.ceil(total / limit);
    res.render('admin/movies', { title: 'Kinolar', movies, currentPage: page, totalPages });
  } catch (err) {
    res.redirect('/admin');
  }
});

router.get('/movies/add', isAdmin, (req, res) => {
  res.render('admin/movie-form', { title: "Kino qo'shish", movie: null, error: null });
});

router.post('/movies/add', isAdmin, uploadFields, async (req, res) => {
  try {
    const { title, slug, poster, description, year, rating, duration, country, genres, category, isSerial, trailer, tmdbId, videoQuality } = req.body;

    let posterUrl = poster || '';
    if (req.files && req.files['posterFile']) {
      posterUrl = '/uploads/posters/' + req.files['posterFile'][0].filename;
    }

    let videos = [];
    const videoUrlArr = req.body['videoUrl[]'] ? [].concat(req.body['videoUrl[]']) : [];
    const videoQualityArr = req.body['videoQuality[]'] ? [].concat(req.body['videoQuality[]']) : [];

    if (req.files && req.files['videoFile']) {
      const videoPath = '/uploads/videos/' + req.files['videoFile'][0].filename;
      const quality = req.body.uploadQuality || '720p';
      videos.push({ quality, url: videoPath });
    }

    videoQualityArr.forEach((q, i) => {
      if (videoUrlArr[i]) videos.push({ quality: q, url: videoUrlArr[i] });
    });

    await Movie.create({
      title, slug,
      poster: posterUrl,
      description,
      year: year ? parseInt(year) : null,
      rating: rating ? parseFloat(rating) : null,
      duration, country,
      genres: genres ? genres.split(',').map(g => g.trim()).filter(Boolean) : [],
      category,
      isSerial: isSerial === 'on',
      trailer, videos,
      tmdbId: tmdbId ? parseInt(tmdbId) : null
    });

    res.redirect('/admin/movies');
  } catch (err) {
    console.error(err);
    res.render('admin/movie-form', { title: "Kino qo'shish", movie: null, error: 'Xatolik: ' + err.message });
  }
});

router.get('/movies/edit/:id', isAdmin, async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id);
    res.render('admin/movie-form', { title: 'Kino tahrirlash', movie, error: null });
  } catch (err) {
    res.redirect('/admin/movies');
  }
});

router.post('/movies/edit/:id', isAdmin, uploadFields, async (req, res) => {
  try {
    const { title, slug, poster, description, year, rating, duration, country, genres, category, isSerial, trailer, tmdbId } = req.body;

    let posterUrl = poster || '';
    if (req.files && req.files['posterFile']) {
      posterUrl = '/uploads/posters/' + req.files['posterFile'][0].filename;
    }

    let videos = [];
    const videoUrlArr = req.body['videoUrl[]'] ? [].concat(req.body['videoUrl[]']) : [];
    const videoQualityArr = req.body['videoQuality[]'] ? [].concat(req.body['videoQuality[]']) : [];

    if (req.files && req.files['videoFile']) {
      const videoPath = '/uploads/videos/' + req.files['videoFile'][0].filename;
      const quality = req.body.uploadQuality || '720p';
      videos.push({ quality, url: videoPath });
    }

    videoQualityArr.forEach((q, i) => {
      if (videoUrlArr[i]) videos.push({ quality: q, url: videoUrlArr[i] });
    });

    await Movie.findByIdAndUpdate(req.params.id, {
      title, slug,
      poster: posterUrl,
      description,
      year: year ? parseInt(year) : null,
      rating: rating ? parseFloat(rating) : null,
      duration, country,
      genres: genres ? genres.split(',').map(g => g.trim()).filter(Boolean) : [],
      category,
      isSerial: isSerial === 'on',
      trailer, videos,
      tmdbId: tmdbId ? parseInt(tmdbId) : null
    });

    res.redirect('/admin/movies');
  } catch (err) {
    res.redirect('/admin/movies');
  }
});

router.post('/movies/delete/:id', isAdmin, async (req, res) => {
  try {
    await Movie.findByIdAndDelete(req.params.id);
    res.redirect('/admin/movies');
  } catch (err) {
    res.redirect('/admin/movies');
  }
});

router.get('/users', isAdmin, async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.render('admin/users', { title: 'Foydalanuvchilar', users });
  } catch (err) {
    res.redirect('/admin');
  }
});

router.post('/users/block/:id', isAdmin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    user.isBlocked = !user.isBlocked;
    await user.save();
    res.redirect('/admin/users');
  } catch (err) {
    res.redirect('/admin/users');
  }
});

module.exports = router;