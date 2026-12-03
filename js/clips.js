// clips.js — loads videos.json and picks a clip.
//
// pickClip is pure (no DOM, no fetch) so Node can test it.

var Clips = (function () {

  // Only entries with a file and a place can be shown. Entries with a null
  // place are skipped until they are filled in.
  function isUsable(c) {
    return !!(c && c.file && c.place);
  }

  // Picks any usable clip. Clips tagged for the current time of day are
  // twice as likely to be picked, but every identified clip can play.
  // The clip on screen (avoidFile) is skipped when another choice exists.
  function pickClip(clips, timeOfDay, avoidFile, random) {
    var rnd = random || Math.random;
    var usable = (clips || []).filter(isUsable);
    var pool = usable.filter(function (c) { return c.file !== avoidFile; });
    if (pool.length === 0) pool = usable;
    if (pool.length === 0) return null;

    var weights = pool.map(function (c) { return c.timeOfDay === timeOfDay ? 2 : 1; });
    var total = weights.reduce(function (a, b) { return a + b; }, 0);
    var roll = rnd() * total;
    for (var i = 0; i < pool.length; i++) {
      roll -= weights[i];
      if (roll < 0) return pool[i];
    }
    return pool[pool.length - 1];
  }

  // Fetches videos.json. Resolves to an array (empty if the file is missing or invalid).
  function load() {
    return fetch(CONFIG.videosUrl)
      .then(function (res) {
        if (!res.ok) throw new Error("videos.json returned HTTP " + res.status);
        return res.json();
      })
      .then(function (data) {
        return Array.isArray(data) ? data : [];
      });
  }

  return {
    pickClip: pickClip,
    load: load
  };
})();

if (typeof module !== "undefined") module.exports = Clips;
