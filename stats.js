// Public build: analytics is switched off. Nothing is recorded or sent anywhere.
(function (root) {
  const now = () => performance.now();
  root.Stats = { ok: false, id: null, ev() {}, now, sec: t => Math.round((now() - t) / 100) / 10, flush() {}, where: () => ({}), set() {}, next: () => 1, clear() {}, begin() {} };
  root.Settings = { pause: false, minutes: () => 0, async load() {} };
})(window);
