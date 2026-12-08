/* =========================================
   ADVENTURE HEALTH — ANIMATIONS
   GSAP + ScrollTrigger + Lenis v1.0
   ========================================= */

gsap.registerPlugin(ScrollTrigger);

/* ---- LENIS SMOOTH SCROLL ---- */
// This single change makes the entire site feel more expensive
let lenis;
function initSmoothScroll() {
  lenis = new Lenis({
    duration: 1.15,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    direction: 'vertical',
    gestureDirection: 'vertical',
    smooth: true,
    mouseMultiplier: 1,
    smoothTouch: false,
    touchMultiplier: 2,
  });

  // Link GSAP ticker to Lenis RAF loop
  gsap.ticker.add((time) => { lenis.raf(time * 1000); });
  gsap.ticker.lagSmoothing(0);
}

// Call immediately (before DOMContentLoaded for scroll feel from the start)
initSmoothScroll();

/* ---- NAVBAR SCROLL MORPH ---- */
function initNavbar() {
  const navbar = document.querySelector('.navbar');
  if (!navbar) return;

  const onScroll = () => {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run on load in case page is already scrolled
}

/* ---- MOBILE MENU ---- */
function initMobileMenu() {
  const btn = document.querySelector('.navbar-menu-btn');
  const menu = document.querySelector('.mobile-menu');
  if (!btn || !menu) return;

  btn.addEventListener('click', () => {
    const isOpen = menu.classList.toggle('open');
    document.body.style.overflow = isOpen ? 'hidden' : '';
    // Animate hamburger to X
    const spans = btn.querySelectorAll('span');
    if (isOpen) {
      gsap.to(spans[0], { rotation: 45, y: 6.5, duration: 0.3 });
      gsap.to(spans[1], { opacity: 0, duration: 0.2 });
      gsap.to(spans[2], { rotation: -45, y: -6.5, duration: 0.3 });
    } else {
      gsap.to(spans[0], { rotation: 0, y: 0, duration: 0.3 });
      gsap.to(spans[1], { opacity: 1, duration: 0.2 });
      gsap.to(spans[2], { rotation: 0, y: 0, duration: 0.3 });
    }
  });

  // Close on link click
  menu.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      menu.classList.remove('open');
      document.body.style.overflow = '';
    });
  });
}

