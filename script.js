/* ============================================================
   JAMES VINCENT CALUNSAG — PORTFOLIO SCRIPTS
   Three.js 3D · Scroll Animations · Interactions
   ============================================================ */

// ==================== LOADER ====================
window.addEventListener('load', () => {
  setTimeout(() => {
    document.getElementById('loader').classList.add('hidden');
  }, 1800);
});

// ==================== ANTIGRAVITY — PARTICLE HOVER ====================
// Inspired by the Framer "Antigravity" component
// Dense grid of particles revealed on hover, repelled from cursor
(function initAntigravity() {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  // ---- CONFIGURATION (tweak these!) ----
  const GRID_GAP       = 38;        // spacing between particles (px) - increased for fewer particles
  const PARTICLE_SIZE  = 1.8;       // base dot radius
  const REVEAL_RADIUS  = 440;       // radius of circular reveal around cursor
  const REPULSE_RADIUS = 400;       // inner radius where repulsion kicks in
  const REPULSE_FORCE  = 200;       // max push distance (px)
  const EASE_POSITION  = 0.1;       // lerp speed for position (0-1)
  const EASE_RETURN    = 0.06;      // lerp speed for returning to origin
  const EASE_OPACITY   = 0.12;      // lerp speed for fade in/out

  // Particle colors (portfolio palette on dark bg)
  const PARTICLE_COLORS = [
    { r: 108, g: 92,  b: 231 },   // #6c5ce7 purple
    { r: 0,   g: 206, b: 201 },   // #00cec9 teal
    { r: 162, g: 155, b: 254 },   // #a29bfe lavender
    { r: 253, g: 121, b: 168 },   // #fd79a8 pink
    { r: 9,   g: 132, b: 227 },   // #0984e3 blue
    { r: 85,  g: 239, b: 196 },   // #55efc4 mint
  ];

  let particles = [];
  // Actual mouse position
  let mouse = { x: -9999, y: -9999, active: false };
  // Delayed mouse position (for the repulsion center)
  let delayedMouse = { x: -9999, y: -9999 };
  let time = 0;

  // ---- Build the grid ----
  function buildGrid() {
    particles = [];
    const cols = Math.ceil(innerWidth / GRID_GAP) + 1;
    const rows = Math.ceil(innerHeight / GRID_GAP) + 1;
    // Center the grid
    const startX = (innerWidth  - (cols - 1) * GRID_GAP) / 2;
    const startY = (innerHeight - (rows - 1) * GRID_GAP) / 2;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const color = PARTICLE_COLORS[Math.floor(Math.random() * PARTICLE_COLORS.length)];
        particles.push({
          // Grid origin
          ox: startX + c * GRID_GAP,
          oy: startY + r * GRID_GAP,
          // Current rendered position
          x: startX + c * GRID_GAP,
          y: startY + r * GRID_GAP,
          // Push offset (from repulsion)
          px: 0,
          py: 0,
          // Visibility
          opacity: 0,
          // Color
          r: color.r,
          g: color.g,
          b: color.b,
          // Idle drift (unique per particle for organic motion)
          driftSeedX: Math.random() * 1000,
          driftSeedY: Math.random() * 1000,
          driftSpeed: 0.15 + Math.random() * 0.35,
          driftAmp: 12 + Math.random() * 25,
        });
      }
    }
  }

  // ---- Resize ----
  function resize() {
    canvas.width  = innerWidth  * dpr;
    canvas.height = innerHeight * dpr;
    canvas.style.width  = innerWidth  + 'px';
    canvas.style.height = innerHeight + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildGrid();
  }

  // ---- Mouse ----
  document.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    if (!mouse.active) {
      // Snap delayed mouse to actual on first entry
      delayedMouse.x = mouse.x;
      delayedMouse.y = mouse.y;
    }
    mouse.active = true;
  });
  document.addEventListener('mouseleave', () => {
    mouse.active = false;
  });

  // ---- Helpers ----
  function lerp(a, b, t) { return a + (b - a) * t; }

  // ---- Render loop ----
  function animate() {
    requestAnimationFrame(animate);
    time += 0.016;
    ctx.clearRect(0, 0, innerWidth, innerHeight);

    // Ease delayed mouse towards actual mouse for that smooth trailing effect
    if (mouse.active) {
      delayedMouse.x = lerp(delayedMouse.x, mouse.x, 0.08); // Adjust 0.08 for more/less delay
      delayedMouse.y = lerp(delayedMouse.y, mouse.y, 0.08);
    }

    // Global breathing for jellyfish-like outward/inward pulsing
    // Math.pow with sine gives a sharp "thrust" and slow "glide"
    const globalBreath = Math.pow(Math.sin(time * 1.5), 3) * 14;

    for (let i = 0, len = particles.length; i < len; i++) {
      const p = particles[i];

      // Distance from delayed mouse to this particle's grid origin
      // We need just the raw dx/dy from the center to know which way to "breathe"
      let rawDx = p.ox - delayedMouse.x;
      let rawDy = p.oy - delayedMouse.y;
      let rawDist = Math.sqrt(rawDx * rawDx + rawDy * rawDy) || 1; // prevent divide by zero

      // Idle drift — subtle sway
      let idleDx = Math.sin(time * p.driftSpeed + p.driftSeedX) * p.driftAmp;
      let idleDy = Math.cos(time * p.driftSpeed + p.driftSeedY) * p.driftAmp;

      // Add the global jellyfish breathing (pushes outwards/inwards from the mouse center)
      if (mouse.active && rawDist < REVEAL_RADIUS) {
        // Only breathe particles that are currently near the cursor
        const breathFactor = 1 - (rawDist / REVEAL_RADIUS);
        idleDx += (rawDx / rawDist) * globalBreath * breathFactor;
        idleDy += (rawDy / rawDist) * globalBreath * breathFactor;
      }

      // Final distance with all idle/breathing offsets applied
      const dx = (p.ox + idleDx) - delayedMouse.x;
      const dy = (p.oy + idleDy) - delayedMouse.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      // --- Visibility: reveal within circle ---
      let targetOpacity = 0;
      if (mouse.active && rawDist < REVEAL_RADIUS) {
        // Fade in sharply: fully visible at edge of repulse, fully hidden before reveal edge
        // Make the outer particles drop off faster
        const revealFactor = 1 - (rawDist / REVEAL_RADIUS);
        targetOpacity = Math.pow(revealFactor, 2) * 1.5; // Quick fade out for outer particles
      }
      p.opacity = lerp(p.opacity, targetOpacity, EASE_OPACITY);

      // --- Organic Repulsion (Bokeh Shape) ---
      let targetPx = 0;
      let targetPy = 0;
      
      // Calculate a shifting, organic radius for this specific particle
      // by combining sine waves based on its angle around the cursor and time.
      // This breaks the perfect circle into a fluid, wobbling blob shape.
      const angleFromMouse = Math.atan2(rawDy, rawDx);
      const shapeWobble = Math.sin(angleFromMouse * 3 + time * 2) * 50 + 
                          Math.sin(angleFromMouse * 5 - time * 1.5) * 35;
      
      const dynamicRepulseRadius = REPULSE_RADIUS + shapeWobble;

      if (mouse.active && rawDist < dynamicRepulseRadius && rawDist > 0.1) {
        const repulseFactor = 1 - (rawDist / dynamicRepulseRadius);
        // Cubic ease for stronger push near cursor, gentle at edge
        const strength = repulseFactor * repulseFactor * repulseFactor * REPULSE_FORCE;
        // Normalized direction away from mouse
        const invDist = 1 / rawDist;
        targetPx = rawDx * invDist * strength;
        targetPy = rawDy * invDist * strength;
      }

      // Smooth the push
      p.px = lerp(p.px, targetPx, EASE_POSITION);
      p.py = lerp(p.py, targetPy, EASE_POSITION);

      // If not near mouse, ease push back to zero
      if (!mouse.active || rawDist >= dynamicRepulseRadius) {
        p.px = lerp(p.px, 0, EASE_RETURN);
        p.py = lerp(p.py, 0, EASE_RETURN);
      }

      // Final position = grid origin + idle drift + repulsion push
      p.x = p.ox + idleDx + p.px;
      p.y = p.oy + idleDy + p.py;

      // Skip if invisible
      if (p.opacity < 0.005) continue;

      // --- Draw ---
      ctx.beginPath();
      ctx.arc(p.x, p.y, PARTICLE_SIZE, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.r},${p.g},${p.b},${p.opacity})`;
      ctx.fill();
    }
  }

  resize();
  animate();
  window.addEventListener('resize', resize);
})();

// ==================== CUSTOM CURSOR ====================
(function initCursor() {
  const dot  = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');
  if (!dot || !ring) return;

  let mx = 0, my = 0, rx = 0, ry = 0;

  document.addEventListener('mousemove', (e) => {
    mx = e.clientX;
    my = e.clientY;
    dot.style.left = mx + 'px';
    dot.style.top  = my + 'px';
  });

  function animateRing() {
    rx += (mx - rx) * 0.12;
    ry += (my - ry) * 0.12;
    ring.style.left = rx + 'px';
    ring.style.top  = ry + 'px';
    requestAnimationFrame(animateRing);
  }
  animateRing();

  // Hover effect
  const hovers = document.querySelectorAll('a, button, .project-card, .skill-card, .cert-card');
  hovers.forEach(el => {
    el.addEventListener('mouseenter', () => ring.classList.add('hover'));
    el.addEventListener('mouseleave', () => ring.classList.remove('hover'));
  });
})();

// ==================== NAV SCROLL BEHAVIOR ====================
(function initNav() {
  const nav = document.getElementById('nav');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);
  });

  // Burger
  const burger = document.getElementById('burger');
  const mobileMenu = document.getElementById('mobileMenu');
  const mobileLinks = document.querySelectorAll('.mobile-menu__link');

  burger.addEventListener('click', () => {
    burger.classList.toggle('active');
    mobileMenu.classList.toggle('open');
    document.body.style.overflow = mobileMenu.classList.contains('open') ? 'hidden' : '';
  });

  mobileLinks.forEach(link => {
    link.addEventListener('click', () => {
      burger.classList.remove('active');
      mobileMenu.classList.remove('open');
      document.body.style.overflow = '';
    });
  });
})();

// ==================== HERO TITLE ROTATION ====================
(function initTitleRotation() {
  const items = document.querySelectorAll('.hero__title-item');
  if (!items.length) return;
  let current = 0;

  setInterval(() => {
    items[current].classList.remove('active');
    current = (current + 1) % items.length;
    items[current].classList.add('active');
  }, 2800);
})();

// ==================== SCROLL REVEAL ====================
(function initReveal() {
  const reveals = document.querySelectorAll('.reveal');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px',
  });

  reveals.forEach(el => observer.observe(el));
})();

// ==================== STAT COUNTER ANIMATION ====================
(function initCounters() {
  const counters = document.querySelectorAll('.stat__number');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.getAttribute('data-count'));
        let current = 0;
        const duration = 1500;
        const step = target / (duration / 16);

        function count() {
          current += step;
          if (current >= target) {
            el.textContent = target;
          } else {
            el.textContent = Math.floor(current);
            requestAnimationFrame(count);
          }
        }
        count();
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(el => observer.observe(el));
})();

// ==================== TILT EFFECT (cards) ====================
(function initTilt() {
  if (window.matchMedia('(pointer: coarse)').matches) return;

  const cards = document.querySelectorAll('[data-tilt]');

  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = ((y - centerY) / centerY) * -4;
      const rotateY = ((x - centerX) / centerX) * 4;

      card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
})();

// ==================== SMOOTH SCROLL (fallback for Safari) ====================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});

// ==================== CONTACT FORM (placeholder handler) ====================
(function initForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    // Replace with your backend / email service (e.g., Formspree, EmailJS)
    const btn = form.querySelector('button[type="submit"]');
    const originalText = btn.innerHTML;
    btn.innerHTML = 'Message Sent! ✓';
    btn.style.background = 'linear-gradient(135deg, #00cec9, #55efc4)';
    btn.disabled = true;

    setTimeout(() => {
      btn.innerHTML = originalText;
      btn.style.background = '';
      btn.disabled = false;
      form.reset();
    }, 3000);
  });
})();

// ==================== ACTIVE NAV LINK HIGHLIGHT ====================
(function initActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav__link');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
        });
      }
    });
  }, { threshold: 0.3, rootMargin: '-80px 0px -50% 0px' });

  sections.forEach(section => observer.observe(section));
})();
