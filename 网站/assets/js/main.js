/* ============================================================
   山东诺而固市政工程有限公司  |  全站交互脚本
   原生 JavaScript，无第三方依赖，直接双击 HTML 即可运行
   ============================================================ */

(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. 页头滚动态 ---------- */
  var header = document.querySelector('.header');
  function onScrollHeader() {
    if (!header) return;
    if (window.scrollY > 40) header.classList.add('is-stuck');
    else header.classList.remove('is-stuck');
  }
  onScrollHeader();
  window.addEventListener('scroll', onScrollHeader, { passive: true });

  /* ---------- 2. 移动端抽屉 ---------- */
  var burger = document.querySelector('.burger');
  var drawer = document.querySelector('.drawer');

  function closeDrawer() {
    document.body.classList.remove('drawer-open', 'is-locked');
    if (burger) burger.setAttribute('aria-expanded', 'false');
    if (drawer) drawer.setAttribute('aria-hidden', 'true');
  }

  if (burger && drawer) {
    burger.addEventListener('click', function () {
      var open = document.body.classList.toggle('drawer-open');
      document.body.classList.toggle('is-locked', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
    });
    drawer.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', closeDrawer);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeDrawer();
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 960) closeDrawer();
    });
  }

  /* ---------- 3. 滚动出现 ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if (reveals.length) {
    if (reduceMotion || !('IntersectionObserver' in window)) {
      reveals.forEach(function (el) { el.classList.add('is-in'); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
      reveals.forEach(function (el) { io.observe(el); });

      /* 兜底：个别环境不触发 IntersectionObserver 时，确保首屏内容一定出现 */
      window.addEventListener('load', function () {
        setTimeout(function () {
          document.querySelectorAll('.reveal:not(.is-in)').forEach(function (el) {
            var r = el.getBoundingClientRect();
            if (r.top < window.innerHeight && r.bottom > 0) el.classList.add('is-in');
          });
        }, 700);
      });
    }
  }

  /* ---------- 4. 数字滚动 ---------- */
  var counters = document.querySelectorAll('[data-count]');
  if (counters.length && 'IntersectionObserver' in window && !reduceMotion) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var target = parseFloat(el.getAttribute('data-count'));
        var dur = 1400;
        var start = null;
        var done = false;
        function finish() {
          if (done) return;
          done = true;
          el.textContent = String(target);
        }
        function step(ts) {
          if (done) return;
          if (!start) start = ts;
          var p = Math.min((ts - start) / dur, 1);
          var eased = 1 - Math.pow(1 - p, 3);
          el.textContent = String(Math.round(target * eased));
          if (p < 1) requestAnimationFrame(step);
          else finish();
        }
        requestAnimationFrame(step);
        setTimeout(finish, dur + 900);
        cio.unobserve(el);
      });
    }, { threshold: 0.4 });
    counters.forEach(function (el) { cio.observe(el); });
  }

  /* ---------- 5. 分类筛选 ---------- */
  document.querySelectorAll('[data-filter-group]').forEach(function (group) {
    var buttons = group.querySelectorAll('.filter');
    var listSel = group.getAttribute('data-filter-group');
    var items = document.querySelectorAll(listSel + ' [data-cat]');
    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var val = btn.getAttribute('data-filter');
        buttons.forEach(function (b) { b.classList.toggle('is-active', b === btn); });
        items.forEach(function (item) {
          var match = val === 'all' || item.getAttribute('data-cat') === val;
          item.style.display = match ? '' : 'none';
        });
      });
    });
  });

  /* ---------- 6. 详情弹层 ---------- */
  var modal = document.getElementById('modal');
  var details = window.SITE_DETAILS || {};

  function openModal(key) {
    var data = details[key];
    if (!modal || !data) return;

    var media = modal.querySelector('[data-modal-media]');
    var meta = modal.querySelector('[data-modal-meta]');
    var title = modal.querySelector('[data-modal-title]');
    var body = modal.querySelector('[data-modal-body]');
    var facts = modal.querySelector('[data-modal-facts]');

    if (data.image) {
      media.innerHTML = '<img src="' + data.image + '" alt="' + data.title + '">';
      media.style.display = '';
    } else {
      media.innerHTML = '';
      media.style.display = 'none';
    }

    meta.innerHTML = '<em>' + (data.cat || '') + '</em><span>' + (data.date || '') + '</span>';
    title.textContent = data.title;

    body.innerHTML = (data.paras || []).map(function (p) { return '<p>' + p + '</p>'; }).join('');

    if (data.facts && data.facts.length) {
      facts.innerHTML = data.facts.map(function (f) {
        return '<div><span>' + f[0] + '</span><b>' + f[1] + '</b></div>';
      }).join('');
      facts.style.display = '';
    } else {
      facts.innerHTML = '';
      facts.style.display = 'none';
    }

    modal.classList.add('is-open');
    document.body.classList.add('is-locked');
    modal.querySelector('.modal__panel').scrollTop = 0;
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove('is-open');
    if (!document.body.classList.contains('drawer-open')) {
      document.body.classList.remove('is-locked');
    }
  }

  if (modal) {
    document.querySelectorAll('[data-modal]').forEach(function (el) {
      el.addEventListener('click', function () {
        openModal(el.getAttribute('data-modal'));
      });
      el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openModal(el.getAttribute('data-modal'));
        }
      });
    });

    modal.querySelectorAll('[data-close]').forEach(function (el) {
      el.addEventListener('click', closeModal);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeModal();
    });
  }

  /* ---------- 7. 回到顶部 ---------- */
  var toTop = document.querySelector('.to-top');
  if (toTop) {
    window.addEventListener('scroll', function () {
      toTop.classList.toggle('is-show', window.scrollY > 600);
    }, { passive: true });
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }

  /* ---------- 8. 咨询表单（纯前端，不依赖服务器） ---------- */
  var form = document.getElementById('inquiry-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.querySelector('[name="name"]');
      var phone = form.querySelector('[name="phone"]');
      var msg = form.querySelector('.form-msg');

      if (!name.value.trim()) { name.focus(); return; }
      if (!/^[0-9\-+\s()]{7,20}$/.test(phone.value.trim())) {
        phone.focus();
        phone.style.borderColor = '#c65a4a';
        return;
      }
      phone.style.borderColor = '';

      msg.textContent = '已记录，' + name.value.trim() + '，我们会尽快与您电话联系。如需即时沟通，请直接拨打 15054162667。';
      msg.classList.add('is-show');
      form.reset();
    });
  }

  /* ---------- 9. 页脚年份 ---------- */
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();