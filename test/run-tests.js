// run-tests.js — checks the pure logic and videos.json with Node. No browser needed.
// Run with: node test/run-tests.js

"use strict";

var fs = require("fs");
var path = require("path");
var vm = require("vm");
var assert = require("assert");

var root = path.join(__dirname, "..");

// config.js declares a top-level `var CONFIG`. Run it in this context so the
// global exists for clips.js, the same way the browser does.
vm.runInThisContext(fs.readFileSync(path.join(root, "js", "config.js"), "utf8"));

var TimeOfDay = require(path.join(root, "js", "timeofday.js"));
var Clips = require(path.join(root, "js", "clips.js"));

var passed = 0;
var failed = 0;
var warnings = [];

function test(name, fn) {
  try {
    fn();
    passed++;
    console.log("  ok   " + name);
  } catch (err) {
    failed++;
    console.log("  FAIL " + name);
    console.log("       " + err.message);
  }
}

console.log("timeofday.periodForHour");
test("night before 5am and from 8pm", function () {
  assert.strictEqual(TimeOfDay.periodForHour(0), "night");
  assert.strictEqual(TimeOfDay.periodForHour(4), "night");
  assert.strictEqual(TimeOfDay.periodForHour(20), "night");
  assert.strictEqual(TimeOfDay.periodForHour(23), "night");
});
test("dawn 5–8", function () {
  assert.strictEqual(TimeOfDay.periodForHour(5), "dawn");
  assert.strictEqual(TimeOfDay.periodForHour(8), "dawn");
});
test("day 9am–4pm", function () {
  assert.strictEqual(TimeOfDay.periodForHour(9), "day");
  assert.strictEqual(TimeOfDay.periodForHour(16), "day");
});
test("dusk 5–7pm", function () {
  assert.strictEqual(TimeOfDay.periodForHour(17), "dusk");
  assert.strictEqual(TimeOfDay.periodForHour(19), "dusk");
});

console.log("timeofday.greetingForHour");
test("morning, afternoon, evening", function () {
  assert.strictEqual(TimeOfDay.greetingForHour(9), "Good morning");
  assert.strictEqual(TimeOfDay.greetingForHour(12), "Good afternoon");
  assert.strictEqual(TimeOfDay.greetingForHour(16), "Good afternoon");
  assert.strictEqual(TimeOfDay.greetingForHour(17), "Good evening");
});

console.log("timeofday.clockParts");
test("12-hour clock with AM/PM", function () {
  assert.deepStrictEqual(TimeOfDay.clockParts(new Date(2026, 0, 1, 15, 5)), { time: "3:05", suffix: "PM" });
  assert.deepStrictEqual(TimeOfDay.clockParts(new Date(2026, 0, 1, 0, 0)), { time: "12:00", suffix: "AM" });
  assert.deepStrictEqual(TimeOfDay.clockParts(new Date(2026, 0, 1, 12, 30)), { time: "12:30", suffix: "PM" });
});

var sample = [
  { file: "videos/a.mp4", place: "Iceland", timeOfDay: "day" },
  { file: "videos/b.mp4", place: "Banff", timeOfDay: "day" },
  { file: "videos/c.mp4", place: "Patagonia", timeOfDay: "night" },
  { file: "videos/d.mp4", place: null, timeOfDay: "day" },    // unnamed: skipped
  { file: "videos/e.mp4", place: "Lofoten", timeOfDay: null } // no time: still playable
];

console.log("clips.pickClip");
test("never picks an unnamed clip", function () {
  for (var i = 0; i < 50; i++) {
    var pick = Clips.pickClip(sample, "day", null, function () { return i / 50; });
    assert.notStrictEqual(pick.file, "videos/d.mp4");
  }
});
test("can pick a clip with no time of day (time matters less)", function () {
  var seen = {};
  for (var i = 0; i < 200; i++) {
    seen[Clips.pickClip(sample, "day", null, Math.random).file] = true;
  }
  assert.ok(seen["videos/e.mp4"], "clip without a time of day was never picked");
});
test("clips for the current time of day come up more often", function () {
  var counts = { "videos/a.mp4": 0, "videos/c.mp4": 0 };
  for (var i = 0; i < 3000; i++) {
    var pick = Clips.pickClip(sample, "day", null, Math.random);
    if (pick.file in counts) counts[pick.file]++;
  }
  // a and b are day clips (weight 2), c is night (weight 1).
  assert.ok(counts["videos/a.mp4"] > counts["videos/c.mp4"] * 1.3,
    "day clip a=" + counts["videos/a.mp4"] + " night clip c=" + counts["videos/c.mp4"]);
});
test("avoids repeating the current clip when another exists", function () {
  for (var i = 0; i < 50; i++) {
    var pick = Clips.pickClip(sample, "day", "videos/a.mp4", function () { return i / 50; });
    assert.notStrictEqual(pick.file, "videos/a.mp4");
  }
});
test("repeats the only usable clip when nothing else exists", function () {
  var only = [{ file: "videos/x.mp4", place: "Banff", timeOfDay: "dusk" }];
  assert.strictEqual(Clips.pickClip(only, "dusk", "videos/x.mp4", Math.random).file, "videos/x.mp4");
});
test("returns null when no clip is usable (gradient fallback)", function () {
  assert.strictEqual(Clips.pickClip([{ file: "x.mp4", place: null, timeOfDay: "day" }], "day", null, Math.random), null);
  assert.strictEqual(Clips.pickClip([], "day", null, Math.random), null);
  assert.strictEqual(Clips.pickClip(undefined, "day", null, Math.random), null);
});

console.log("videos.json");
var videosPath = path.join(root, "videos.json");
var entries = null;
test("videos.json is a valid array of entries with a file", function () {
  entries = JSON.parse(fs.readFileSync(videosPath, "utf8"));
  assert.ok(Array.isArray(entries), "not an array");
  entries.forEach(function (e, i) {
    assert.strictEqual(typeof e.file, "string", "entry " + i + " has no file");
    assert.ok(["dawn", "day", "dusk", "night", null].indexOf(e.timeOfDay) !== -1,
      "entry " + i + " has an unknown timeOfDay: " + e.timeOfDay);
  });
});
test("every listed file exists in videos/ (when the folder is present)", function () {
  var folder = path.join(root, "videos");
  if (!fs.existsSync(folder)) {
    warnings.push("videos/ folder not found; file check skipped");
    return;
  }
  entries.forEach(function (e) {
    assert.ok(fs.existsSync(path.join(root, e.file)), "missing file: " + e.file);
  });
});
test("reports which entries still need a place", function () {
  var todo = entries.filter(function (e) { return !e.place; });
  if (todo.length) {
    warnings.push(todo.length + " clip(s) still need a place: " +
      todo.map(function (e) { return path.basename(e.file); }).join(", "));
  }
});

console.log("");
warnings.forEach(function (w) { console.log("note: " + w); });
console.log(passed + " passed, " + failed + " failed");
process.exit(failed ? 1 : 0);
