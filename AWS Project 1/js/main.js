document.addEventListener('DOMContentLoaded', function () {

  // ── Light / Dark mode toggle ───────────────────────────────
  const themeToggle = document.getElementById('themeToggle');
  const themeIcon   = document.getElementById('themeIcon');

  function applyTheme(mode) {
    if (mode === 'light') {
      document.body.classList.add('light');
      if (themeIcon) { themeIcon.classList.remove('fa-sun'); themeIcon.classList.add('fa-moon'); }
    } else {
      document.body.classList.remove('light');
      if (themeIcon) { themeIcon.classList.remove('fa-moon'); themeIcon.classList.add('fa-sun'); }
    }
  }

  // Apply saved preference on load
  applyTheme(localStorage.getItem('theme') || 'dark');

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      const isLight = document.body.classList.contains('light');
      const next = isLight ? 'dark' : 'light';
      localStorage.setItem('theme', next);
      applyTheme(next);
    });
  }

  // ── Hamburger menu ──────────────────────────────────────────
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');

  if (hamburger && navLinks) {
    hamburger.addEventListener('click', function () {
      const isOpen = navLinks.classList.toggle('open');
      hamburger.setAttribute('aria-expanded', isOpen);
    });

    navLinks.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        navLinks.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
      });
    });

    // Close on outside click
    document.addEventListener('click', function (e) {
      if (!navLinks.contains(e.target) && !hamburger.contains(e.target)) {
        navLinks.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // ── Navbar scroll shadow ────────────────────────────────────
  const navbar = document.getElementById('navbar');
  if (navbar) {
    window.addEventListener('scroll', function () {
      navbar.style.boxShadow = window.scrollY > 20
        ? '0 4px 30px rgba(0,0,0,0.5)'
        : 'none';
    });
  }

  // ── Blog search ────────────────────────────────────────────
  const searchInput = document.getElementById('blogSearch');
  const searchClear = document.getElementById('searchClear');
  const searchCount = document.getElementById('searchCount');
  const allPosts    = document.querySelectorAll('#blogPostsGrid .blog-card');

  function runSearch(query) {
    const q = query.toLowerCase().trim();
    let visible = 0;

    allPosts.forEach(function (card) {
      const text = card.innerText.toLowerCase();
      const match = !q || text.includes(q);
      card.style.display = match ? '' : 'none';
      if (match) visible++;
    });

    if (searchCount) {
      searchCount.textContent = q ? visible + ' result' + (visible !== 1 ? 's' : '') : '';
    }
    if (searchClear) {
      searchClear.classList.toggle('hidden', !q);
    }
    if (emptyMsg) {
      emptyMsg.classList.toggle('hidden', visible > 0);
    }
  }

  if (searchInput) {
    searchInput.addEventListener('input', function () {
      // Reset tab active state to "All" when searching
      tabs.forEach(function (t) { t.classList.remove('active'); });
      const allTab = document.querySelector('.blog-tab[data-filter="all"]');
      if (allTab) allTab.classList.add('active');
      allPosts.forEach(function (p) { p.style.display = ''; });
      runSearch(searchInput.value);
    });
  }

  if (searchClear) {
    searchClear.addEventListener('click', function () {
      searchInput.value = '';
      runSearch('');
      searchInput.focus();
    });
  }

  // ── Blog category tabs ─────────────────────────────────────
  const tabs      = document.querySelectorAll('.blog-tab');
  const posts     = document.querySelectorAll('#blogPostsGrid .blog-card');
  const emptyMsg  = document.getElementById('blogEmpty');

  if (tabs.length) {
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        tabs.forEach(function (t) { t.classList.remove('active'); });
        tab.classList.add('active');

        const filter = tab.dataset.filter;
        let visible = 0;

        // Clear search when switching tabs
        if (searchInput) { searchInput.value = ''; }
        if (searchClear) { searchClear.classList.add('hidden'); }
        if (searchCount) { searchCount.textContent = ''; }

        posts.forEach(function (post) {
          const match = filter === 'all' || post.dataset.category === filter;
          post.style.display = match ? '' : 'none';
          if (match) visible++;
        });

        if (emptyMsg) {
          emptyMsg.classList.toggle('hidden', visible > 0);
        }
      });
    });
  }

  // ── Contact form ────────────────────────────────────────────
  const form        = document.getElementById('contactForm');
  const formSuccess = document.getElementById('formSuccess');

  if (!form) return;

  function showErr(id, msg) {
    const el = document.getElementById(id);
    if (el) el.textContent = msg;
  }

  function clearErrs() {
    ['firstNameErr','lastNameErr','emailErr','topicErr','messageErr'].forEach(function (id) {
      const el = document.getElementById(id);
      if (el) el.textContent = '';
    });
  }

  function isValidEmail(val) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    clearErrs();

    const firstName = (document.getElementById('firstName') || {}).value?.trim() || '';
    const lastName  = (document.getElementById('lastName')  || {}).value?.trim() || '';
    const email     = (document.getElementById('email')     || {}).value?.trim() || '';
    const topic     = (document.getElementById('topic')     || {}).value         || '';
    const message   = (document.getElementById('message')   || {}).value?.trim() || '';

    let valid = true;

    if (!firstName) { showErr('firstNameErr', 'First name is required.'); valid = false; }
    if (!lastName)  { showErr('lastNameErr',  'Last name is required.');  valid = false; }
    if (!email)          { showErr('emailErr', 'Email is required.');          valid = false; }
    else if (!isValidEmail(email)) { showErr('emailErr', 'Enter a valid email.'); valid = false; }
    if (!topic)   { showErr('topicErr',   'Please select a topic.');   valid = false; }
    if (!message) { showErr('messageErr', 'Message cannot be empty.'); valid = false; }

    if (!valid) return;

    // Build mailto and show success
    const subject = encodeURIComponent('Portfolio Contact: ' + topic + ' from ' + firstName + ' ' + lastName);
    const body    = encodeURIComponent(
      'Name: ' + firstName + ' ' + lastName +
      '\nEmail: ' + email +
      '\nTopic: ' + topic +
      '\n\nMessage:\n' + message
    );

    // Open email
    window.open('mailto:ayodeledaniel0240@gmail.com?subject=' + subject + '&body=' + body);

    // Open WhatsApp
    const waText = encodeURIComponent(
      'Hi Daniel! I reached out via your portfolio.' +
      '\n\nName: ' + firstName + ' ' + lastName +
      '\nEmail: ' + email +
      '\nTopic: ' + topic +
      '\n\nMessage: ' + message
    );
    window.open('https://wa.me/2349039062561?text=' + waText, '_blank');

    form.classList.add('hidden');
    if (formSuccess) {
      formSuccess.classList.remove('hidden');
      formSuccess.classList.add('visible');
    }
  });

});
