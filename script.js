/**
 * @thesyncoder — script.js
 * Handles: navbar scroll, mobile menu, note accordion,
 * fade-in observer, modal, form validation, back-to-top
 */

/* ===================================================
   1. NAVBAR — scroll state + active link
   =================================================== */
const navbar    = document.getElementById('navbar');
const navLinks  = document.querySelectorAll('.nav-link');
const sections  = document.querySelectorAll('section[id]');

function updateNavbar() {
  // Sticky style on scroll
  if (window.scrollY > 40) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }

  // Highlight active nav link based on scroll position
  let currentSection = '';
  sections.forEach(section => {
    const sectionTop = section.offsetTop - 100;
    if (window.scrollY >= sectionTop) {
      currentSection = section.getAttribute('id');
    }
  });

  navLinks.forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href') === `#${currentSection}`) {
      link.classList.add('active');
    }
  });
}

window.addEventListener('scroll', updateNavbar, { passive: true });
updateNavbar(); // Run on load


/* ===================================================
   2. MOBILE MENU — hamburger toggle
   =================================================== */
const hamburger = document.getElementById('hamburger');
const navLinksEl = document.getElementById('navLinks');

hamburger.addEventListener('click', () => {
  const isOpen = navLinksEl.classList.toggle('open');
  hamburger.classList.toggle('open', isOpen);
  hamburger.setAttribute('aria-expanded', isOpen);
  // Prevent body scroll when menu is open
  document.body.style.overflow = isOpen ? 'hidden' : '';
});

// Close menu when a link is clicked
navLinksEl.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    navLinksEl.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  });
});

// Close menu on outside click
document.addEventListener('click', e => {
  if (
    navLinksEl.classList.contains('open') &&
    !navLinksEl.contains(e.target) &&
    !hamburger.contains(e.target)
  ) {
    navLinksEl.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }
});


/* ===================================================
   3. NOTES ACCORDION — expand / collapse
   =================================================== */
const noteToggles = document.querySelectorAll('.note-toggle');

noteToggles.forEach(toggle => {
  toggle.addEventListener('click', () => {
    const isExpanded = toggle.getAttribute('aria-expanded') === 'true';
    const content    = toggle.nextElementSibling;

    // Close all others first
    noteToggles.forEach(other => {
      if (other !== toggle) {
        other.setAttribute('aria-expanded', 'false');
        other.nextElementSibling.classList.remove('open');
      }
    });

    // Toggle current
    toggle.setAttribute('aria-expanded', String(!isExpanded));
    content.classList.toggle('open', !isExpanded);
  });
});


/* ===================================================
   4. FADE-IN OBSERVER — scroll-triggered animations
   =================================================== */
const fadeObserver = new IntersectionObserver(
  entries => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        // Staggered delay for sibling cards
        const siblings = entry.target.parentElement.querySelectorAll('.fade-in');
        let idx = 0;
        siblings.forEach((el, j) => { if (el === entry.target) idx = j; });

        setTimeout(() => {
          entry.target.classList.add('visible');
        }, Math.min(idx * 80, 400)); // cap at 400ms max delay

        fadeObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
);

document.querySelectorAll('.fade-in').forEach(el => fadeObserver.observe(el));


/* ===================================================
   5. MODAL — cheatsheet "View More" detail popup
   =================================================== */
const modalOverlay = document.getElementById('modalOverlay');
const modalTitle   = document.getElementById('modalTitle');
const modalBody    = document.getElementById('modalBody');
const modalClose   = document.getElementById('modalClose');

/**
 * Content map for each cheatsheet modal.
 * Add/edit entries to extend.
 */
