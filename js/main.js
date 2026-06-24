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

  // ========== TRANSFORMATION VIDEO SCRUB ==========
  const video = document.getElementById('blueprint-video');
  const textItems = document.querySelectorAll('.transformation-text-item');

  let videoLoaded = false;
  let videoDuration = 0;

  if (video) {
    video.addEventListener('loadedmetadata', () => {
      videoDuration = video.duration;
      videoLoaded = true;
    });

    video.addEventListener('canplay', () => {
      videoDuration = video.duration;
      videoLoaded = true;
    });

    // Force load
    video.load();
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

  // Pin and scrub video section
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

        // Video scrubbing
        if (videoLoaded && videoDuration > 0) {
          video.currentTime = progress * videoDuration;
        }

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
