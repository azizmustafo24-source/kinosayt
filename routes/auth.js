const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { isGuest, isAuth } = require('../middleware/auth');

router.get('/register', isGuest, (req, res) => {
  res.render('auth/register', { title: "Ro'yxatdan o'tish", error: null });
});

router.post('/register', isGuest, async (req, res) => {
  try {
    const { username, email, password } = req.body;

    const existUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existUser) {
      return res.render('auth/register', {
        title: "Ro'yxatdan o'tish",
        error: 'Bu email yoki username band!'
      });
    }

    const user = await User.create({ username, email, password });
    req.session.user = {
      _id: user._id,
      username: user.username,
      email: user.email,
      role: user.role,
      avatar: user.avatar
    };

    res.redirect('/');
  } catch (err) {
    console.error(err);
    res.render('auth/register', {
      title: "Ro'yxatdan o'tish",
      error: 'Xatolik yuz berdi!'
    });
  }
});

router.get('/login', isGuest, (req, res) => {
  res.render('auth/login', { title: 'Kirish', error: null });
});

router.post('/login', isGuest, async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.render('auth/login', {
        title: 'Kirish',
        error: "Email yoki parol noto'g'ri!"
      });
    }

    if (user.isBlocked) {
      return res.render('auth/login', {
        title: 'Kirish',
        error: 'Hisobingiz bloklangan!'
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.render('auth/login', {
        title: 'Kirish',
        error: "Email yoki parol noto'g'ri!"
      });
    }

    req.session.user = {
      _id: user._id,
      username: user.username,
      email: user.email,
      role: user.role,
      avatar: user.avatar
    };

    res.redirect('/');
  } catch (err) {
    console.error(err);
    res.render('auth/login', {
      title: 'Kirish',
      error: 'Xatolik yuz berdi!'
    });
  }
});

router.get('/logout', isAuth, (req, res) => {
  req.session.destroy();
  res.redirect('/');
});

module.exports = router;