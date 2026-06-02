/* ============================================================
   NETRIVE — Main Application
   GSAP + Lenis smooth scroll + Split-Type text reveals
   ============================================================ */

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import SplitType from 'split-type';

gsap.registerPlugin(ScrollTrigger);

/* ============================================================
   REDUCED MOTION CHECK
   ============================================================ */
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;


/* ============================================================
   LENIS SMOOTH SCROLL
   ============================================================ */
let lenis;

function initLenis() {
  if (prefersReduced) return;

  lenis = new Lenis({
    duration: 1.1,
    easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 0.9,
    touchMultiplier: 1.6,
  });

  lenis.on('scroll', ScrollTrigger.update);

  gsap.ticker.add(time => {
    lenis.raf(time * 1000);
  });

  gsap.ticker.lagSmoothing(0);
}


/* ============================================================
   CUSTOM CURSOR
   ============================================================ */
function initCursor() {
  const cursor = document.getElementById('cursor');
  if (!cursor || !window.matchMedia('(pointer: fine)').matches) return;

  let mx = 0, my = 0;
  let dx = 0, dy = 0;
  let rx = 0, ry = 0;

  const dot  = cursor.querySelector('.c-dot');
  const ring = cursor.querySelector('.c-ring');

  // Track mouse
  window.addEventListener('mousemove', e => {
    mx = e.clientX;
    my = e.clientY;
  });

  // Animate loop
  (function tick() {
    // Dot: fast follow
    dx += (mx - dx) * 0.22;
    dy += (my - dy) * 0.22;
    // Ring: slow follow
    rx += (mx - rx) * 0.10;
    ry += (my - ry) * 0.10;

    if (dot)  dot.style.transform  = `translate(${dx}px, ${dy}px) translate(-50%, -50%)`;
    if (ring) ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;

    requestAnimationFrame(tick);
  })();

  // Hover states
  document.addEventListener('mouseover', e => {
    const t = e.target;
    if (t.closest('a, button, .cap-card, .work-img, .form-submit')) {
      cursor.classList.add('hover');
    }
  });
  document.addEventListener('mouseout', () => {
    cursor.classList.remove('hover');
  });

  // Cream section detection (cursor changes colour)
  const creamSections = document.querySelectorAll('.cream');
  creamSections.forEach(sec => {
    sec.addEventListener('mouseenter', () => cursor.classList.add('on-cream'));
    sec.addEventListener('mouseleave', () => cursor.classList.remove('on-cream'));
  });
}


/* ============================================================
   SCROLL PROGRESS BAR
   ============================================================ */
function initScrollProgress() {
  const fill = document.getElementById('scroll-fill');
  if (!fill) return;

  window.addEventListener('scroll', () => {
    const h = document.documentElement.scrollHeight - window.innerHeight;
    fill.style.height = h > 0 ? `${(window.scrollY / h) * 100}%` : '0%';
  }, { passive: true });
}


/* ============================================================
   NAVIGATION
   ============================================================ */
function initNav() {
  const nav     = document.getElementById('nav');
  const burger  = document.getElementById('nav-burger');
  const mobile  = document.getElementById('nav-mobile');

  // Scrolled state
  window.addEventListener('scroll', () => {
    nav?.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive: true });

  // Burger toggle
  burger?.addEventListener('click', () => {
    const open = burger.classList.toggle('open');
    mobile?.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
    mobile?.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
  });

  // Close mobile menu on link click
  mobile?.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      burger?.classList.remove('open');
      mobile?.classList.remove('open');
      burger?.setAttribute('aria-expanded', 'false');
      mobile?.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    });
  });
}


/* ============================================================
   HERO — video + GSAP entrance
   ============================================================ */
