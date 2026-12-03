// timeofday.js — pure functions: no DOM, no chrome.* calls, so Node can test them.
//
// Time windows (local time):
//   5:00 – 8:59   dawn
//   9:00 – 16:59  day
//   17:00 – 19:59 dusk
//   20:00 – 4:59  night

var TimeOfDay = (function () {

  // Returns "dawn", "day", "dusk" or "night" for an hour (0–23).
  function periodForHour(hour) {
    if (hour >= 5 && hour < 9) return "dawn";
    if (hour >= 9 && hour < 17) return "day";
    if (hour >= 17 && hour < 20) return "dusk";
    return "night";
  }

  // Greeting based on the hour of day.
  function greetingForHour(hour) {
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  }

  // Clock text such as "3:05" and "PM" (12-hour, no leading zero on the hour).
  function clockParts(date) {
    var h = date.getHours();
    var m = date.getMinutes();
    var suffix = h >= 12 ? "PM" : "AM";
    var h12 = h % 12;
    if (h12 === 0) h12 = 12;
    return {
      time: h12 + ":" + (m < 10 ? "0" + m : String(m)),
      suffix: suffix
    };
  }

  return {
    periodForHour: periodForHour,
    greetingForHour: greetingForHour,
    clockParts: clockParts
  };
})();

// Allow Node tests to load this file with require(); the browser ignores it.
if (typeof module !== "undefined") module.exports = TimeOfDay;
