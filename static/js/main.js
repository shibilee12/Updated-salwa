/* Salwa AE Global Core Logic - STABLE VERSION */
document.addEventListener('DOMContentLoaded', () => {
    // GSAP Plugins Registry
    if (typeof gsap !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);
    }

    // Initialize Everything with Try...Catch guards
    try {
        new WebGLSystem();
        new MorphingCursor();
        new ScrollReveal();
        
        document.querySelectorAll('.split-text').forEach(el => new TextSplitter(el));
        
        // Global Parallax Initializer
        gsap.utils.toArray('[data-speed]').forEach(el => {
            const speed = parseFloat(el.getAttribute('data-speed'));
            if (isNaN(speed) || speed === 0) return;
            gsap.to(el, {
              y: () => -(100 * speed) + "vh",
              ease: "none",
              scrollTrigger: {
                trigger: el,
                start: "top bottom",
                end: "bottom top",
                scrub: true
              }
            });
        });
    } catch (e) {
        console.warn("Creative components initialization warning:", e);
    } finally {
        // FAIL-SAFE PRELOADER HIDE: Ensures website is always revealed
        setTimeout(() => {
            if (typeof preloader !== 'undefined') preloader.hide();
            else openCurtain();
        }, 1500); 

        // CRITICAL: Hard-coded force-reveal after 3.5s in case GSAP fails
        setTimeout(() => {
          const preloaderEl = document.getElementById('preloader');
          if (preloaderEl && preloaderEl.style.display !== 'none') {
            console.log("Forcing visibility...");
            preloaderEl.style.opacity = '0';
            setTimeout(() => { 
                preloaderEl.style.display = 'none';
                document.body.classList.remove('overflow-hidden');
            }, 500);
          }
        }, 3500);
    }

    // Navigation interceptor
    document.querySelectorAll('a.transition-link, .side-nav-item').forEach(link => {
      link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        // Handle internal anchors differently
        if (href && href.startsWith('#')) return;
        
        if (href && href !== '#' && !href.startsWith('http')) {
            e.preventDefault();
            if (typeof preloader !== 'undefined') {
                preloader.show(() => { window.location.href = href; });
            } else {
                window.location.href = href;
            }
        }
      });
    });
});

class WebGLSystem {
  constructor() {
    this.canvas = document.getElementById('webgl-canvas');
    if (!this.canvas || typeof THREE === 'undefined') return;
    this.init();
  }

  init() {
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    this.renderer = new THREE.WebGLRenderer({ 
      canvas: this.canvas, 
      alpha: true, 
      antialias: false,
      powerPreference: "high-performance"
    });
    
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    this.camera.position.z = 4;

    const count = window.innerWidth < 768 ? 1000 : 2500;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count * 3; i++) positions[i] = (Math.random() - 0.5) * 12;
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    this.material = new THREE.PointsMaterial({
      size: 0.006,
      color: 0xd4af37,
      transparent: true,
      opacity: 0.2,
      blending: THREE.AdditiveBlending
    });

    this.mesh = new THREE.Points(geometry, this.material);
    this.scene.add(this.mesh);

    this.animate();
    window.addEventListener('resize', () => this.onResize());
  }

  onResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  animate() {
    requestAnimationFrame(() => this.animate());
    if (this.mesh) {
        this.mesh.rotation.y += 0.0005;
        this.mesh.rotation.x += 0.0002;
    }
    this.renderer.render(this.scene, this.camera);
  }
}

class MorphingCursor {
  constructor() {
    this.cursor = document.getElementById('custom-cursor');
    this.follower = document.getElementById('cursor-follower');
    if (!this.cursor) return;
    document.body.style.cursor = 'none';
    this.init();
  }

  init() {
    window.addEventListener('mousemove', (e) => {
      gsap.to(this.cursor, { x: e.clientX, y: e.clientY, duration: 0.1, ease: "none" });
      gsap.to(this.follower, { x: e.clientX, y: e.clientY, duration: 0.35, ease: "power2.out" });
    });

    const updateInteractives = () => {
      document.querySelectorAll('.interactive, a, button').forEach(el => {
        if (el.dataset.cursorBound) return;
        el.dataset.cursorBound = "true";
        el.style.cursor = 'none';
        el.addEventListener('mouseenter', () => {
          this.follower.classList.add('active');
          const label = el.getAttribute('data-cursor-label') || 'Explore';
          this.follower.setAttribute('data-label', label);
        });
        el.addEventListener('mouseleave', () => {
          this.follower.classList.remove('active');
        });
      });
    };
    
    updateInteractives();
    setInterval(updateInteractives, 2000);
  }
}