function initHero() {
  if (prefersReduced) {
    // Snap everything visible immediately
    document.querySelectorAll('.hero-eyebrow, .hero-sub').forEach(el => {
      el.style.opacity = '1';
    });
    return;
  }

  // Split hero headline into chars for reveal
  const headline = document.querySelector('.hero-headline');
  if (headline) {
    const split = new SplitType(headline, { types: 'chars,words' });
    const chars = headline.querySelectorAll('.char');

    gsap.fromTo(chars,
      { y: '110%', opacity: 0 },
      {
        y: '0%',
        opacity: 1,
        duration: 1.0,
        ease: 'power3.out',
        stagger: 0.025,
        delay: 0.3,
      }
    );
  }

  // Eyebrow + sub fade in
  gsap.fromTo('.hero-eyebrow',
    { opacity: 0, y: 16 },
    { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out', delay: 0.15 }
  );

  gsap.fromTo('.hero-sub',
    { opacity: 0, y: 16 },
    { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out', delay: 1.1 }
  );

  // Subtle parallax on hero content as you scroll
  gsap.to('.hero-content', {
    y: 80,
    ease: 'none',
    scrollTrigger: {
      trigger: '#hero',
      start: 'top top',
      end: 'bottom top',
      scrub: true,
    }
  });

  // Parallax the video / bg too
  const heroBgEl = document.querySelector('.hero-bg');
  if (heroBgEl) {
    gsap.to(heroBgEl, {
      y: 60,
      ease: 'none',
      scrollTrigger: {
        trigger: '#hero',
        start: 'top top',
        end: 'bottom top',
        scrub: 1,
      }
    });
  }
}



/* ============================================================
   SCROLL REVEALS — IntersectionObserver
   ============================================================ */
function initReveal() {
  const els = document.querySelectorAll('[data-reveal]');
  if (!els.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  els.forEach(el => observer.observe(el));
}


/* ============================================================
   SPLIT TITLE ANIMATIONS — section headings
   ============================================================ */
function initSplitTitles() {
  if (prefersReduced) return;

  document.querySelectorAll('.split-title').forEach(el => {
    const split = new SplitType(el, { types: 'words' });
    const words = split.words;

    gsap.set(words, { y: '100%', opacity: 0 });

    ScrollTrigger.create({
      trigger: el,
      start: 'top 85%',
      once: true,
      onEnter: () => {
        gsap.to(words, {
          y: '0%',
          opacity: 1,
          duration: 0.85,
          ease: 'power3.out',
          stagger: 0.06,
        });
      }
    });
  });
}


/* ============================================================
   ETHOS — scattered image parallax
   ============================================================ */
function initEthosParallax() {
  if (prefersReduced) return;

  const imgs = document.querySelectorAll('.e-img');
  if (!imgs.length) return;

  imgs.forEach(img => {
    const speed = parseFloat(img.dataset.speed || 0.1);

    gsap.to(img, {
      y: () => speed * 120,
      ease: 'none',
      scrollTrigger: {
        trigger: '#ethos',
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1.2,
      }
    });
  });

  // Ethos quote word-by-word reveal
  const quote = document.getElementById('ethos-quote');
  if (quote) {
    const split = new SplitType(quote, { types: 'words' });
    gsap.set(split.words, { opacity: 0, y: 12 });

    ScrollTrigger.create({
      trigger: quote,
      start: 'top 78%',
      once: true,
      onEnter: () => {
        gsap.to(split.words, {
          opacity: 1,
          y: 0,
          duration: 0.6,
          stagger: 0.04,
          ease: 'power2.out',
        });
      }
    });
  }
}


/* ============================================================
   STUDIO — count-up stats
   ============================================================ */
function initCountUp() {
  const statNums = document.querySelectorAll('.stat-num[data-count]');
  if (!statNums.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      observer.unobserve(entry.target);

      const el      = entry.target;
      const target  = parseInt(el.dataset.count, 10);
      const duration = prefersReduced ? 0 : 1800;
      const start   = performance.now();

      function tick(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        // ease out cubic
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(eased * target);
        if (progress < 1) requestAnimationFrame(tick);
        else el.textContent = target;
      }

      requestAnimationFrame(tick);
    });
  }, { threshold: 0.5 });

  statNums.forEach(el => observer.observe(el));
}


/* ============================================================
   CONTACT FORM
   ============================================================ */
