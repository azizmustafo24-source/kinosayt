const express = require('express');
const router = express.Router();
const Movie = require('../models/Movie');

router.get('/', async (req, res) => {
  try {
    const latestMovies = await Movie.find({ isSerial: false })
      .sort({ createdAt: -1 })
      .limit(24);

    const latestSerials = await Movie.find({ isSerial: true })
      .sort({ createdAt: -1 })
      .limit(12);

    const popularMovies = await Movie.find()
      .sort({ views: -1 })
      .limit(12);

    res.render('index', {
      latestMovies,
      latestSerials,
      popularMovies,
      title: 'Bosh sahifa'
    });
  } catch (err) {
    console.error(err);
    res.render('index', {
      latestMovies: [],
      latestSerials: [],
      popularMovies: [],
      title: 'Bosh sahifa'
    });
  }
});

module.exports = router;