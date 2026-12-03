// app.js — the page controller. Wires the clock, the local video, the
// place name, the N key and the sunset-gradient fallback together.

(function () {
  var els = {};
  var state = {
    clips: [],       // all entries from videos.json
    current: null,   // the clip currently on screen
    period: null     // "dawn" | "day" | "dusk" | "night"
  };

  function byId(id) { return document.getElementById(id); }

  // ---- Clock and greeting ----

  function renderClock() {
    var now = new Date();
    var parts = TimeOfDay.clockParts(now);
    els.clock.textContent = parts.time;
    els.suffix.textContent = parts.suffix;
    els.greeting.textContent =
      TimeOfDay.greetingForHour(now.getHours()) + ", " + CONFIG.userName;
  }

  // ---- Showing a clip or the gradient ----

  function showGradient() {
    document.body.classList.remove("has-video");
    els.video.pause();
    els.video.removeAttribute("src");
    els.video.load();
    els.place.textContent = "";
    state.current = null;
  }

  function showClip(clip) {
    state.current = clip;
    els.place.textContent = clip.place;
    els.video.src = clip.file;
    els.video.play().catch(function () { /* autoplay blocked: gradient stays */ });
  }

  // Picks a clip for the current time of day. avoidFile stops N repeating a scene.
  function loadClip(avoidFile) {
    var period = TimeOfDay.periodForHour(new Date().getHours());
    state.period = period;
    // Any identified clip can play; clips for this time of day come up more often.
    var clip = Clips.pickClip(state.clips, period, avoidFile, Math.random);
    if (clip) {
      showClip(clip);
    } else {
      showGradient();
    }
  }

  // Once a minute: if the time of day has changed, switch to a matching clip.
  function checkForChanges() {
    var period = TimeOfDay.periodForHour(new Date().getHours());
    if (period !== state.period) loadClip(null);
  }

  // ---- Keyboard ----

  function handleKeydown(event) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    // Don't steal the letter N while the user is typing in the search box.
    var t = event.target;
    if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
    if (event.key === "n" || event.key === "N") {
      event.preventDefault();
      loadClip(state.current ? state.current.file : null);
    }
  }

  // ---- Start up ----

  function init() {
    els.video = byId("bg-video");
    els.clock = byId("clock");
    els.suffix = byId("clock-suffix");
    els.greeting = byId("greeting");
    els.place = byId("place");

    renderClock();
    setInterval(renderClock, 1000);
    setInterval(checkForChanges, 60 * 1000);

    els.video.addEventListener("playing", function () {
      document.body.classList.add("has-video");
    });
    els.video.addEventListener("error", function () {
      console.warn("Could not play", state.current && state.current.file);
      showGradient();
    });

    document.addEventListener("keydown", handleKeydown);

    Clips.load()
      .then(function (clips) {
        state.clips = clips;
        loadClip(null);
      })
      .catch(function (err) {
        console.warn("Could not read videos.json:", err);
        showGradient();
      });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
