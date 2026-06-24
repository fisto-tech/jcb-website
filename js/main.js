document.addEventListener('DOMContentLoaded', () => {

  // ========== LENIS SMOOTH SCROLL ==========
  const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
  });

  lenis.on('scroll', ScrollTrigger.update);

  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });
  gsap.ticker.lagSmoothing(0);

  // ========== NAV SCROLL BEHAVIOR ==========
  const nav = document.getElementById('main-nav');
  let lastScroll = 0;

  lenis.on('scroll', (e) => {
    const scrollY = e.animatedScroll || e.targetScroll || 0;
    if (scrollY > 80) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
    lastScroll = scrollY;
  });

  // ========== REVEAL SPLIT LINES ON SCROLL ==========
  const revealSections = document.querySelectorAll(
    '#about, #advantages, #industries, #metrics, #innovation, #trust, #impact, #contact'
  );

  revealSections.forEach((section) => {
    const targets = section.querySelectorAll('.split-target');
    targets.forEach((el) => {
      ScrollTrigger.create({
        trigger: el,
        start: 'top 85%',
        once: true,
        onEnter: () => {
          try {
            const split = new SplitType(el, { types: 'lines' });
            gsap.fromTo(
              split.lines,
              { y: 60, opacity: 0 },
              { y: 0, opacity: 1, stagger: 0.08, duration: 0.8, ease: 'power3.out' }
            );
          } catch (e) {
            gsap.fromTo(el, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8 });
          }
        },
      });
    });
  });

  // ========== HERO ENTRANCE ==========
  const heroTL = gsap.timeline({ defaults: { ease: 'power3.out' } });

  heroTL
    .fromTo('.hero-tagline', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6 })
    .fromTo(
      '#hero .split-target',
      { y: 60, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.8, stagger: 0.1 },
      '-=0.3'
    )
    .fromTo('.hero-subtitle', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6 }, '-=0.4')
    .fromTo('.hero-cta .btn', { y: 30, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.15, duration: 0.6 }, '-=0.3')
    .fromTo('.hero-image', { x: 100, opacity: 0 }, { x: 0, opacity: 1, duration: 1.2, ease: 'power2.out' }, '-=0.8')
    .fromTo('.hero-scroll-indicator', { opacity: 0 }, { opacity: 1, duration: 0.8 }, '-=0.4');

  // Subtle machine motion
  gsap.to('.hero-image img', {
    y: -8,
    duration: 2.5,
    ease: 'power1.inOut',
    yoyo: true,
    repeat: -1,
  });

  // ========== TRANSFORMATION IMAGE SEQUENCE ==========
  const canvas = document.getElementById('blueprint-canvas');
  const textItems = document.querySelectorAll('.transformation-text-item');
  const totalFrames = 192;
  const frameImages = [];
  let imagesLoaded = 0;
  let frameReady = false;
  let canvasWidth = 0;
  let canvasHeight = 0;
  let lastFrameIndex = -1;
  let ctx = null;

  // Cache canvas context
  if (canvas) {
    ctx = canvas.getContext('2d');
  }

  // Cache canvas dimensions and update on resize
  function updateCanvasSize() {
    if (!canvas) return;
    const rect = canvas.parentElement.getBoundingClientRect();
    canvasWidth = rect.width;
    canvasHeight = rect.height;
    if (canvas.width !== canvasWidth || canvas.height !== canvasHeight) {
      canvas.width = canvasWidth;
      canvas.height = canvasHeight;
    }
  }
  updateCanvasSize();
  window.addEventListener('resize', updateCanvasSize);

  // Preload all image sequence frames with error handling
  for (let i = 1; i <= totalFrames; i++) {
    const padded = String(i).padStart(5, '0');
    const src = `assets/images/image-sequence/${padded}.webp`;
    const img = new Image();
    img.src = src;
    img.onload = () => {
      imagesLoaded++;
      // Show frame 0 as soon as first frame loads
      if (imagesLoaded === 1) {
        drawFrame(0);
      }
      if (imagesLoaded >= totalFrames) {
        frameReady = true;
        drawFrame(0);
      }
    };
    img.onerror = () => {
      // Skip failed frames, still mark ready when most loaded
      imagesLoaded++;
      if (imagesLoaded >= totalFrames) {
        frameReady = true;
      }
    };
    frameImages.push(img);
  }

  function drawFrame(index) {
    if (!ctx || !frameImages[index] || !frameImages[index].complete) return;
    const img = frameImages[index];
    if (lastFrameIndex === index) return; // Skip duplicate draws
    lastFrameIndex = index;

    // Recalculate if dimensions are zero (initial load edge case)
    if (canvasWidth === 0 || canvasHeight === 0) {
      updateCanvasSize();
    }

    // Draw frame centered & cover
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const canvasRatio = canvasWidth / canvasHeight;
    let drawW, drawH, offsetX, offsetY;

    if (canvasRatio > imgRatio) {
      drawW = canvasWidth;
      drawH = canvasWidth / imgRatio;
      offsetX = 0;
      offsetY = (canvasHeight - drawH) / 2;
    } else {
      drawH = canvasHeight;
      drawW = canvasHeight * imgRatio;
      offsetX = (canvasWidth - drawW) / 2;
      offsetY = 0;
    }

    ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
  }

  function getActiveTextIndex(progress) {
    if (progress <= 0.08) return 0;
    if (progress <= 0.3) return 1;
    if (progress <= 0.55) return 2;
    if (progress <= 0.8) return 3;
    return 4;
  }

  function updateTransformationText(progress) {
    const activeIndex = getActiveTextIndex(progress);

    textItems.forEach((item, index) => {
      if (index === activeIndex) {
        gsap.to(item, {
          opacity: 1,
          y: 0,
          duration: 0.5,
          ease: 'power2.out',
          pointerEvents: 'auto',
        });
      } else {
        gsap.to(item, {
          opacity: 0,
          y: 20,
          duration: 0.3,
          ease: 'power2.out',
          pointerEvents: 'none',
        });
      }
    });
  }

  // Pin and scrub image sequence section
  const transSection = document.getElementById('transformation');
  const transSticky = document.querySelector('.transformation-sticky');

  if (transSection) {
    ScrollTrigger.create({
      trigger: transSection,
      start: 'top top',
      end: 'bottom bottom',
      pin: transSticky,
      scrub: 1,
      onUpdate: (self) => {
        const progress = self.progress;

        // Image sequence scrubbing
        const frameIndex = Math.min(
          Math.floor(progress * (totalFrames - 1)),
          totalFrames - 1
        );
        drawFrame(frameIndex);

        // Text overlays
        updateTransformationText(progress);
      },
    });
  }

  // ========== ABOUT SECTION ==========
  const aboutImageWrap = document.querySelector('.about-image-wrap');
  if (aboutImageWrap) {
    ScrollTrigger.create({
      trigger: aboutImageWrap,
      start: 'top 75%',
      once: true,
      onEnter: () => {
        gsap.to('#aboutReveal', {
          scaleX: 0,
          duration: 1.2,
          ease: 'power3.inOut',
          transformOrigin: 'left center',
        });
      },
    });
  }

  // ========== ADVANTAGES REVEAL ==========
  gsap.utils.toArray('.advantage-item').forEach((item, i) => {
    ScrollTrigger.create({
      trigger: item,
      start: 'top 80%',
      once: true,
      onEnter: () => {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out', duration: 0.8 } });
        tl.fromTo(
          item.querySelector('.advantage-image'),
          { x: i % 2 === 0 ? -80 : 80, opacity: 0 },
          { x: 0, opacity: 1 }
        );
        tl.fromTo(
          item.querySelector('.advantage-content'),
          { y: 40, opacity: 0 },
          { y: 0, opacity: 1 },
          '-=0.5'
        );
      },
    });
  });

  // ========== METRICS COUNTERS ==========
  gsap.utils.toArray('.counter').forEach((counter) => {
    const target = parseFloat(counter.dataset.target);

    ScrollTrigger.create({
      trigger: counter,
      start: 'top 85%',
      once: true,
      onEnter: () => {
        const obj = { val: 0 };
        gsap.to(obj, {
          val: target,
          duration: 2.5,
          ease: 'power2.out',
          onUpdate: () => {
            counter.textContent = Math.round(obj.val).toLocaleString();
          },
        });

        const line = counter.closest('.metric-item')?.querySelector('.metric-line');
        if (line) {
          gsap.to(line, { width: '60px', duration: 1.5, ease: 'power3.out' });
        }
      },
    });
  });

  // ========== INNOVATION INTERACTION ==========
  const components = document.querySelectorAll('.innovation-component');
  const labels = document.querySelectorAll('.innovation-component-label');

  components.forEach((comp) => {
    const idx = comp.dataset.component;

    comp.addEventListener('mouseenter', () => {
      components.forEach((c) => c.classList.remove('active'));
      comp.classList.add('active');

      labels.forEach((l) => {
        l.classList.toggle('active', l.dataset.component === idx);
      });
    });
  });

  // ========== TRUST REVEAL ==========
  gsap.utils.toArray('.trust-item').forEach((item, i) => {
    ScrollTrigger.create({
      trigger: item,
      start: 'top 85%',
      once: true,
      onEnter: () => {
        gsap.fromTo(
          item,
          { y: 50, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.7, delay: i * 0.1, ease: 'power3.out' }
        );
      },
    });
  });

  // ========== IMPACT REVEAL ==========
  gsap.utils.toArray('.impact-item').forEach((item, i) => {
    ScrollTrigger.create({
      trigger: item,
      start: 'top 85%',
      once: true,
      onEnter: () => {
        gsap.fromTo(
          item,
          { y: 60, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.8, delay: i * 0.12, ease: 'power3.out' }
        );
      },
    });
  });

  // ========== CONTACT FORM ==========
  const form = document.getElementById('contactForm');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = form.querySelector('.submit-btn');
      const originalText = btn.textContent;
      btn.textContent = 'Enquiry Sent!';
      btn.style.background = '#2B2B2B';
      btn.style.color = '#fff';

      setTimeout(() => {
        btn.textContent = originalText;
        btn.style.background = '';
        btn.style.color = '';
        form.reset();
      }, 3000);
    });
  }

  // ========== REFRESH SCROLLTRIGGER ==========
  ScrollTrigger.refresh();
});
