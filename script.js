/**
 * Suhana Sheikh - Portfolio Interactivity System
 * Core Features:
 * - Theme management (Dark/Light)
 * - Custom Cursor with physics and hover effects
 * - Neural Network background canvas simulation
 * - Dynamic scroll reveal with Intersection Observer
 * - Counter animation for numbers in the dashboard
 * - 3D card tilt rotation
 * - Project showcase details overlay/modal loader
 * - Premium interactive contact form validation & success state
 */

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initCursor();
  initMobileMenu();
  initNeuralBackground();
  initScrollReveal();
  initStatsDashboard();
  initTiltCards();
  initProjectModals();
  initContactForm();
});

/* ── Theme System ── */
function initTheme() {
  const toggleBtn = document.getElementById('theme-toggle-btn');
  const body = document.body;

  // Retrieve theme preference
  const savedTheme = localStorage.getItem('theme');
  const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;

  if (savedTheme === 'light' || (!savedTheme && prefersLight)) {
    body.classList.add('light-theme');
  }

  toggleBtn.addEventListener('click', () => {
    body.classList.toggle('light-theme');
    const activeTheme = body.classList.contains('light-theme') ? 'light' : 'dark';
    localStorage.setItem('theme', activeTheme);
  });
}

/* ── Custom Cursor ── */
function initCursor() {
  const dot = document.getElementById('cursor-dot');
  const ring = document.getElementById('cursor-ring');
  
  // Disable custom cursor on touch/mobile devices
  const isTouchDevice = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
  if (isTouchDevice) {
    if (dot) dot.style.display = 'none';
    if (ring) ring.style.display = 'none';
    document.body.style.cursor = 'auto';
    return;
  }

  let mouseX = -200, mouseY = -200; // Target coordinates
  let ringX = -200, ringY = -200; // Current ring coordinates (for easing)

  // Track mouse coordinates
  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    
    // Dot moves instantly
    dot.style.left = `${mouseX}px`;
    dot.style.top = `${mouseY}px`;
  });

  // Hide custom cursor when mouse leaves window
  document.addEventListener('mouseleave', () => {
    dot.style.opacity = '0';
    ring.style.opacity = '0';
  });

  document.addEventListener('mouseenter', () => {
    dot.style.opacity = '1';
    ring.style.opacity = '0.65';
  });

  // Ease the ring movement (Spring effect)
  function updateRingPosition() {
    // 0.15 is the easing multiplier. Smaller = slower trailing
    ringX += (mouseX - ringX) * 0.15;
    ringY += (mouseY - ringY) * 0.15;

    ring.style.left = `${ringX}px`;
    ring.style.top = `${ringY}px`;

    requestAnimationFrame(updateRingPosition);
  }
  updateRingPosition();

  // Mouse click states
  document.addEventListener('mousedown', () => ring.classList.add('click'));
  document.addEventListener('mouseup', () => ring.classList.remove('click'));

  // Hover states for links and interactive targets
  const interactives = document.querySelectorAll('a, button, input, textarea, .clickable, .proj-card, .cert-card');
  interactives.forEach((el) => {
    el.addEventListener('mouseenter', () => ring.classList.add('hov'));
    el.addEventListener('mouseleave', () => ring.classList.remove('hov'));
  });
}

/* ── Mobile Menu System ── */
function initMobileMenu() {
  const menuBtn = document.getElementById('mobile-menu-btn');
  const navLinks = document.getElementById('navigation-menu');
  const menuItems = document.querySelectorAll('.nav-item');

  menuBtn.addEventListener('click', () => {
    navLinks.classList.toggle('mobile-open');
    menuBtn.classList.toggle('open');
    
    // Toggle menu button lines cross layout
    const spans = menuBtn.querySelectorAll('span');
    if (menuBtn.classList.contains('open')) {
      spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
      spans[1].style.opacity = '0';
      spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
    } else {
      spans[0].style.transform = 'none';
      spans[1].style.opacity = '1';
      spans[2].style.transform = 'none';
    }
  });

  // Close mobile menu when clicking nav links
  menuItems.forEach((item) => {
    item.addEventListener('click', () => {
      if (navLinks.classList.contains('mobile-open')) {
        navLinks.classList.remove('mobile-open');
        menuBtn.classList.remove('open');
        const spans = menuBtn.querySelectorAll('span');
        spans[0].style.transform = 'none';
        spans[1].style.opacity = '1';
        spans[2].style.transform = 'none';
      }
    });
  });
}