const MODAL_CONTENT = {
  'array-methods': {
    title: 'JavaScript Array Methods',
    body: `
      <h4>map() — Transform each element</h4>
      <pre><code>const doubled = [1,2,3].map(n => n * 2);
// → [2, 4, 6]</code></pre>

      <h4>filter() — Keep matching elements</h4>
      <pre><code>const evens = [1,2,3,4].filter(n => n % 2 === 0);
// → [2, 4]</code></pre>

      <h4>reduce() — Accumulate to a single value</h4>
      <pre><code>const sum = [1,2,3].reduce((acc, n) => acc + n, 0);
// → 6</code></pre>

      <h4>find() — First matching element</h4>
      <pre><code>const user = users.find(u => u.id === 5);</code></pre>

      <h4>some() / every()</h4>
      <pre><code>arr.some(n => n > 3);   // true if any match
arr.every(n => n > 0);  // true if all match</code></pre>

      <p>💡 <strong>Tip:</strong> Chain methods: <code>arr.filter(...).map(...)</code> for clean pipelines.</p>
    `
  },

  'flexbox': {
    title: 'CSS Flexbox Complete Guide',
    body: `
      <h4>Container Properties</h4>
      <pre><code>.container {
  display: flex;
  flex-direction: row | column;
  justify-content: flex-start | center | space-between | space-around;
  align-items: stretch | center | flex-start | flex-end;
  flex-wrap: nowrap | wrap;
  gap: 16px;
}</code></pre>

      <h4>Item Properties</h4>
      <pre><code>.item {
  flex: 1;             /* grow + shrink + basis */
  align-self: center;  /* override align-items */
  order: 2;            /* visual reorder */
}</code></pre>

      <h4>Center Anything</h4>
      <pre><code>.parent {
  display: flex;
  justify-content: center;
  align-items: center;
}</code></pre>

      <p>💡 <strong>Tip:</strong> Use <code>gap</code> instead of margin hacks for spacing.</p>
    `
  },

  'git': {
    title: 'Essential Git Commands',
    body: `
      <h4>Setup & Init</h4>
      <pre><code>git init
git clone &lt;url&gt;
git config --global user.name "Name"</code></pre>

      <h4>Daily Workflow</h4>
      <pre><code>git status
git add .
git commit -m "feat: add feature"
git push origin main</code></pre>

      <h4>Branching</h4>
      <pre><code>git branch feature/login
git checkout -b feature/login  # create + switch
git merge feature/login
git branch -d feature/login    # delete after merge</code></pre>

      <h4>Undo & Fix</h4>
      <pre><code>git restore .              # discard unstaged changes
git reset --soft HEAD~1    # undo last commit, keep changes
git stash push -m "wip"    # save for later</code></pre>
    `
  },

  'react-hooks': {
    title: 'React Hooks Quick Reference',
    body: `
      <h4>useState — Local state</h4>
      <pre><code>const [count, setCount] = useState(0);
setCount(prev => prev + 1);</code></pre>

      <h4>useEffect — Side effects</h4>
      <pre><code>useEffect(() => {
  fetchData();
  return () => cleanup(); // optional
}, [dependency]);</code></pre>

      <h4>useRef — DOM / mutable value</h4>
      <pre><code>const inputRef = useRef(null);
inputRef.current.focus();</code></pre>

      <h4>useMemo / useCallback — Performance</h4>
      <pre><code>const result = useMemo(() => expensive(x), [x]);
const fn = useCallback(() => doThing(a), [a]);</code></pre>

      <p>💡 <strong>Rule:</strong> Only call hooks at the top level, never inside loops or conditions.</p>
    `
  },

  'html-semantic': {
    title: 'Semantic HTML Elements',
    body: `
      <h4>Document Structure</h4>
      <pre><code>&lt;header&gt;  — Site/section header
&lt;nav&gt;     — Navigation links
&lt;main&gt;    — Primary content (one per page)
&lt;section&gt; — Thematic grouping with heading
&lt;article&gt; — Self-contained content
&lt;aside&gt;   — Supplementary content
&lt;footer&gt;  — Footer info</code></pre>

      <h4>Text Semantics</h4>
      <pre><code>&lt;strong&gt; — Important text (bold)
&lt;em&gt;     — Emphasis (italic)
&lt;time&gt;   — Dates/times (machine-readable)
&lt;mark&gt;   — Highlighted text
&lt;abbr&gt;   — Abbreviations with title</code></pre>

      <p>💡 Use semantic HTML for better SEO and screen reader support.</p>
    `
  },

  'python-lists': {
    title: 'Python List Comprehensions',
    body: `
      <h4>Basic Syntax</h4>
      <pre><code>[expression for item in iterable]

squares = [x**2 for x in range(10)]</code></pre>

      <h4>With Condition</h4>
      <pre><code>evens = [x for x in range(20) if x % 2 == 0]</code></pre>

      <h4>Nested</h4>
      <pre><code>matrix = [[j for j in range(3)] for i in range(3)]</code></pre>

      <h4>Dict Comprehension</h4>
      <pre><code>squares = {x: x**2 for x in range(5)}
# → {0:0, 1:1, 2:4, 3:9, 4:16}</code></pre>

      <h4>Set Comprehension</h4>
      <pre><code>unique = {x % 3 for x in range(10)}</code></pre>

      <p>💡 Prefer comprehensions over <code>map/filter</code> for Pythonic code.</p>
    `
  }
};

