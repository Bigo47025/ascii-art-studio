// ASCII Art Studio: connects the page to ascii.js. Photos and webcam frames stay on your device.
(function () {
  "use strict";
  var A = window.AsciiArt;
  var $ = function (id) { return document.getElementById(id); };
  var state = { source: null, name: "ascii-art", result: null, stream: null, raf: 0, last: 0 };
  var THEMES = { green: { bg: "#020a04", fg: "#39ff6a" }, amber: { bg: "#0a0600", fg: "#ffb000" }, white: { bg: "#000000", fg: "#f2f2f2" }, paper: { bg: "#fbfbf7", fg: "#111111" } };

  Object.keys(A.SETS).forEach(function (k) { var o = document.createElement("option"); o.value = k; o.textContent = A.SETS[k].label; $("set").appendChild(o); });

  function srcSize(s) { return { w: s.videoWidth || s.naturalWidth || s.width, h: s.videoHeight || s.naturalHeight || s.height }; }

  function pixels(cols, rows) {
    var s = state.source, z = srcSize(s);
    var c = document.createElement("canvas"); c.width = cols; c.height = rows;
    var g = c.getContext("2d", { willReadFrequently: true }); g.imageSmoothingQuality = "high";
    g.drawImage(s, 0, 0, z.w, z.h, 0, 0, cols, rows);
    return g.getImageData(0, 0, cols, rows).data;
  }

  function fit() {
    var out = $("out"), screen = $("screen"), cols = state.result.cols, set = A.SETS[$("set").value];
    out.style.fontSize = "10px"; out.style.lineHeight = "1";
    var chars = out.textContent.split("\n")[0], probe = document.createElement("span");
    probe.style.cssText = "position:absolute;visibility:hidden;white-space:pre;font:inherit";
    probe.textContent = chars; out.appendChild(probe);
    var w10 = probe.getBoundingClientRect().width; out.removeChild(probe);
    var avail = screen.clientWidth - 24, fs = Math.max(2, Math.min(18, 10 * avail / w10)), cellW = w10 / cols * fs / 10;
    out.style.fontSize = fs + "px"; out.style.lineHeight = (cellW / set.aspect) + "px";
  }

  function render() {
    if (!state.source) return;
    var z = srcSize(state.source); if (!z.w) return;
    var setKey = $("set").value, set = A.SETS[setKey], cols = +$("cols").value, theme = $("theme").value;
    var rows = A.rowsFor(cols, z.w, z.h, set.aspect);
    $("colsOut").textContent = cols; $("briOut").textContent = $("bri").value; $("conOut").textContent = $("con").value;
    $("customRow").hidden = setKey !== "custom";
    var res = A.convert(pixels(cols, rows), cols, rows, {
      set: setKey, custom: $("custom").value, brightness: +$("bri").value / 100, contrast: +$("con").value / 100,
      invert: $("invert").checked, denseIsBright: theme !== "paper"
    });
    state.result = res;
    var out = $("out");
    $("stage").className = "stage has theme-" + theme;
    if ($("color").checked) {
      out.innerHTML = res.lines.map(function (line, y) {
        var chars = Array.from(line), html = "";
        chars.forEach(function (ch, x) { var c = res.colors[y][x]; html += "<span style=\"color:rgb(" + (c[0] | 0) + "," + (c[1] | 0) + "," + (c[2] | 0) + ")\">" + ch.replace("<", "&lt;") + "</span>"; });
        return html;
      }).join("\n");
    } else {
      out.textContent = res.lines.join("\n");
    }
    fit();
  }

  function toast(msg) { $("toast").textContent = msg; clearTimeout(toast.t); toast.t = setTimeout(function () { $("toast").textContent = ""; }, 2200); }
  function text() { return state.result ? state.result.lines.join("\n") + "\n" : ""; }
  function download(name, blob) {
    var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  function pngCanvas() {
    var res = state.result, set = A.SETS[$("set").value], th = THEMES[$("theme").value], fs = 16;
    var font = fs + "px 'DejaVu Sans Mono', Menlo, Consolas, monospace";
    var probe = document.createElement("canvas").getContext("2d"); probe.font = font;
    var cellW = set.kind === "color" || set.aspect === 1 ? fs * 1.25 : probe.measureText("M").width, cellH = cellW / set.aspect;
    var cv = document.createElement("canvas"); cv.width = Math.ceil(res.cols * cellW + 40); cv.height = Math.ceil(res.rows * cellH + 40);
    var g = cv.getContext("2d"); g.fillStyle = th.bg; g.fillRect(0, 0, cv.width, cv.height);
    g.font = font; g.textBaseline = "middle"; g.textAlign = "center";
    g.fillStyle = th.fg;
    res.lines.forEach(function (line, y) {
      Array.from(line).forEach(function (ch, x) {
        if (ch === " ") return;
        if ($("color").checked) { var c = res.colors[y][x]; g.fillStyle = "rgb(" + (c[0] | 0) + "," + (c[1] | 0) + "," + (c[2] | 0) + ")"; }
        g.fillText(ch, 20 + x * cellW + cellW / 2, 20 + y * cellH + cellH / 2);
      });
    });
    return cv;
  }

  function loadUrl(url, name) {
    stopCam();
    var img = new Image(); img.onload = function () { state.source = img; state.name = name; render(); };
    img.onerror = function () { toast("Could not load that image."); }; img.src = url;
  }
  function loadFile(f) { if (f) loadUrl(URL.createObjectURL(f), f.name.replace(/\.[^.]+$/, "") || "ascii-art"); }

  // ---- Webcam ----
  function tick(t) {
    if (!state.stream) return;
    if (t - state.last > 66) { state.last = t; render(); }   // about 15 frames a second
    state.raf = requestAnimationFrame(tick);
  }
  function startCam() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { $("camMsg").textContent = "Webcam is not available in this browser."; return; }
    navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 }, audio: false }).then(function (stream) {
      var v = $("video"); v.srcObject = stream; state.stream = stream;
      v.play().then(function () {
        state.source = v; state.name = "webcam";
        $("camBtn").textContent = "Stop webcam"; $("freezeBtn").hidden = false; $("camMsg").textContent = "Live. Frames stay on your device.";
        state.raf = requestAnimationFrame(tick);
      });
    }).catch(function () { $("camMsg").textContent = "Could not use the webcam. Check your browser's camera permission."; });
  }
  function stopCam() {
    if (state.stream) { state.stream.getTracks().forEach(function (t) { t.stop(); }); state.stream = null; cancelAnimationFrame(state.raf); }
    $("camBtn").textContent = "Start webcam"; $("freezeBtn").hidden = true;
  }
  function freeze() {
    var v = $("video"), c = document.createElement("canvas"); c.width = v.videoWidth; c.height = v.videoHeight;
    c.getContext("2d").drawImage(v, 0, 0); stopCam(); state.source = c; state.name = "webcam-frame"; $("camMsg").textContent = "Frame frozen."; render();
  }

  $("file").addEventListener("change", function (e) { loadFile(e.target.files[0]); });
  var drop = $("drop");
  ["dragenter", "dragover"].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add("over"); }); });
  ["dragleave", "drop"].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove("over"); }); });
  drop.addEventListener("drop", function (e) { loadFile(e.dataTransfer.files[0]); });
  $("samples").addEventListener("click", function (e) { var b = e.target.closest("button[data-src]"); if (b) loadUrl(b.dataset.src, b.dataset.src.split("/").pop().replace(/\.[^.]+$/, "")); });
  ["set", "custom", "cols", "bri", "con", "invert", "theme", "color"].forEach(function (id) { $(id).addEventListener("input", render); });
  $("camBtn").addEventListener("click", function () { state.stream ? stopCam() : startCam(); });
  $("freezeBtn").addEventListener("click", freeze);
  window.addEventListener("resize", function () { if (state.result) fit(); });

  $("copyBtn").addEventListener("click", function () {
    var t = text(); if (!t) return toast("Nothing to copy yet.");
    function fallback() { var ta = document.createElement("textarea"); ta.value = t; document.body.appendChild(ta); ta.select(); var ok = document.execCommand("copy"); ta.remove(); toast(ok ? "Copied." : "Copy failed. Select the text and copy it."); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { toast("Copied to clipboard."); }, fallback); else fallback();
  });
  $("txtBtn").addEventListener("click", function () { if (state.result) download(state.name + ".txt", new Blob([text()], { type: "text/plain" })); });
  $("pngBtn").addEventListener("click", function () { if (state.result) pngCanvas().toBlob(function (b) { download(state.name + ".png", b); }); });

  window.__ascii = { state: state, render: render, pngCanvas: pngCanvas };
})();