/* ── Neural Network Background Canvas ── */
function initNeuralBackground() {
  const canvas = document.getElementById('neural-canvas');
  if (!canvas) return;
  
  // Disable particle physics if user prefers reduced motion
  const prefersMutedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersMutedMotion) {
    canvas.style.display = 'none';
    return;
  }

  const ctx = canvas.getContext('2d');
  
  let width = canvas.width = window.innerWidth;
  let height = canvas.height = window.innerHeight;

  let particles = [];
  const particleCount = Math.min(60, Math.floor((width * height) / 25000)); // Adaptive density
  let mouse = { x: null, y: null, radius: 150 };

  // Track mouse coordinates on window
  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  window.addEventListener('mouseleave', () => {
    mouse.x = null;
    mouse.y = null;
  });

  // Resize handler
  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  // Particle Blueprint
  class Particle {
    constructor() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.vx = (Math.random() - 0.5) * 0.4;
      this.vy = (Math.random() - 0.5) * 0.4;
      this.radius = Math.random() * 2 + 1;
    }

    update() {
      // Bounce off walls
      if (this.x < 0 || this.x > width) this.vx = -this.vx;
      if (this.y < 0 || this.y > height) this.vy = -this.vy;

      this.x += this.vx;
      this.y += this.vy;

      // Mouse attraction forces
      if (mouse.x !== null) {
        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < mouse.radius) {
          const force = (mouse.radius - dist) / mouse.radius;
          this.x -= dx * force * 0.03;
          this.y -= dy * force * 0.03;
        }
      }
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      
      // Select glow color depending on theme active
      const isLightTheme = document.body.classList.contains('light-theme');
      ctx.fillStyle = isLightTheme ? 'rgba(124, 58, 237, 0.25)' : 'rgba(6, 182, 212, 0.4)';
      ctx.fill();
    }
  }

  // Populate network nodes
  for (let i = 0; i < particleCount; i++) {
    particles.push(new Particle());
  }

  // Draw connections between nearby nodes
  function drawConnections() {
    const maxDistance = 120;
    const isLightTheme = document.body.classList.contains('light-theme');
    
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < maxDistance) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          
          // Fade connection lines out as nodes drift apart
          const opacity = (maxDistance - dist) / maxDistance * 0.12;
          ctx.strokeStyle = isLightTheme ? `rgba(124, 58, 237, ${opacity})` : `rgba(139, 92, 246, ${opacity})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }
  }

  // Core Animation Loop
  function animate() {
    ctx.clearRect(0, 0, width, height);

    particles.forEach((p) => {
      p.update();
      p.draw();
    });

    drawConnections();
    requestAnimationFrame(animate);
  }

  animate();
}

/* ── Scroll Reveal System ── */
function initScrollReveal() {
  const reveals = document.querySelectorAll('.reveal');
  
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target); // Reveal once
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -40px 0px'
  });

  reveals.forEach((element) => revealObserver.observe(element));
}

/* ── Stats Dashboard counter animations ── */
function initStatsDashboard() {
  const statNumbers = document.querySelectorAll('.stat-number');
  const dashboard = document.getElementById('dashboard');
  if (!dashboard || statNumbers.length === 0) return;

  let animated = false;

  const countObserver = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting && !animated) {
      animated = true;
      statNumbers.forEach((num) => {
        const targetVal = parseFloat(num.getAttribute('data-target'));
        const isDecimal = targetVal % 1 !== 0;
        
        let startVal = 0;
        const duration = 1500; // 1.5 seconds
        const stepTime = 16; // ~60fps
        const totalSteps = duration / stepTime;
        const stepVal = targetVal / totalSteps;

        let currentStep = 0;

        const countInterval = setInterval(() => {
          currentStep++;
          startVal += stepVal;

          if (currentStep >= totalSteps) {
            num.textContent = isDecimal ? targetVal.toFixed(1) : Math.round(targetVal);
            clearInterval(countInterval);
          } else {
            num.textContent = isDecimal ? startVal.toFixed(1) : Math.round(startVal);
          }
        }, stepTime);
      });
      countObserver.unobserve(dashboard);
    }
  }, {
    threshold: 0.2
  });

  countObserver.observe(dashboard);
}

/* ── Magnetic buttons and Card Tilts ── */
function initTiltCards() {
  const cards = document.querySelectorAll('.proj-card, .portrait-border');
  
  // Disable 3D tilt effects on touchscreens to prevent layout stuttering
  const isTouchDevice = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
  if (isTouchDevice) return;

  cards.forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left; // x coordinate inside element
      const y = e.clientY - rect.top; // y coordinate inside element
      
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      // Calculate tilt angles. Math bounds the rotation to 10 degrees max
      const tiltX = (centerY - y) / centerY * 8;
      const tiltY = (x - centerX) / centerX * 8;

      card.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateY(-5px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateY(0)';
      card.style.transition = 'transform 0.5s ease';
    });

    card.addEventListener('mouseenter', () => {
      card.style.transition = 'none'; // Snappy hover reactions
    });
  });

  // Magnetic button effects for hero CTA actions and toggle controls
  const magneticItems = document.querySelectorAll('.btn-primary, .btn-secondary, .theme-toggle, .social-icon');
  magneticItems.forEach((btn) => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = (e.clientX - rect.left - rect.width / 2) * 0.25;
      const y = (e.clientY - rect.top - rect.height / 2) * 0.25;
      btn.style.transform = `translate(${x}px, ${y}px)`;
    });

    btn.addEventListener('mouseleave', () => {
      btn.style.transition = 'transform 0.4s cubic-bezier(0.25, 0.8, 0.25, 1)';
      btn.style.transform = 'translate(0, 0)';
    });
    btn.addEventListener('mouseenter', () => {
      btn.style.transition = 'none';
    });
  });
}

/* ── Terminal Role Typist ── */
(function initTypist() {
  const roles = [
    'AI & ML Student Developer',
    'Full Stack System Builder',
    'IEEE Computer Society Chair',
    'Google Student Ambassador'
  ];
  
  const el = document.getElementById('typed-text');
  if (!el) return;

  let roleIdx = 0;
  let charIdx = 0;
  let isDeleting = false;

  function type() {
    const currentRole = roles[roleIdx];
    
    if (!isDeleting) {
      el.textContent = currentRole.slice(0, ++charIdx);
      if (charIdx === currentRole.length) {
        isDeleting = true;
        setTimeout(type, 1800); // Wait on complete word
        return;
      }
    } else {
      el.textContent = currentRole.slice(0, --charIdx);
      if (charIdx === 0) {
        isDeleting = false;
        roleIdx = (roleIdx + 1) % roles.length;
      }
    }
    
    // Fast erase, slightly slower write
    setTimeout(type, isDeleting ? 30 : 60);
  }
  
  type();
})();

/* ── Project Showcase Modals ── */
const PROJECT_DATA = {
  crowdsense: {
    tag: "Production · Computer Vision",
    title: "CrowdSense AI",
    desc: "CrowdSense AI is an artificial intelligence-driven safety and density monitoring platform designed for event managers and public transit networks. By processing digital camera feeds locally or on servers, it estimates real-time density matrix metrics, identifies potential bottlenecks, and notifies coordinators before critical crowd levels are breached. Deployed on Vercel with web analytics modules, it offers low-power performance and visual graphs.",
    features: [
      "Custom browser-optimized object detection model built on TensorFlow.js.",
      "Real-time visual alerts and webhook integrations triggered during safety hazards.",
      "Comprehensive heatmaps, peak times, and flow analysis chart graphs.",
      "Architected with local analysis modes to maintain citizen privacy regulations."
    ],
    tech: ["JavaScript", "TensorFlow.js", "Vercel", "Chart.js", "WebSockets", "Node.js"],
    links: `
      <a href="https://crowdsense-ai-flame.vercel.app" target="_blank" rel="noopener" class="btn-primary">Launch Live Site &nbsp;↗</a>
      <a href="https://github.com/sonusuhana754-ui" target="_blank" rel="noopener" class="btn-secondary">GitHub Code</a>
    `
  },
  studyai: {
    tag: "Production · Adaptive EdTech",
    title: "StudyAI",
    desc: "StudyAI is a smart mobile learning companion designed to optimize student retention. Leveraging the SuperMemo-2 (SM2) spaced repetition algorithm, the app schedules flashcards and review quizzes at scientifically ideal intervals. An explanation module powered by Gemini and Groq APIs breaks down complex STEM topics into step-by-step animated explainers.",
    features: [
      "Gemini & Groq APIs integration for generating adaptive learning materials based on quiz mistakes.",
      "Spaced Repetition Scheduler (FSRS/SM2) for maximizing long-term memory retention.",
      "Off-line sync: saves student progress locally and syncs with Firebase Firestore when connected.",
      "Interactive gamified gamification loop (achievements, streaks, and peer leaderboards)."
    ],
    tech: ["React Native", "Gemini AI API", "Groq AI", "Firebase Firestore", "FSRS Algorithm"],
    links: `
      <a href="https://studyai-self.vercel.app" target="_blank" rel="noopener" class="btn-primary">Launch Live App &nbsp;↗</a>
      <a href="https://github.com/sonusuhana754-ui" target="_blank" rel="noopener" class="btn-secondary">GitHub Code</a>
    `
  },
  armoriq: {
    tag: "National Hackathon · AI Safety Shield",
    title: "ArmorIQ Gateway",
    desc: "ArmorIQ is an enterprise AI governance middleware designed to enforce zero-trust security rules between core customer databases and Large Language Models. Built at the TRAE National Hackathon 2025, ArmorIQ intercepts LLM queries and output tokens to filter out prompt injections, PII leaks, script executions, and toxic parameters across 8 layers.",
    features: [
      "8-layered sandboxed governance framework checking inputs, schemas, and API returns.",
      "Sub-12ms processing footprint utilizing optimized client regex and validation models.",
      "Interactive audit logger tracking query origins, validation states, and alert metrics.",
      "Dynamic policy engine for custom organization controls and blocklists."
    ],
    tech: ["TypeScript", "Zero Trust", "AI Security", "Node.js", "RegEx Engines", "Vercel"],
    links: `
      <a href="https://armor-teal.vercel.app" target="_blank" rel="noopener" class="btn-primary">Open Sandbox Demo &nbsp;↗</a>
      <a href="https://github.com/sonusuhana754-ui" target="_blank" rel="noopener" class="btn-secondary">GitHub Code</a>
    `
  },
  supplierlens: {
    tag: "SheBuilds Hackathon · Vendor Auditing",
    title: "SupplierLens AI",
    desc: "SupplierLens AI is an automated risk-intelligence scanner for procurement teams. It queries official registries via GSTIN lookup to verify tax filings, financial histories, and legal active states. The gathered data is fed into a Claude-powered summarizer to generate detailed compliance reports, which can be instantly downloaded as automated PDFs. Built during the SheBuilds Hackathon.",
    features: [
      "GSTIN API integration for instant verification of business credentials and active filings.",
      "Claude AI Summaries that synthesize compliance risks and flag red-flag transactions.",
      "Automated PDF compliance exports using custom layout generation templates.",
      "Lovable system design ensuring 100% responsive and visually impressive layout for business clients."
    ],
    tech: ["Claude API", "Lovable Platform", "GSTIN API", "PDF Generation Libraries", "React Core"],
    links: `
      <span class="btn-primary" style="opacity: 0.5; cursor: not-allowed;">In Private Sandbox Development</span>
      <a href="https://github.com/sonusuhana754-ui" target="_blank" rel="noopener" class="btn-secondary">GitHub Profile</a>
    `
  }
};

function initProjectModals() {
  const modal = document.getElementById('project-details-modal');
  const closeBtn = document.getElementById('modal-close-btn');
  const triggers = document.querySelectorAll('.proj-detail-trigger');

  if (!modal || !closeBtn) return;

  const mTag = document.getElementById('modal-project-tag');
  const mTitle = document.getElementById('modal-project-title');
  const mDesc = document.getElementById('modal-project-desc');
  const mFeatures = document.getElementById('modal-project-features');
  const mTech = document.getElementById('modal-project-tech');
  const mLinks = document.getElementById('modal-project-links');

  // Open modal handler
  triggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const projId = trigger.getAttribute('data-project');
      const data = PROJECT_DATA[projId];
      if (!data) return;

      // Populate content
      mTag.textContent = data.tag;
      mTitle.textContent = data.title;
      mDesc.textContent = data.desc;
      
      // Features list load
      mFeatures.innerHTML = '';
      data.features.forEach((feature) => {
        const li = document.createElement('li');
        li.textContent = feature;
        mFeatures.appendChild(li);
      });

      // Tech chips load
      mTech.innerHTML = '';
      data.tech.forEach((t) => {
        const chip = document.createElement('span');
        chip.className = 'tech-chip';
        chip.textContent = t;
        mTech.appendChild(chip);
      });

      // Action links load
      mLinks.innerHTML = data.links;

      // Open Modal view
      modal.classList.add('open');
      document.body.style.overflow = 'hidden'; // Disable background scrolling
    });
  });

  // Close modal handler
  function closeModal() {
    modal.classList.remove('open');
    document.body.style.overflow = ''; // Restore scroll
  }

  closeBtn.addEventListener('click', closeModal);

  // Close clicking on backdrop
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  // Close on Escape key press
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('open')) {
      closeModal();
    }
  });
}

/* ── Interactive Contact Form Simulation ── */
function initContactForm() {
  const form = document.getElementById('contact-message-form');
  const submitBtn = document.getElementById('contact-submit');
  const btnText = submitBtn.querySelector('.btn-text');

  if (!form || !submitBtn) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    // Check validity of form inputs
    const inputs = form.querySelectorAll('input, textarea');
    let formIsValid = true;

    inputs.forEach((input) => {
      if (!input.value.trim()) {
        formIsValid = false;
        input.style.borderColor = '#EF4444'; // Red alarm border
        input.style.boxShadow = '0 0 0 3px rgba(239, 68, 68, 0.15)';
      } else {
        input.style.borderColor = ''; // Restore default
        input.style.boxShadow = '';
      }
    });

    if (!formIsValid) return;

    // Simulated transmission state (loading animation)
    submitBtn.classList.add('loading');
    submitBtn.disabled = true;

    setTimeout(() => {
      // Transition to success state
      submitBtn.classList.remove('loading');
      submitBtn.classList.add('success');
      submitBtn.innerHTML = 'Transmission Successful ✓';

      // Reset fields
      form.reset();

      // Return button to default state after delay
      setTimeout(() => {
        submitBtn.classList.remove('success');
        submitBtn.disabled = false;
        submitBtn.innerHTML = '';
        submitBtn.appendChild(btnText);
      }, 3500);

    }, 2000); // 2-second simulation latency
  });

  // Reset red warnings as user types in inputs
  form.querySelectorAll('input, textarea').forEach((input) => {
    input.addEventListener('input', () => {
      input.style.borderColor = '';
      input.style.boxShadow = '';
    });
  });
}