/* ---- HERO ENTRANCE ---- */
function initHeroAnimations() {
  const tl = gsap.timeline({ delay: 0.15 });

  const label = document.querySelector('.hero-label');
  const headline = document.querySelector('.hero-headline');
  const sub = document.querySelector('.hero-sub');
  const actions = document.querySelector('.hero-actions');
  const scroll = document.querySelector('.hero-scroll');

  if (label) tl.fromTo(label, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out' }, 0);
  if (headline) tl.fromTo(headline, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'power3.out' }, 0.15);
  if (sub) tl.fromTo(sub, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out' }, 0.4);
  if (actions) tl.fromTo(actions, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out' }, 0.6);
  if (scroll) tl.fromTo(scroll, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: 'power2.out' }, 1.2);
}

/* ---- SCROLL REVEAL (IntersectionObserver + GSAP) ---- */
function initScrollReveal() {
  // All reveal-up elements
  const revealGroups = [
    { selector: '.reveal-up', y: 40, stagger: 0 },
    { selector: '.reveal-fade', y: 0, stagger: 0 },
    { selector: '.reveal-left', x: -30, stagger: 0 },
    { selector: '.reveal-right', x: 30, stagger: 0 },
  ];

  revealGroups.forEach(({ selector, y = 0, x = 0, stagger }) => {
    const els = document.querySelectorAll(selector);
    if (!els.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          gsap.to(entry.target, {
            y: 0, x: 0, opacity: 1,
            duration: 0.85,
            ease: 'power3.out',
          });
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    els.forEach(el => observer.observe(el));
  });
}

/* ---- STAGGER GROUPS ---- */
function initStaggerGroups() {
  // Offer cards
  const offerCards = document.querySelectorAll('.offer-card');
  if (offerCards.length) {
    offerCards.forEach(card => {
      card.style.opacity = '0';
      card.style.transform = 'translateY(40px)';
    });

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const cards = entry.target.querySelectorAll('.offer-card');
          cards.forEach((card, i) => {
            setTimeout(() => {
              gsap.to(card, { y: 0, opacity: 1, duration: 0.75, ease: 'power3.out' });
            }, i * 120);
          });
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    const grid = document.querySelector('.offers-grid');
    if (grid) observer.observe(grid);
  }

  // Testimonial cards
  const testimonialCards = document.querySelectorAll('.testimonial-card');
  if (testimonialCards.length) {
    testimonialCards.forEach(card => {
      card.style.opacity = '0';
      card.style.transform = 'translateY(30px)';
    });

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const cards = entry.target.querySelectorAll('.testimonial-card');
          cards.forEach((card, i) => {
            setTimeout(() => {
              gsap.to(card, { y: 0, opacity: 1, duration: 0.75, ease: 'power3.out' });
            }, i * 150);
          });
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    const grid = document.querySelector('.testimonials-grid');
    if (grid) observer.observe(grid);
  }

  // Stats
  const statItems = document.querySelectorAll('.stat-item');
  if (statItems.length) {
    statItems.forEach(item => {
      item.style.opacity = '0';
      item.style.transform = 'translateY(20px)';
    });

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const items = entry.target.querySelectorAll('.stat-item');
          items.forEach((item, i) => {
            setTimeout(() => {
              gsap.to(item, { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out' });
            }, i * 100);
          });
          // Trigger number count-up
          initCounters();
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });

    const grid = document.querySelector('.stats-grid');
    if (grid) observer.observe(grid);
  }
}

/* ---- COUNTER ANIMATION ---- */
function initCounters() {
  const counters = document.querySelectorAll('[data-count]');
  counters.forEach(counter => {
    const target = parseInt(counter.getAttribute('data-count'), 10);
    const suffix = counter.getAttribute('data-suffix') || '';
    const prefix = counter.getAttribute('data-prefix') || '';
    const duration = 1.5;

    gsap.fromTo(
      { value: 0 },
      { value: target },
      {
        duration,
        ease: 'power2.out',
        onUpdate: function () {
          const current = Math.round(this.targets()[0].value);
          counter.textContent = prefix + current + suffix;
        }
      }
    );
  });
}

/* ---- PARALLAX (subtle hero bg) ---- */
function initParallax() {
  const heroBg = document.querySelector('.hero-bg');
  if (!heroBg) return;

  gsap.to(heroBg, {
    yPercent: 15,
    ease: 'none',
    scrollTrigger: {
      trigger: '.hero',
      start: 'top top',
      end: 'bottom top',
      scrub: true,
    }
  });
}

/* ---- PHILOSOPHY SECTION TEXT ---- */
function initPhilosophySection() {
  const statement = document.querySelector('.philosophy-statement');
  if (!statement) return;

  statement.style.opacity = '0';
  statement.style.transform = 'translateY(30px)';

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        gsap.to(statement, { y: 0, opacity: 1, duration: 1, ease: 'power3.out' });

        // Stagger philosophy cols
        const cols = document.querySelectorAll('.philosophy-col');
        cols.forEach((col, i) => {
          col.style.opacity = '0';
          col.style.transform = 'translateY(24px)';
          setTimeout(() => {
            gsap.to(col, { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out' });
          }, 300 + i * 150);
        });

        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  observer.observe(statement);
}

/* ---- ABOUT SECTION ---- */
function initAboutSection() {
  const aboutImg = document.querySelector('.about-image');
  const aboutContent = document.querySelector('.about-content');

  if (aboutImg) {
    aboutImg.style.opacity = '0';
    aboutImg.style.transform = 'translateX(-30px)';
  }
  if (aboutContent) {
    aboutContent.style.opacity = '0';
    aboutContent.style.transform = 'translateX(30px)';
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        if (aboutImg) gsap.to(aboutImg, { x: 0, opacity: 1, duration: 1, ease: 'power3.out' });
        if (aboutContent) gsap.to(aboutContent, { x: 0, opacity: 1, duration: 1, ease: 'power3.out', delay: 0.15 });
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  const aboutGrid = document.querySelector('.about-grid');
  if (aboutGrid) observer.observe(aboutGrid);
}

/* ---- SMOOTH ANCHOR SCROLL ---- */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (href === '#') return;
      e.preventDefault();
      const target = document.querySelector(href);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

/* ---- APPLY SECTION ---- */
function initApplySection() {
  const headline = document.querySelector('.apply-headline');
  const sub = document.querySelector('.apply-sub');
  const btn = document.querySelector('.apply-section .btn');

  [headline, sub, btn].forEach(el => {
    if (el) {
      el.style.opacity = '0';
      el.style.transform = 'translateY(24px)';
    }
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        if (headline) gsap.to(headline, { y: 0, opacity: 1, duration: 0.9, ease: 'power3.out' });
        if (sub) gsap.to(sub, { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', delay: 0.2 });
        if (btn) gsap.to(btn, { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out', delay: 0.4 });
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });

  const section = document.querySelector('.apply-section');
  if (section) observer.observe(section);
}

/* ---- INIT ALL ---- */
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initMobileMenu();
  initHeroAnimations();
  initScrollReveal();
  initStaggerGroups();
  initParallax();
  initPhilosophySection();
  initAboutSection();
  initSmoothScroll();
  initApplySection();

  // Refresh ScrollTrigger after everything loads
  window.addEventListener('load', () => {
    ScrollTrigger.refresh();
  });
});