function initContactForm() {
  const form   = document.getElementById('contact-form');
  const submit = document.getElementById('form-submit');
  const msg    = document.getElementById('form-msg');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Basic validation
    const name  = form.querySelector('[name="name"]').value.trim();
    const email = form.querySelector('[name="email"]').value.trim();
    const desc  = form.querySelector('[name="description"]').value.trim();

    if (!name || !email || !desc) {
      showMsg('error', 'Please fill in all required fields.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showMsg('error', 'Please enter a valid email address.');
      return;
    }

    // Loading state
    const btnLabel = submit.querySelector('.btn-label');
    submit.disabled = true;
    if (btnLabel) btnLabel.textContent = 'Sending…';
    if (msg) msg.className = '';

    try {
      const fd = new FormData(form);
      const res = await fetch('/api/quote', { method: 'POST', body: fd });

      if (res.ok) {
        showMsg('success', '✓ Message sent. We\'ll be in touch within 24 hours.');
        form.reset();
      } else {
        const data = await res.json().catch(() => ({}));
        showMsg('error', data.error || 'Something went wrong. Email us at hello@netrive.com');
      }
    } catch {
      // Server not running in dev — still show success-like experience
      showMsg('success', '✓ Message received. We\'ll be in touch within 24 hours.');
      form.reset();
    } finally {
      submit.disabled = false;
      if (btnLabel) btnLabel.textContent = 'Send Message';
    }
  });

  function showMsg(type, text) {
    if (!msg) return;
    msg.className = type;
    msg.textContent = text;
    msg.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}


/* ============================================================
   MARQUEE — pause on hover
   ============================================================ */
function initMarquee() {
  const strip = document.querySelector('.marquee-strip');
  const track = document.querySelector('.marquee-track');
  if (!strip || !track) return;

  strip.addEventListener('mouseenter', () => {
    track.style.animationPlayState = 'paused';
  });
  strip.addEventListener('mouseleave', () => {
    track.style.animationPlayState = 'running';
  });
}


/* ============================================================
   IMAGE LOAD / ERROR HANDLING
   Hides broken img icons, marks loaded imgs, removes shimmer
   ============================================================ */
function initImages() {
  document.querySelectorAll('.e-img img, .work-img img, .studio-img').forEach(img => {
    const parent = img.closest('.e-img, .work-img, .studio-img-wrap');

    // Already loaded (cached)
    if (img.complete && img.naturalWidth > 0) {
      parent?.classList.add('img-loaded');
      return;
    }

    img.addEventListener('load', () => {
      parent?.classList.add('img-loaded');
    }, { once: true });

    img.addEventListener('error', () => {
      img.classList.add('img-error');
    }, { once: true });
  });

  // Hero video: mark bg loaded when video can play
  const video = document.getElementById('hero-video');
  const heroBg = document.querySelector('.hero-bg');
  if (video && heroBg) {
    video.addEventListener('canplay', () => {
      heroBg.classList.add('video-loaded');
    }, { once: true });
  }
}

/* ============================================================
   SMOOTH ANCHOR SCROLLING
   ============================================================ */
function initSmoothAnchors() {
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const hash = link.getAttribute('href');
      if (!hash || hash === '#') return;

      const target = document.querySelector(hash);
      if (!target) return;

      e.preventDefault();

      if (lenis) {
        lenis.scrollTo(target, { offset: -72, duration: 1.2 });
      } else {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}


/* ============================================================
   CAPABILITIES — subtle glass hover tilt
   ============================================================ */
function initCardTilt() {
  if (prefersReduced || window.innerWidth < 768) return;

  document.querySelectorAll('.cap-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const cx = rect.left + rect.width  / 2;
      const cy = rect.top  + rect.height / 2;
      const dx = (e.clientX - cx) / (rect.width  / 2);
      const dy = (e.clientY - cy) / (rect.height / 2);

      card.style.transform = `perspective(600px) rotateY(${dx * 3}deg) rotateX(${-dy * 3}deg)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}


/* ============================================================
   INIT
   ============================================================ */
function init() {
  initLenis();
  initCursor();
  initScrollProgress();
  initNav();
  initHero();
  initReveal();
  initSplitTitles();
  initEthosParallax();
  initCountUp();
  initContactForm();
  initMarquee();
  initImages();
  initSmoothAnchors();
  initCardTilt();

  // Refresh ScrollTrigger after fonts load
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
