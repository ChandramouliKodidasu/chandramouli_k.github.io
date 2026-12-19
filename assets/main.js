(function () {
  // Mobile menu
  var btn = document.querySelector('.menu-btn');
  var nav = document.querySelector('.nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // Footer year
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();

  // Agent graph (home)
  var svg = document.getElementById('agentGraph');
  if (svg) {
    var notes = {
      user: 'A question or task arrives from a person or another system.',
      planner: 'The supervisor agent breaks the task into steps and decides which specialist runs next.',
      retriever: 'Hybrid search (BM25 + vectors with RRF), metadata filters and a reranker fetch grounded context.',
      tools: 'Tools and APIs are reached through MCP; other agents are reached through A2A.',
      critic: 'A grader checks the draft against the sources and sends it back if it is not grounded.',
      answer: 'The final answer is returned with citations, and the run is traced for evaluation.'
    };
    var out = document.getElementById('graphNote');
    var toggle = document.getElementById('graphToggle');
    var paused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function apply() {
      if (paused) { svg.pauseAnimations(); toggle.textContent = 'Play'; }
      else { svg.unpauseAnimations(); toggle.textContent = 'Pause'; }
    }
    apply();
    toggle.addEventListener('click', function () { paused = !paused; apply(); });
    svg.querySelectorAll('.node').forEach(function (n) {
      function show() {
        svg.querySelectorAll('.node').forEach(function (m) { m.classList.remove('on'); });
        n.classList.add('on');
        out.textContent = notes[n.dataset.k];
      }
      n.addEventListener('click', show);
      n.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(); }
      });
    });
  }

  // Project filters
  var fbtns = document.querySelectorAll('.filters button');
  if (fbtns.length) {
    var items = document.querySelectorAll('.project');
    fbtns.forEach(function (b) {
      b.addEventListener('click', function () {
        fbtns.forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', 'true');
        var f = b.dataset.filter;
        items.forEach(function (p) {
          var tags = (p.dataset.tags || '').split(' ');
          p.hidden = !(f === 'all' || tags.indexOf(f) > -1);
        });
      });
    });
  }

  // Tabs (RAG explorer)
  document.querySelectorAll('[role="tablist"]').forEach(function (list) {
    var tabs = list.querySelectorAll('[role="tab"]');
    tabs.forEach(function (t) {
      t.addEventListener('click', function () {
        tabs.forEach(function (x) {
          x.setAttribute('aria-selected', 'false');
          document.getElementById(x.getAttribute('aria-controls')).hidden = true;
        });
        t.setAttribute('aria-selected', 'true');
        document.getElementById(t.getAttribute('aria-controls')).hidden = false;
      });
      t.addEventListener('keydown', function (e) {
        var i = Array.prototype.indexOf.call(tabs, t);
        var n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : null;
        if (n !== null) { n = (n + tabs.length) % tabs.length; tabs[n].focus(); tabs[n].click(); }
      });
    });
  });

  // Copy email
  var copy = document.getElementById('copyEmail');
  if (copy) {
    copy.addEventListener('click', function () {
      var mail = copy.dataset.mail;
      if (navigator.clipboard) {
        navigator.clipboard.writeText(mail).then(function () {
          copy.textContent = 'Copied';
          setTimeout(function () { copy.textContent = 'Copy email'; }, 1800);
        });
      }
    });
  }
})();

// Browse featured projects without autoplay; the cards remain swipeable and keyboard scrollable.
(function () {
  var slider = document.getElementById('project-slider');
  if (!slider) return;
  document.querySelectorAll('[data-slide]').forEach(function (button) {
    button.addEventListener('click', function () {
      var card = slider.querySelector('.showcase-card');
      var distance = card ? card.getBoundingClientRect().width + 22 : slider.clientWidth;
      slider.scrollBy({ left: button.dataset.slide === 'next' ? distance : -distance, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    });
  });
})();

// Reveal content as it enters the viewport; all content remains visible without JavaScript.
(function () {
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var elements = document.querySelectorAll('.showcase-card, .expertise-card, .flash-card, .architecture-grid article, .case-card, .project, .skill-cat');
  if (!elements.length) return;
  document.documentElement.classList.add('reveal-ready');
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });
  elements.forEach(function (element) { element.classList.add('reveal'); observer.observe(element); });
})();
