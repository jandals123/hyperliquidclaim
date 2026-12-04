/* Tiny event tracker.
 * Set window.TRACK_URL to an endpoint that accepts POSTed JSON (e.g. a Cloudflare
 * Worker) or leave it unset and events are kept in localStorage for inspection.
 *
 * Events: page_view, click_connect, wallet_connected, signature_requested,
 *         signature_done, error
 */
(function () {
  var TRACK_URL = window.TRACK_URL || "";
  var KEY = "hl_events";
  var sid = sessionStorage.getItem("hl_sid");
  if (!sid) {
    sid = Math.random().toString(36).slice(2) + Date.now().toString(36);
    sessionStorage.setItem("hl_sid", sid);
  }

  function log(event, data) {
    var payload = {
      e: event,
      sid: sid,
      p: location.pathname + location.search,
      r: document.referrer || "",
      ua: navigator.userAgent,
      ts: Date.now()
    };
    if (data) for (var k in data) payload[k] = data[k];

    try {
      var arr = JSON.parse(localStorage.getItem(KEY) || "[]");
      arr.push(payload);
      localStorage.setItem(KEY, JSON.stringify(arr.slice(-200)));
    } catch (e) {}

    if (TRACK_URL) {
      try {
        fetch(TRACK_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          keepalive: true
        });
      } catch (e) {}
    }
  }

  window.hlTrack = log;
  log("page_view");

  document.addEventListener("click", function (ev) {
    var b = ev.target.closest && ev.target.closest("button");
    if (b) log("click_button", { id: b.id || "", text: (b.textContent || "").trim().slice(0, 40) });
  });
})();
