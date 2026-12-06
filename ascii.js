/* ASCII Art Studio: core conversion (no DOM, so it also runs in Node).
 * RGBA pixels (already shrunk to cols x rows) -> lines of characters or emoji.
 */
(function (root) {
  "use strict";

  // Luminance sets are listed from empty-looking to dense-looking.
  // Color sets map each cell to the nearest emoji color.
  var SETS = {
    classic:  { label: "Classic ASCII", kind: "lum", aspect: 0.5, chars: " .:-=+*#%@".split("") },
    detailed: { label: "Detailed ASCII (70 levels)", kind: "lum", aspect: 0.5, chars: " .'`^\",:;Il!i><~+_-?][}{1)(|\\/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$".split("") },
    minimal:  { label: "Minimal", kind: "lum", aspect: 0.5, chars: " .:+#".split("") },
    blocks:   { label: "Shade blocks", kind: "lum", aspect: 0.5, chars: [" ", "░", "▒", "▓", "█"] },
    binary:   { label: "Binary", kind: "lum", aspect: 0.5, chars: [" ", "0", "1"] },
    moon:     { label: "Emoji moon phases", kind: "lum", aspect: 1, chars: ["🌑", "🌘", "🌗", "🌖", "🌕"] },
    squares:  { label: "Emoji color squares", kind: "color", aspect: 1, colors: [
      ["⬛", 30, 30, 30], ["⬜", 240, 240, 240], ["🟥", 220, 50, 50], ["🟧", 245, 150, 40], ["🟨", 250, 215, 60],
      ["🟩", 80, 170, 70], ["🟦", 60, 120, 220], ["🟪", 150, 80, 200], ["🟫", 130, 85, 55]] },
    hearts:   { label: "Emoji hearts", kind: "color", aspect: 1, colors: [
      ["🖤", 30, 30, 30], ["🤍", 240, 240, 240], ["❤️", 220, 50, 50], ["🧡", 245, 150, 40], ["💛", 250, 215, 60],
      ["💚", 80, 170, 70], ["💙", 60, 120, 220], ["💜", 150, 80, 200], ["🤎", 130, 85, 55]] },
    custom:   { label: "Custom (you type them)", kind: "lum", aspect: 0.5, chars: " .:oO@".split("") }
  };

  function lum(r, g, b) { return (0.299 * r + 0.587 * g + 0.114 * b) / 255; }

  /**
   * opts: { set, custom (string, sparse -> dense), brightness (-1..1), contrast (0..3), invert, denseIsBright }
   * returns { lines: string[], colors: [r,g,b][][] , cols, rows, set }
   * "denseIsBright" is true for light-on-dark output, so bright pixels get dense characters.
   */
  function convert(rgba, cols, rows, opts) {
    opts = opts || {};
    var set = SETS[opts.set] || SETS.classic;
    var brightness = opts.brightness || 0, contrast = opts.contrast == null ? 1 : opts.contrast;
    var chars = set.chars;
    if (opts.set === "custom") {
      var c = Array.from(opts.custom || "").filter(Boolean);
      chars = c.length >= 2 ? c : SETS.custom.chars;
    }
    var denseIsBright = opts.denseIsBright !== false;
    var lines = [], colors = [], x, y;
    for (y = 0; y < rows; y++) {
      var line = "", crow = [];
      for (x = 0; x < cols; x++) {
        var i = (y * cols + x) * 4, r = rgba[i], g = rgba[i + 1], b = rgba[i + 2];
        // brightness and contrast act on each channel, so color sets benefit too
        var f = function (v) { return Math.min(255, Math.max(0, (v - 128) * contrast + 128 + brightness * 255)); };
        r = f(r); g = f(g); b = f(b);
        crow.push([r, g, b]);
        if (set.kind === "color") {
          var best = 0, bd = Infinity;
          for (var k = 0; k < set.colors.length; k++) {
            var s = set.colors[k], d = (s[1] - r) * (s[1] - r) + (s[2] - g) * (s[2] - g) + (s[3] - b) * (s[3] - b);
            if (d < bd) { bd = d; best = k; }
          }
          line += set.colors[best][0];
        } else {
          var t = lum(r, g, b);
          if (opts.invert) t = 1 - t;
          if (!denseIsBright) t = 1 - t;
          line += chars[Math.min(chars.length - 1, Math.floor(t * chars.length))];
        }
      }
      lines.push(line); colors.push(crow);
    }
    return { lines: lines, colors: colors, cols: cols, rows: rows, set: opts.set || "classic" };
  }

  // How many text rows for a given width, so the picture keeps its shape.
  function rowsFor(cols, imgW, imgH, aspect) { return Math.max(4, Math.round(cols * (imgH / imgW) * aspect)); }

  var api = { SETS: SETS, convert: convert, rowsFor: rowsFor };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.AsciiArt = api;
})(typeof window !== "undefined" ? window : globalThis);
