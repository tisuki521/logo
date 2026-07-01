(function () {
    'use strict';

    const loader = document.querySelector('.loader');
    if (loader) {
        window.addEventListener('load', () => {
            setTimeout(() => loader.classList.add('hidden'), 600);
        });
    }

    const gallery = document.querySelector('.detail-gallery');
    const counter = document.querySelector('.counter b');
    const shots = document.querySelectorAll('.shot');

    if (gallery && counter && shots.length) {
        const updateCounter = () => {
            const h = gallery.getBoundingClientRect();
            let activeIndex = 0;
            shots.forEach((s, i) => {
                const r = s.getBoundingClientRect();
                const gh = gallery.getBoundingClientRect();
                const offset = r.top - gh.top - gh.height / 2;
                if (offset < 0) activeIndex = i;
            });
            counter.textContent = String(activeIndex + 1).padStart(2, '0');
        };
        gallery.addEventListener('scroll', updateCounter, { passive: true });
        updateCounter();
    }

    const backBtn = document.querySelector('.back-btn');
    if (backBtn) {
        backBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if (document.referrer) {
                history.back();
            } else {
                window.open('index.html', '_blank');
            }
        });
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!prefersReducedMotion && gallery) {
        const shotsEls = document.querySelectorAll('.shot');
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((en) => {
                if (en.isIntersecting) {
                    en.target.style.opacity = '1';
                    en.target.style.transform = 'translateY(0)';
                }
            });
        }, { threshold: 0.1 });
        shotsEls.forEach((s) => {
            s.style.opacity = '0';
            s.style.transform = 'translateY(30px)';
            s.style.transition = 'opacity 0.8s ease, transform 0.8s cubic-bezier(0.77,0,0.175,1)';
            observer.observe(s);
        });
    }

    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') history.back();
    });

})();
