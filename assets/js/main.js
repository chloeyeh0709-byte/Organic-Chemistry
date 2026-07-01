/* ==========================================================================
   有機化學互動講義 — 共用互動邏輯
   1. 行動裝置漢堡選單（開關側邊 sidebar）
   2. Scroll-spy：捲動時自動高亮目前所在章節小節的 TOC 連結
   ========================================================================== */

(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    initSidebarToggle();
    initScrollSpy();
    markActiveChapterLink();
  });

  function initSidebarToggle() {
    var sidebar = document.querySelector('.sidebar');
    var overlay = document.querySelector('.sidebar-overlay');
    var openBtn = document.querySelector('.hamburger-btn');
    var closeBtn = document.querySelector('.sidebar-close');

    if (!sidebar) return;

    function openSidebar() {
      sidebar.classList.add('open');
      if (overlay) overlay.classList.add('open');
      if (openBtn) openBtn.setAttribute('aria-expanded', 'true');
    }

    function closeSidebar() {
      sidebar.classList.remove('open');
      if (overlay) overlay.classList.remove('open');
      if (openBtn) openBtn.setAttribute('aria-expanded', 'false');
    }

    if (openBtn) {
      openBtn.addEventListener('click', function () {
        if (sidebar.classList.contains('open')) {
          closeSidebar();
        } else {
          openSidebar();
        }
      });
    }

    if (closeBtn) closeBtn.addEventListener('click', closeSidebar);
    if (overlay) overlay.addEventListener('click', closeSidebar);

    // 點選 TOC 連結後（僅行動裝置）自動關閉選單
    document.querySelectorAll('.toc-link, .chapter-link').forEach(function (link) {
      link.addEventListener('click', function () {
        if (window.innerWidth <= 960) closeSidebar();
      });
    });

    // 視窗放大回桌面尺寸時重設狀態
    window.addEventListener('resize', function () {
      if (window.innerWidth > 960) closeSidebar();
    });
  }

  function markActiveChapterLink() {
    var currentPath = window.location.pathname.split('/').pop();
    document.querySelectorAll('.chapter-link').forEach(function (link) {
      var href = link.getAttribute('href') || '';
      if (href.split('/').pop() === currentPath) {
        link.classList.add('active');
      }
    });
  }

  function initScrollSpy() {
    var sections = Array.prototype.slice.call(document.querySelectorAll('section.content-section[id]'));
    var tocLinks = Array.prototype.slice.call(document.querySelectorAll('.toc-link'));
    if (!sections.length || !tocLinks.length) return;

    var linkMap = {};
    tocLinks.forEach(function (link) {
      var id = (link.getAttribute('href') || '').replace('#', '');
      linkMap[id] = link;
    });

    var activeId = null;

    function setActive(id) {
      if (id === activeId) return;
      activeId = id;
      tocLinks.forEach(function (link) { link.classList.remove('active'); });
      var current = linkMap[id];
      if (current) {
        current.classList.add('active');
        if (typeof current.scrollIntoView === 'function') {
          current.scrollIntoView({ block: 'nearest' });
        }
      }
    }

    if ('IntersectionObserver' in window) {
      var visibleRatios = {};

      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          visibleRatios[entry.target.id] = entry.isIntersecting ? entry.intersectionRatio : 0;
        });

        var bestId = null;
        var bestRatio = 0;
        sections.forEach(function (section) {
          var ratio = visibleRatios[section.id] || 0;
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestId = section.id;
          }
        });

        if (bestId) {
          setActive(bestId);
        } else {
          // 沒有任何區塊在可視範圍時，依捲動位置挑選最接近的一個
          var scrollPos = window.scrollY + window.innerHeight * 0.3;
          var fallback = sections[0].id;
          sections.forEach(function (section) {
            if (section.offsetTop <= scrollPos) fallback = section.id;
          });
          setActive(fallback);
        }
      }, {
        rootMargin: '-15% 0px -55% 0px',
        threshold: [0, 0.1, 0.25, 0.5, 0.75, 1]
      });

      sections.forEach(function (section) { observer.observe(section); });
    } else {
      // 後備方案：監聽捲動事件
      window.addEventListener('scroll', function () {
        var scrollPos = window.scrollY + window.innerHeight * 0.3;
        var current = sections[0].id;
        sections.forEach(function (section) {
          if (section.offsetTop <= scrollPos) current = section.id;
        });
        setActive(current);
      }, { passive: true });
    }

    // 初始化
    setActive(sections[0].id);
  }
})();