/**
 * Open a modal by key
 * @param {string} key — matches a key in MODAL_CONTENT
 */
function openModal(key) {
  const data = MODAL_CONTENT[key];
  if (!data) return;

  modalTitle.textContent = data.title;
  modalBody.innerHTML    = data.body;
  modalOverlay.classList.add('open');
  document.body.style.overflow = 'hidden';

  // Focus trap — focus close button
  modalClose.focus();
}

function closeModal() {
  modalOverlay.classList.remove('open');
  document.body.style.overflow = '';
}

// Close triggers
modalClose.addEventListener('click', closeModal);
modalOverlay.addEventListener('click', e => {
  if (e.target === modalOverlay) closeModal();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && modalOverlay.classList.contains('open')) closeModal();
});

// Expose to inline onclick handlers
window.openModal = openModal;


/* ===================================================
   6. CONTACT FORM — client-side validation
      (actual submit goes to FormSubmit.co via action attr)
   =================================================== */
const contactForm  = document.getElementById('contactForm');
const nameInput    = document.getElementById('name');
const emailInput   = document.getElementById('email');
const messageInput = document.getElementById('message');
const submitBtn    = document.getElementById('submitBtn');

/**
 * Validate a single field
 * @returns {boolean} true if valid
 */
function validateField(input, errorId, validatorFn) {
  const errorEl = document.getElementById(errorId);
  const valid   = validatorFn(input.value.trim());

  if (!valid) {
    input.classList.add('error');
    errorEl.classList.add('visible');
  } else {
    input.classList.remove('error');
    errorEl.classList.remove('visible');
  }
  return valid;
}

// Real-time validation on blur
nameInput.addEventListener('blur', () =>
  validateField(nameInput, 'nameError', v => v.length >= 2)
);
emailInput.addEventListener('blur', () =>
  validateField(emailInput, 'emailError', v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))
);
messageInput.addEventListener('blur', () =>
  validateField(messageInput, 'messageError', v => v.length >= 10)
);

// Clear error on input
[nameInput, emailInput, messageInput].forEach(input => {
  input.addEventListener('input', () => {
    input.classList.remove('error');
    const errorEl = input.parentElement.querySelector('.form-error');
    if (errorEl) errorEl.classList.remove('visible');
  });
});

// On submit — validate all then let FormSubmit handle the POST
contactForm.addEventListener('submit', function (e) {
  const nameOk    = validateField(nameInput, 'nameError', v => v.length >= 2);
  const emailOk   = validateField(emailInput, 'emailError', v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v));
  const messageOk = validateField(messageInput, 'messageError', v => v.length >= 10);

  if (!nameOk || !emailOk || !messageOk) {
    e.preventDefault(); // Block submission if invalid
    // Scroll to first error
    const firstError = contactForm.querySelector('.error');
    if (firstError) firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }

  // Show loading state (form will submit natively to FormSubmit.co)
  const btnText   = submitBtn.querySelector('.btn-text');
  const btnLoader = submitBtn.querySelector('.btn-loader');
  btnText.style.display   = 'none';
  btnLoader.style.display = 'inline';
  submitBtn.disabled = true;
  // The form submits normally after this point
});


/* ===================================================
   7. BACK TO TOP BUTTON
   =================================================== */
const backToTopBtn = document.getElementById('backToTop');

window.addEventListener('scroll', () => {
  if (window.scrollY > 400) {
    backToTopBtn.classList.add('visible');
  } else {
    backToTopBtn.classList.remove('visible');
  }
}, { passive: true });

backToTopBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});


/* ===================================================
   8. SMOOTH SCROLL for internal anchor links
      (CSS scroll-behavior handles most cases,
       this adds offset for fixed navbar)
   =================================================== */
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', function (e) {
    const targetId = this.getAttribute('href').slice(1);
    const target   = document.getElementById(targetId);
    if (!target) return;

    e.preventDefault();
    const navHeight = navbar.offsetHeight + 16;
    const top       = target.getBoundingClientRect().top + window.scrollY - navHeight;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});
