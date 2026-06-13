const express = require('express');
const router = express.Router();
const Movie = require('../models/Movie');
const Comment = require('../models/Comment');
const { isAuth } = require('../middleware/auth');

router.get('/films/:category', async (req, res) => {
  try {
    const { category } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = 24;
    const skip = (page - 1) * limit;

    const movies = await Movie.find({ category })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Movie.countDocuments({ category });
    const totalPages = Math.ceil(total / limit);

    res.render('catalog', {
      movies,
      category,
      currentPage: page,
      totalPages,
      title: category
    });
  } catch (err) {
    console.error(err);
    res.redirect('/');
  }
});

router.get('/movie/:slug', async (req, res) => {
  try {
    const movie = await Movie.findOne({ slug: req.params.slug });
    if (!movie) return res.redirect('/');

    await Movie.findByIdAndUpdate(movie._id, { $inc: { views: 1 } });

    const comments = await Comment.find({ movie: movie._id })
      .populate('user', 'username avatar')
      .sort({ createdAt: -1 });

    const related = await Movie.find({
      category: movie.category,
      _id: { $ne: movie._id }
    }).limit(8);

    res.render('movie', {
      movie,
      comments,
      related,
      title: movie.title
    });
  } catch (err) {
    console.error(err);
    res.redirect('/');
  }
});

router.get('/search', async (req, res) => {
  try {
    const q = req.query.q || '';
    const movies = await Movie.find({
      $text: { $search: q }
    }).limit(24);

    res.render('search', {
      movies,
      query: q,
      title: `Qidiruv: ${q}`
    });
  } catch (err) {
    console.error(err);
    res.render('search', { movies: [], query: '', title: 'Qidiruv' });
  }
});

router.get('/api/search', async (req, res) => {
  try {
    const q = req.query.q || '';
    const movies = await Movie.find({
      title: { $regex: q, $options: 'i' }
    }).limit(8).select('title slug poster year');
    res.json(movies);
  } catch (err) {
    res.json([]);
  }
});

router.post('/movie/:slug/comment', isAuth, async (req, res) => {
  try {
    const movie = await Movie.findOne({ slug: req.params.slug });
    if (!movie) return res.redirect('/');

    await Comment.create({
      movie: movie._id,
      user: req.session.user._id,
      text: req.body.text
    });

    res.redirect(`/movie/${req.params.slug}`);
  } catch (err) {
    console.error(err);
    res.redirect('/');
  }
});

router.post('/favorites/:id', isAuth, async (req, res) => {
  try {
    const User = require('../models/User');
    const user = await User.findById(req.session.user._id);
    const movieId = req.params.id;

    const index = user.favorites.indexOf(movieId);
    if (index === -1) {
      user.favorites.push(movieId);
    } else {
      user.favorites.splice(index, 1);
    }
    await user.save();
    res.json({ success: true, favorites: user.favorites });
  } catch (err) {
    res.json({ success: false });
  }
});

module.exports = router;

router.get('/xfsearch/year/:year', async (req, res) => {
  try {
    const year = parseInt(req.params.year);
    const page = parseInt(req.query.page) || 1;
    const limit = 24;
    const skip = (page - 1) * limit;
    const movies = await Movie.find({ year }).sort({ createdAt: -1 }).skip(skip).limit(limit);
    const total = await Movie.countDocuments({ year });
    const totalPages = Math.ceil(total / limit);
    res.render('catalog', {
      movies, category: year + ' yil kinolari',
      currentPage: page, totalPages, title: year + ' yil'
    });
  } catch (err) {
    res.redirect('/');
  }
});

router.get('/xfsearch/genre/:genre', async (req, res) => {
  try {
    const genre = req.params.genre;
    const page = parseInt(req.query.page) || 1;
    const limit = 24;
    const skip = (page - 1) * limit;
    const movies = await Movie.find({ genres: { $regex: genre, $options: 'i' } })
      .sort({ createdAt: -1 }).skip(skip).limit(limit);
    const total = await Movie.countDocuments({ genres: { $regex: genre, $options: 'i' } });
    const totalPages = Math.ceil(total / limit);
    res.render('catalog', {
      movies, category: genre,
      currentPage: page, totalPages, title: genre
    });
  } catch (err) {
    res.redirect('/');
  }
});

router.get('/lastnews', async (req, res) => {
  try {
    const movies = await Movie.find().sort({ createdAt: -1 }).limit(24);
    res.render('catalog', {
      movies, category: 'Premyeralar',
      currentPage: 1, totalPages: 1, title: 'Premyeralar'
    });
  } catch (err) {
    res.redirect('/');
  }
});

router.get('/favorites', async (req, res) => {
  try {
    if (!req.session.user) return res.redirect('/auth/login');
    const User = require('../models/User');
    const user = await User.findById(req.session.user._id).populate('favorites');
    res.render('catalog', {
      movies: user.favorites, category: 'Sevimlilar',
      currentPage: 1, totalPages: 1, title: 'Sevimlilar'
    });
  } catch (err) {
    res.redirect('/');
  }
});
