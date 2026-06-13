const fs = require('fs');

fs.writeFileSync('views/admin/movie-form.ejs', `<!DOCTYPE html>
<html lang="uz">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title><%= title %> | KinoSayt</title>
<link rel="stylesheet" href="/css/style.css">
</head>
<body>
<div class="admin-layout">
<aside class="admin-sidebar">
<h3>Admin Panel</h3>
<a href="/admin">🏠 Bosh sahifa</a>
<a href="/admin/movies">🎬 Kinolar</a>
<a href="/admin/movies/add" class="active">➕ Kino qo'shish</a>
<a href="/admin/users">👥 Foydalanuvchilar</a>
<a href="/">🌐 Saytga qaytish</a>
</aside>
<div class="admin-content">
<h1 style="margin-bottom:24px"><%= title %></h1>
<% if (error) { %><div class="error-msg"><%= error %></div><% } %>

<form method="POST" action="<%= movie ? '/admin/movies/edit/' + movie._id : '/admin/movies/add' %>" enctype="multipart/form-data">

<div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
  <div class="form-group"><label>Kino nomi *</label><input type="text" name="title" value="<%= movie ? movie.title : '' %>" required></div>
  <div class="form-group"><label>Slug * (URL)</label><input type="text" name="slug" value="<%= movie ? movie.slug : '' %>" required placeholder="inception-2010"></div>
  <div class="form-group"><label>Yil</label><input type="number" name="year" value="<%= movie ? movie.year : '' %>" placeholder="2024"></div>
  <div class="form-group"><label>Reyting (0-10)</label><input type="number" name="rating" value="<%= movie ? movie.rating : '' %>" step="0.1" min="0" max="10"></div>
  <div class="form-group"><label>Davomiyligi</label><input type="text" name="duration" value="<%= movie ? movie.duration : '' %>" placeholder="120 daqiqa"></div>
  <div class="form-group"><label>Mamlakat</label><input type="text" name="country" value="<%= movie ? movie.country : '' %>" placeholder="AQSh"></div>
</div>

<div class="form-group">
  <label>🖼️ Poster</label>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:start">
    <div>
      <p style="font-size:12px;color:var(--text2);margin-bottom:6px">📁 Fayl yuklash (JPG, PNG)</p>
      <input type="file" name="posterFile" accept="image/*" style="width:100%;background:var(--bg3);border:1px solid var(--border);border-radius:8px;padding:8px;color:var(--text)">
      <% if (movie && movie.poster && !movie.poster.startsWith('http')) { %>
        <img src="<%= movie.poster %>" style="margin-top:8px;width:80px;border-radius:4px;">
      <% } %>
    </div>
    <div>
      <p style="font-size:12px;color:var(--text2);margin-bottom:6px">🔗 Yoki URL kiriting</p>
      <input type="text" name="poster" value="<%= movie && movie.poster ? movie.poster : '' %>" placeholder="https://image.tmdb.org/...">
      <% if (movie && movie.poster && movie.poster.startsWith('http')) { %>
        <img src="<%= movie.poster %>" style="margin-top:8px;width:80px;border-radius:4px;">
      <% } %>
    </div>
  </div>
</div>

<div class="form-group"><label>Janrlar (vergul bilan)</label><input type="text" name="genres" value="<%= movie ? movie.genres.join(', ') : '' %>" placeholder="Drama, Triller, Jangari"></div>
<div class="form-group"><label>Tavsif</label><textarea name="description"><%= movie ? movie.description : '' %></textarea></div>

<div class="form-group">
  <label>Kategoriya</label>
  <select name="category">
    <option value="tarjima_kinolar" <%= movie && movie.category === 'tarjima_kinolar' ? 'selected' : '' %>>Tarjima kinolar</option>
    <option value="seriallar" <%= movie && movie.category === 'seriallar' ? 'selected' : '' %>>Seriallar</option>
    <option value="multfilmlar" <%= movie && movie.category === 'multfilmlar' ? 'selected' : '' %>>Multfilmlar</option>
    <option value="uzbek_kinolar" <%= movie && movie.category === 'uzbek_kinolar' ? 'selected' : '' %>>O'zbek kinolar</option>
    <option value="xorij_kinolar" <%= movie && movie.category === 'xorij_kinolar' ? 'selected' : '' %>>Xorij kinolar</option>
    <option value="rus_kinolar" <%= movie && movie.category === 'rus_kinolar' ? 'selected' : '' %>>Rus kinolar</option>
  </select>
</div>

<div class="form-group"><label><input type="checkbox" name="isSerial" <%= movie && movie.isSerial ? 'checked' : '' %>> Serial (ko'p qismli)</label></div>
<div class="form-group"><label>Treyler URL (YouTube embed)</label><input type="text" name="trailer" value="<%= movie ? movie.trailer : '' %>" placeholder="https://www.youtube.com/embed/XXXXX"></div>
<div class="form-group"><label>TMDB ID</label><input type="number" name="tmdbId" value="<%= movie && movie.tmdbId ? movie.tmdbId : '' %>"></div>

<hr style="border-color:var(--border);margin:24px 0">

<h3 style="margin-bottom:16px;font-size:16px">🎬 Video</h3>

<div style="background:var(--bg3);border:1px solid var(--border);border-radius:10px;padding:16px;margin-bottom:16px">
  <p style="font-size:13px;font-weight:600;margin-bottom:12px">📁 Video fayl yuklash (MP4, MKV)</p>
  <div style="display:grid;grid-template-columns:1fr auto;gap:12px;align-items:center">
    <input type="file" name="videoFile" accept="video/*" style="background:var(--bg2);border:1px solid var(--border);border-radius:8px;padding:8px;color:var(--text);width:100%">
    <select name="uploadQuality" style="width:100px">
      <option value="1080p">1080p</option>
      <option value="720p" selected>720p</option>
      <option value="480p">480p</option>
      <option value="360p">360p</option>
    </select>
  </div>
  <% if (movie && movie.videos && movie.videos.some(v => !v.url.startsWith('http'))) { %>
    <p style="color:var(--accent);font-size:12px;margin-top:8px">✅ Video fayl yuklangan</p>
  <% } %>
</div>

<div id="videoList">
  <% if (movie && movie.videos && movie.videos.length > 0) { %>
    <% movie.videos.filter(v => v.url.startsWith('http') || v.url.startsWith('/')).forEach((v, i) => { %>
    <div class="video-row" style="display:flex;gap:10px;margin-bottom:10px;align-items:center">
      <select name="videoQuality[]" style="width:120px;flex-shrink:0">
        <option value="1080p" <%= v.quality === '1080p' ? 'selected' : '' %>>1080p</option>
        <option value="720p" <%= v.quality === '720p' ? 'selected' : '' %>>720p</option>
        <option value="480p" <%= v.quality === '480p' ? 'selected' : '' %>>480p</option>
        <option value="360p" <%= v.quality === '360p' ? 'selected' : '' %>>360p</option>
      </select>
      <input type="text" name="videoUrl[]" value="<%= v.url %>" placeholder="https://www.youtube.com/embed/..." style="flex:1">
      <button type="button" onclick="this.parentElement.remove()" style="background:#e50914;color:#fff;border:none;border-radius:6px;padding:8px 12px;cursor:pointer">✕</button>
    </div>
    <% }) %>
  <% } %>
</div>

<button type="button" onclick="addVideo()" style="background:var(--bg3);border:1px dashed var(--border);color:var(--text2);border-radius:8px;padding:10px 20px;cursor:pointer;font-size:13px;margin-bottom:24px">
  ➕ Video URL qo'shish
</button>

<br>
<button type="submit" class="btn-primary" style="max-width:220px"><%= movie ? '💾 Saqlash' : "➕ Qo'shish" %></button>
</form>
</div>
</div>

<script>
function addVideo() {
  const div = document.createElement('div');
  div.className = 'video-row';
  div.style = 'display:flex;gap:10px;margin-bottom:10px;align-items:center';
  div.innerHTML = \`
    <select name="videoQuality[]" style="width:120px;flex-shrink:0">
      <option value="1080p">1080p</option>
      <option value="720p">720p</option>
      <option value="480p">480p</option>
      <option value="360p">360p</option>
    </select>
    <input type="text" name="videoUrl[]" placeholder="https://www.youtube.com/embed/..." style="flex:1">
    <button type="button" onclick="this.parentElement.remove()" style="background:#e50914;color:#fff;border:none;border-radius:6px;padding:8px 12px;cursor:pointer">✕</button>
  \`;
  document.getElementById('videoList').appendChild(div);
}
</script>
</body>
</html>`, 'utf8');

console.log('movie-form.ejs saqlandi!');