class TextSplitter {
  constructor(el) {
    this.el = el;
    this.split();
  }
  split() {
    const text = this.el.textContent.trim();
    this.el.innerHTML = text.split('').map(char => 
        `<span class="split-char" style="display:inline-block; opacity: 1; transform: translateY(0)">${char === ' ' ? '&nbsp;' : char}</span>`
    ).join('');
  }
}

const preloader = {
    hide() {
        if (typeof openCurtain === 'function') openCurtain();
        // Trigger entrances
        document.querySelectorAll('.split-text').forEach(el => {
            const chars = el.querySelectorAll('.split-char');
            if (chars.length > 0) {
                gsap.fromTo(chars, { y: 40, opacity: 0 }, {
                    y: 0,
                    opacity: 1,
                    stagger: 0.04,
                    duration: 1.2,
                    ease: "expo.out"
                });
            }
        });
        
        // Page specific reveals
        const cafeHeroTitle = document.querySelector('.cafe-title');
        if (cafeHeroTitle) {
            gsap.from('.cafe-title span', { y: 100, opacity: 0, stagger: 0.1, duration: 1, ease: 'power4.out' });
        }
    },
    show(callback) {
        if (typeof closeCurtain === 'function') closeCurtain();
        if (callback) setTimeout(callback, 800);
    }
};

class ScrollReveal {
  constructor() {
    this.options = { threshold: 0.15 };
    if (typeof IntersectionObserver === 'undefined') return;
    this.observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('active');
            if (entry.target.classList.contains('split-text')) {
                const chars = entry.target.querySelectorAll('.split-char');
                gsap.fromTo(chars, { y: 30, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.02, duration: 1, ease: "expo.out" });
            }
        }
      });
    }, this.options);
    this.init();
  }
  init() {
    document.querySelectorAll('.reveal-mask, .split-text').forEach(el => this.observer.observe(el));
  }
}

function openCurtain() {
    if (typeof gsap === 'undefined') return;
    const preloaderEl = document.getElementById('preloader');
    
    // If preloader is already hidden by session logic, just ensure content is visible
    if (preloaderEl && preloaderEl.style.display === 'none') {
        gsap.fromTo('#main-content', { opacity: 0 }, { opacity: 1, duration: 1.5 });
        gsap.fromTo('#main-side-nav', { x: -40, opacity: 0 }, { x: 0, opacity: 1, duration: 1.5, delay: 0.5 });
        gsap.fromTo('.top-logo-reveal', { y: -15, opacity: 0 }, { y: 0, opacity: 1, duration: 1.5, delay: 0.8 });
        return;
    }

    const tl = gsap.timeline({
        onComplete: () => {
            if (preloaderEl) preloaderEl.style.display = 'none';
            document.body.classList.remove('overflow-hidden');
            if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
        }
    });

    if (document.querySelector('.curtain-panel')) {
        tl.to('.curtain-panel', {
            scaleY: 0,
            duration: 1.6,
            stagger: { each: 0.1, from: "center", ease: "power2.inOut" },
            ease: "expo.inOut"
        });
    }

    tl.to('.preloader-content', { opacity: 0, scale: 0.95, duration: 0.8 }, "-=1")
      .fromTo('#main-side-nav', { x: -40, opacity: 0 }, { x: 0, opacity: 1, duration: 1.5, ease: 'power3.out' }, "-=1")
      .fromTo('.top-logo-reveal', { y: -15, opacity: 0 }, { y: 0, opacity: 1, duration: 1.5, ease: 'power3.out' }, "-=1.2")
      .fromTo('#main-content', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1.8, ease: 'power3.out' }, "-=1.4");
}

function closeCurtain(callback) {
    if (typeof gsap === 'undefined') { if (callback) callback(); return; }
    document.body.classList.add('overflow-hidden');
    const tl = gsap.timeline({ onComplete: callback });
    tl.to('.curtain-panel', {
        scaleY: 1,
        duration: 1.2,
        stagger: { each: 0.08, from: "edges", ease: "power2.inOut" },
        ease: "expo.inOut"
    });
}
