/* ==============================================
   ESSENCE — Main Orchestrator
   Lenis + GSAP + ScrollTrigger + Interactions
   ============================================== */

gsap.registerPlugin(ScrollTrigger);

// ══════════════════════════════════════════════
// 1. LENIS SMOOTH SCROLL (Inertia Engine)
// ══════════════════════════════════════════════
const lenis = new Lenis({
    duration: 1.6,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    direction: 'vertical',
    gestureDirection: 'vertical',
    smooth: true,
    smoothTouch: false,
    touchMultiplier: 2,
});

// Sync Lenis → GSAP ScrollTrigger
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);

// Anchor link smooth scrolling (Desktop nav + Mobile overlay)
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
        e.preventDefault();
        
        // Close mobile menu if open
        const menuOverlay = document.getElementById('menuOverlay');
        const hamburger = document.getElementById('hamburger');
        if (menuOverlay && menuOverlay.classList.contains('open')) {
            menuOverlay.classList.remove('open');
            if (hamburger) hamburger.classList.remove('active');
            lenis.start(); // Must restart Lenis before scrolling!
        }

        const target = document.querySelector(anchor.getAttribute('href'));
        if (target) {
            setTimeout(() => {
                lenis.scrollTo(target, { offset: -80, duration: 1.5 });
            }, 50);
        }
    });
});

// ══════════════════════════════════════════════
// 2. PRELOADER
// ══════════════════════════════════════════════
window.addEventListener('load', () => {
    const preloader = document.getElementById('preloader');
    const fill = document.getElementById('preloaderFill');
    const count = document.getElementById('preloaderCount');

    let progress = { val: 0 };
    gsap.to(progress, {
        val: 100,
        duration: 2.5,
        ease: "power2.inOut",
        onUpdate: () => {
            const v = Math.round(progress.val);
            count.textContent = v;
            fill.style.width = v + '%';
        },
        onComplete: () => {
            gsap.to(preloader, {
                clipPath: 'inset(0 0 100% 0)',
                duration: 1,
                ease: "power4.inOut",
                onComplete: () => {
                    preloader.style.display = 'none';
                    animateHeroEntry();
                }
            });
        }
    });
});

// ══════════════════════════════════════════════
// 3. NAVBAR SCROLL STATE
// ══════════════════════════════════════════════
const navbar = document.getElementById('navbar');
if (navbar) {
    window.addEventListener('scroll', () => {
        if (window.scrollY > 80) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
}

// ══════════════════════════════════════════════
// 4. MOBILE MENU (Hamburger + Overlay)
// ══════════════════════════════════════════════
const hamburger = document.getElementById('hamburger');
const menuOverlay = document.getElementById('menuOverlay');
const menuLinks = document.querySelectorAll('.menu-link');

if (hamburger && menuOverlay) {
    hamburger.addEventListener('click', () => {
        const isOpen = menuOverlay.classList.contains('open');
        menuOverlay.classList.toggle('open');
        hamburger.classList.toggle('active');

        if (!isOpen) {
            lenis.stop();
            gsap.from('.menu-link', { y: 80, opacity: 0, duration: 0.8, stagger: 0.1, ease: "power3.out", delay: 0.3 });
        } else {
            lenis.start();
        }
    });

    // Links are now handled by the global anchor smooth scroll above.
}

// ══════════════════════════════════════════════
// 5. HERO ENTRY ANIMATION
// ══════════════════════════════════════════════
function animateHeroEntry() {
    const tl = gsap.timeline();

    tl.from('.hero-subtitle', {
        y: 30, opacity: 0, filter: 'blur(10px)', duration: 1.2, ease: "expo.out"
    })
    .from('.title-word', {
        y: 80, opacity: 0, filter: 'blur(8px)',
        duration: 1, stagger: 0.08, ease: "expo.out"
    }, "-=0.8")
    .from('.btn-magnetic', {
        y: 20, opacity: 0, duration: 1, ease: "power3.out"
    }, "-=0.5")
    .from('.scroll-indicator', {
        y: 20, opacity: 0, duration: 0.8, ease: "power3.out"
    }, "-=0.3");
}

// ══════════════════════════════════════════════
// 6. HERO PARALLAX (CSS background via GSAP)
// ══════════════════════════════════════════════
const heroBg = document.querySelector('.hero-bg');
if (heroBg) {
    gsap.to(heroBg, {
        yPercent: 20,
        scale: 1.1,
        ease: "none",
        scrollTrigger: {
            trigger: ".hero",
            start: "top top",
            end: "bottom top",
            scrub: true
        }
    });
}

// ══════════════════════════════════════════════
// 7. MAGNETIC BUTTONS (Lerp Interpolation)
// ══════════════════════════════════════════════
document.querySelectorAll('.btn-wrapper').forEach(wrapper => {
    const btn = wrapper.querySelector('.btn-magnetic');
    if (!btn) return;

    wrapper.addEventListener('mousemove', (e) => {
        const rect = wrapper.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        gsap.to(btn, { x: x * 0.35, y: y * 0.35, duration: 0.4, ease: "power3.out" });
    });

    wrapper.addEventListener('mouseleave', () => {
        gsap.to(btn, { x: 0, y: 0, duration: 0.7, ease: "elastic.out(1, 0.3)" });
    });
});

// ══════════════════════════════════════════════
// 8. SCRUB TITLES (Opacity tied to scroll)
// ══════════════════════════════════════════════
document.querySelectorAll('.scrub-title').forEach(title => {
    gsap.to(title, {
        opacity: 1,
        x: 0,
        scrollTrigger: {
            trigger: title,
            start: "top 85%",
            end: "top 30%",
            scrub: 1.5
        }
    });
});

// ══════════════════════════════════════════════
// 9. SERVICE CARDS — Staggered Reveal + Glow
// ══════════════════════════════════════════════
gsap.from('.s-card', {
    scrollTrigger: {
        trigger: '.services-grid',
        start: 'top 75%',
    },
    y: 120,
    opacity: 0,
    duration: 1.2,
    stagger: 0.2,
    ease: "power3.out"
});

// Card glow follows mouse
document.querySelectorAll('.s-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mouse-x', (e.clientX - rect.left) + 'px');
        card.style.setProperty('--mouse-y', (e.clientY - rect.top) + 'px');
    });
});

