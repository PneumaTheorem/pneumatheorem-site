/* 主視覺：視差與眨眼（2026-12-05）。沒有第三方、不存任何東西（隱私頁的承諾）。
   圖是 build.py 的 hero_art：demo/ 的完整圖，不拆層。睜眼、半閉、全閉三張疊在一起，溶解切換。
   夜用 A／B／C，白天用 A1／A2／A3，跟著系統深淺色與右下角日夜按鈕（picture.dn）。
   - 滑鼠（電腦）：整張人物往滑鼠的反方向挪。
   - 捲動：人物跟得慢一點。
   - 眨眼：睜 → 半閉 → 全閉 → 睜，溶解過渡，約 3–7 秒一次；分頁看不到的時候不眨。
   系統設了「減少動態」就整個不動（只剩睜眼那張）。 */
(function () {
  var art = document.querySelector('.hero-art[data-parallax]');
  if (!art || !window.requestAnimationFrame) return;

  // 預抓眨眼幀（含日夜 srcset），溶解時才不會閃。
  function prefetch() {
    var urls = {};
    art.querySelectorAll('source[srcset], img[src]').forEach(function (el) {
      var set = el.getAttribute('srcset') || '';
      set.split(',').forEach(function (part) {
        var u = part.trim().split(/\s+/)[0];
        if (u) urls[u] = true;
      });
      if (el.src) urls[el.src] = true;
    });
    Object.keys(urls).forEach(function (u) { var i = new Image(); i.src = u; });
  }
  prefetch();

  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var ch = art.querySelector('.layer-char');
  var hero = art.parentElement;
  var S = 1.06;
  var mx = 0, my = 0, x = 0, y = 0, raf = 0;
  function apply() {
    raf = 0;
    x += (mx - x) * 0.07;
    y += (my - y) * 0.07;
    var h = hero.offsetHeight || 1;
    var s = Math.max(0, Math.min(1, (window.scrollY || window.pageYOffset || 0) / h));
    if (ch) {
      ch.style.transform = 'translate3d(' + (-x * 22).toFixed(2) + 'px,' + (s * h * 0.10 - y * 14).toFixed(2) + 'px,0) scale(' + S + ')';
    }
    if (Math.abs(mx - x) > 0.002 || Math.abs(my - y) > 0.002) raf = window.requestAnimationFrame(apply);
  }
  function kick() { if (!raf) raf = window.requestAnimationFrame(apply); }
  window.addEventListener('pointermove', function (e) {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    mx = e.clientX / window.innerWidth - 0.5;
    my = e.clientY / window.innerHeight - 0.5;
    kick();
  }, { passive: true });
  window.addEventListener('scroll', kick, { passive: true });
  window.addEventListener('resize', kick);
  kick();

  var b1 = art.querySelector('.blink.b1'), b2 = art.querySelector('.blink.b2');
  if (!b1 || !b2) return;
  // 睜眼那張永遠在底下不藏；只把半閉／全閉溶上去再溶掉，缺圖時也不會閃成空底。
  function frame(name) {
    b1.style.opacity = name === 'b1' ? '1' : '0';
    b2.style.opacity = name === 'b2' ? '1' : '0';
  }
  function blink() {
    if (!document.hidden) {
      frame('b1');
      setTimeout(function () { frame('b2'); }, 90);
      setTimeout(function () { frame('open'); }, 90 + 70 + 80);
    }
    setTimeout(blink, 3000 + Math.random() * 4000);
  }
  setTimeout(blink, 1800 + Math.random() * 1200);
})();

/* 場景的點點（2026-11-13）：一個季節、一個室內、一個室外。點點或手機左右滑換一張。不自動輪播。 */
(function () {
  var box = document.querySelector('[data-scenes]');
  if (!box) return;
  var slides = box.querySelectorAll('.slide'), dots = box.querySelectorAll('.scene-dots button'), cur = 0;
  function go(i) {
    cur = (i + slides.length) % slides.length;
    for (var k = 0; k < slides.length; k++) {
      slides[k].classList.toggle('is-on', k === cur);
      if (dots[k]) dots[k].setAttribute('aria-selected', k === cur ? 'true' : 'false');
    }
  }
  for (var k = 0; k < dots.length; k++) (function (i) { dots[i].addEventListener('click', function () { go(i); }); })(k);
  var x0 = null;
  box.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', function (e) {
    if (x0 == null) return;
    var dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 40) go(cur + (dx < 0 ? 1 : -1));
    x0 = null;
  }, { passive: true });
})();