// ══════════════════════════════════════════════
// 10. ACCORDION
// ══════════════════════════════════════════════
document.querySelectorAll('.accordion-trigger').forEach(trigger => {
    trigger.addEventListener('click', () => {
        const item = trigger.parentElement;
        const isOpen = item.classList.contains('open');

        // Close all siblings
        item.parentElement.querySelectorAll('.accordion-item').forEach(sibling => {
            sibling.classList.remove('open');
            sibling.querySelector('.accordion-trigger').setAttribute('aria-expanded', 'false');
        });

        if (!isOpen) {
            item.classList.add('open');
            trigger.setAttribute('aria-expanded', 'true');
        }
    });
});

// ══════════════════════════════════════════════
// 11. TIMELINE FILL (Proceso)
// ══════════════════════════════════════════════
const timelineFill = document.getElementById('timelineFill');
const tSteps = document.querySelectorAll('.t-step');

if (timelineFill && tSteps.length) {
    ScrollTrigger.create({
        trigger: '.timeline',
        start: 'top 60%',
        end: 'bottom 40%',
        scrub: 1,
        onUpdate: (self) => {
            const progress = self.progress;
            timelineFill.style.height = (progress * 100) + '%';

            tSteps.forEach((step, i) => {
                const threshold = (i + 1) / tSteps.length;
                if (progress >= threshold - 0.15) {
                    step.classList.add('active');
                } else {
                    step.classList.remove('active');
                }
            });
        }
    });

    // Stagger in the steps
    gsap.from('.t-step', {
        scrollTrigger: { trigger: '.timeline', start: 'top 70%' },
        x: -50, opacity: 0, duration: 1, stagger: 0.25, ease: "power3.out"
    });
}

// ══════════════════════════════════════════════
// 12. HORIZONTAL GALLERY PINNING + SKEW
// ══════════════════════════════════════════════
if (window.innerWidth > 768) {
    const galleryTrack = document.getElementById('galleryTrack');
    if (galleryTrack) {
        const getScrollAmount = () => -(galleryTrack.scrollWidth - window.innerWidth);

        const galleryTween = gsap.to(galleryTrack, {
            x: getScrollAmount,
            ease: "none"
        });

        ScrollTrigger.create({
            trigger: '.gallery-pin-wrapper',
            start: 'top top',
            end: () => `+=${-getScrollAmount()}`,
            pin: true,
            animation: galleryTween,
            scrub: 1.5,
            invalidateOnRefresh: true,
        });

        // Velocity-based skew distortion
        let currentSkew = 0;
        let skewTarget = 0;

        lenis.on('scroll', ({ velocity }) => {
            skewTarget = velocity * 0.15;
        });

        function updateSkew() {
            currentSkew += (skewTarget - currentSkew) * 0.1;
            skewTarget *= 0.95; // Decay
            galleryTrack.style.skewX = currentSkew + 'deg';
            requestAnimationFrame(updateSkew);
        }
        updateSkew();
    }
}

// ══════════════════════════════════════════════
// 13. CONTACT SECTION FADE-IN
// ══════════════════════════════════════════════
gsap.from('.contact-left', {
    scrollTrigger: { trigger: '.contact-section', start: 'top 65%' },
    x: -60, opacity: 0, filter: 'blur(10px)', duration: 1.2, ease: "power3.out"
});

gsap.from('.contact-right', {
    scrollTrigger: { trigger: '.contact-section', start: 'top 65%' },
    x: 60, opacity: 0, filter: 'blur(10px)', duration: 1.2, ease: "power3.out", delay: 0.2
});

// ══════════════════════════════════════════════
// 14. ABOUT + FAQ ANIMATIONS
// ══════════════════════════════════════════════
gsap.from('.about-col', {
    scrollTrigger: { trigger: '.about-section', start: 'top 70%' },
    y: 60, opacity: 0, duration: 1, stagger: 0.3, ease: "power3.out"
});

// ══════════════════════════════════════════════
// 15. SOCIAL PROOF REVEAL
// ══════════════════════════════════════════════
gsap.from('.social-proof', {
    scrollTrigger: { trigger: '.social-proof', start: 'top 90%' },
    opacity: 0, duration: 1.5, ease: "power2.out"
});
