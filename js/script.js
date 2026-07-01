(function () {
    'use strict';

    const $ = (s, r = document) => r.querySelector(s);
    const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isTouch = window.matchMedia('(hover: none)').matches;

    /* ============== Loader ============== */
    const loader = $('#loader');
    if (loader) {
        window.addEventListener('load', () => {
            setTimeout(() => {
                loader.classList.add('hidden');
                setTimeout(() => (loader.style.display = 'none'), 900);
            }, 1400);
        });
    }

    /* ============== Custom Cursor ============== */
    const cursorRing = $('#cursorRing');
    const cursorDot = $('#cursorDot');
    if (cursorRing && cursorDot && !isTouch) {
        let mx = 0, my = 0, rx = 0, ry = 0;
        document.addEventListener('mousemove', (e) => {
            mx = e.clientX; my = e.clientY;
            cursorDot.style.left = mx + 'px';
            cursorDot.style.top = my + 'px';
        });
        function tickCursor() {
            rx += (mx - rx) * 0.18;
            ry += (my - ry) * 0.18;
            cursorRing.style.left = rx + 'px';
            cursorRing.style.top = ry + 'px';
            requestAnimationFrame(tickCursor);
        }
        tickCursor();

        const hoverSel = 'a, button, .work-card, .skill-card, .phil-row, .contact-row, .cta-btn, .nav-link, .exp-tags span, .hero-chips span, .chips i';
        document.addEventListener('mouseover', (e) => {
            if (e.target.closest(hoverSel)) cursorRing.classList.add('hover');
        });
        document.addEventListener('mouseout', (e) => {
            if (e.target.closest(hoverSel)) cursorRing.classList.remove('hover');
        });
        document.addEventListener('mousedown', () => cursorRing.style.transform = 'translate(-50%,-50%) scale(0.85)');
        document.addEventListener('mouseup', () => cursorRing.style.transform = 'translate(-50%,-50%) scale(1)');
    }

    /* ============== Nav ============== */
    const nav = $('#nav');
    const burger = $('#navBurger');
    const navMain = $('#navMain');
    const navLinks = $$('.nav-link');

    const onScroll = () => {
        if (!nav) return;
        nav.classList.toggle('scrolled', window.scrollY > 40);
        updateActiveNav();
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    if (burger && navMain) {
        burger.addEventListener('click', () => {
            burger.classList.toggle('active');
            navMain.classList.toggle('open');
            document.body.style.overflow = navMain.classList.contains('open') ? 'hidden' : '';
        });
    }
    navLinks.forEach((l) => {
        l.addEventListener('click', () => {
            burger?.classList.remove('active');
            navMain?.classList.remove('open');
            document.body.style.overflow = '';
        });
    });

    function updateActiveNav() {
        const sections = $$('section[id]');
        const y = window.scrollY + 160;
        let currentId = '';
        sections.forEach((s) => {
            if (y >= s.offsetTop && y < s.offsetTop + s.offsetHeight) {
                currentId = s.getAttribute('id');
            }
        });
        navLinks.forEach((l) => {
            l.classList.toggle('active', l.getAttribute('href') === '#' + currentId);
        });
    }

    /* ============== Clock ============== */
    const clock = $('#clock');
    if (clock) {
        const tick = () => {
            const d = new Date();
            const hh = String(d.getHours()).padStart(2, '0');
            const mm = String(d.getMinutes()).padStart(2, '0');
            const ss = String(d.getSeconds()).padStart(2, '0');
            clock.textContent = `${hh}:${mm}:${ss}`;
        };
        tick();
        setInterval(tick, 1000);
    }

    /* ============== Hero title reveal ============== */
    if (!prefersReducedMotion) {
        const titleLines = $$('.hero-title .t-inner');
        const heroTitle = $('.hero-title');
        titleLines.forEach((el, i) => {
            setTimeout(() => {
                el.style.transform = 'translateY(0)';
                el.style.transition = 'transform 1.2s cubic-bezier(0.77,0,0.175,1)';
                if (heroTitle) heroTitle.classList.add('is-ready');
            }, 1600 + i * 220);
        });
    }

    /* ============== Reveal on scroll ============== */
    const revealEls = $$('.reveal-item');
    if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver((entries) => {
            entries.forEach((en, idx) => {
                if (en.isIntersecting) {
                    setTimeout(() => {
                        en.target.classList.add('in');
                    }, idx * 60);
                    io.unobserve(en.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
        revealEls.forEach((el) => io.observe(el));
    } else {
        revealEls.forEach((el) => el.classList.add('in'));
    }

    /* ============== Stat counter ============== */
    const stats = $$('.s-num');
    if ('IntersectionObserver' in window) {
        const cio = new IntersectionObserver((entries) => {
            entries.forEach((en) => {
                if (en.isIntersecting) {
                    animateCount(en.target);
                    cio.unobserve(en.target);
                }
            });
        }, { threshold: 0.4 });
        stats.forEach((s) => cio.observe(s));
    } else {
        stats.forEach(animateCount);
    }

    function animateCount(el) {
        const target = parseFloat(el.dataset.target);
        const isFloat = target % 1 !== 0;
        const duration = 1600;
        const start = performance.now();
        function step(now) {
            const p = Math.min((now - start) / duration, 1);
            const ease = 1 - Math.pow(1 - p, 3);
            const v = target * ease;
            el.textContent = isFloat ? v.toFixed(1) : Math.floor(v);
            if (p < 1) requestAnimationFrame(step);
            else el.textContent = isFloat ? target.toFixed(1) : target;
        }
        requestAnimationFrame(step);
    }

    /* ============== Parallax glow orbs ============== */
    if (!prefersReducedMotion && !isTouch) {
        const glows = [];
        for (let i = 1; i <= 4; i++) {
            const g = document.createElement('div');
            g.style.cssText = `position:fixed;border-radius:50%;pointer-events:none;z-index:-2;filter:blur(80px);opacity:0.22;background:radial-gradient(circle,#c9a24b,transparent 70%);`;
            const size = 320 + i * 60;
            g.style.width = size + 'px';
            g.style.height = size + 'px';
            document.body.appendChild(g);
            glows.push({ el: g, speed: 0.04 + i * 0.02, baseX: (15 + i * 20) + '%', baseY: (20 + i * 15) + '%' });
        }
        window.addEventListener('scroll', () => {
            const y = window.scrollY;
            glows.forEach((g, i) => {
                g.el.style.transform = `translate3d(0,${-y * g.speed}px,0)`;
                g.el.style.left = g.baseX;
                g.el.style.top = g.baseY;
            });
        }, { passive: true });
    }

    /* ============== Work card tilt + shimmer ============== */
    if (!prefersReducedMotion && !isTouch) {
        $$('.work-card').forEach((card) => {
            card.addEventListener('mousemove', (e) => {
                const r = card.getBoundingClientRect();
                const x = e.clientX - r.left;
                const y = e.clientY - r.top;
                const cx = r.width / 2;
                const cy = r.height / 2;
                const tx = ((y - cy) / cy) * -3;
                const ty = ((x - cx) / cx) * 3;
                card.style.transform = `translateY(-4px) perspective(1200px) rotateX(${tx}deg) rotateY(${ty}deg)`;
                const inner = card.querySelector('.work-cover');
                if (inner) {
                    inner.style.background = `radial-gradient(circle at ${x}px ${y}px, rgba(232,220,196,0.12), transparent 55%)`;
                }
            });
            card.addEventListener('mouseleave', () => {
                card.style.transform = '';
                const inner = card.querySelector('.work-cover');
                if (inner) inner.style.background = '';
            });
        });
    }

    /* ============== Skill cards radial spotlight ============== */
    if (!isTouch) {
        $$('.skill-card, .phil-row, .manifesto, .edu-card, .self-card').forEach((card) => {
            card.addEventListener('mousemove', (e) => {
                const r = card.getBoundingClientRect();
                const x = e.clientX - r.left;
                const y = e.clientY - r.top;
                card.style.setProperty('--mx', x + 'px');
                card.style.setProperty('--my', y + 'px');
            });
        });
    }

    /* ============== Smooth anchor scroll ============== */
    $$('a[href^="#"]').forEach((a) => {
        a.addEventListener('click', (e) => {
            const id = a.getAttribute('href');
            if (!id || id.length < 2) return;
            const target = document.querySelector(id);
            if (target) {
                e.preventDefault();
                const top = target.getBoundingClientRect().top + window.scrollY - 80;
                window.scrollTo({ top, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
            }
        });
    });

    /* ============== Hero parallax on mouse ============== */
    if (!prefersReducedMotion && !isTouch) {
        const hero = $('.hero');
        if (hero) {
            hero.addEventListener('mousemove', (e) => {
                const w = window.innerWidth;
                const h = window.innerHeight;
                const x = (e.clientX / w - 0.5);
                const y = (e.clientY / h - 0.5);
                const title = $('.hero-title');
                if (title) {
                    title.style.transform = `translate(${x * -14}px, ${y * -10}px)`;
                    title.style.transition = 'transform 0.6s cubic-bezier(0.77,0,0.175,1)';
                }
            });
            hero.addEventListener('mouseleave', () => {
                const title = $('.hero-title');
                if (title) title.style.transform = '';
            });
        }
    }

    /* ============== Letter-by-letter hover for title ============== */
    const heroTitle = $('.hero-title');
    if (heroTitle && !isTouch) {
        heroTitle.querySelectorAll('.line').forEach((line) => {
            const text = line.querySelector('.t-inner');
            if (!text) return;
            const original = text.textContent;
            text.dataset.text = original;
        });
    }

    /* ============== Marquee pause on hover ============== */
    $$('.hero-marquee, .tool-marquee').forEach((m) => {
        m.addEventListener('mouseenter', () => {
            const track = m.querySelector('.tm-track') || m.querySelector('span');
            if (track) track.style.animationPlayState = 'paused';
        });
        m.addEventListener('mouseleave', () => {
            const track = m.querySelector('.tm-track') || m.querySelector('span');
            if (track) track.style.animationPlayState = 'running';
        });
    });

    /* ============== Footer back-to-top ============== */
    const toTop = $('.f-col a[href="#hero"]');
    if (toTop) {
        toTop.addEventListener('click', (e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    /* ============== Magnetic buttons ============== */
    if (!prefersReducedMotion && !isTouch) {
        $$('.cta-btn, .contact-row').forEach((btn) => {
            btn.addEventListener('mousemove', (e) => {
                const r = btn.getBoundingClientRect();
                const x = e.clientX - r.left - r.width / 2;
                const y = e.clientY - r.top - r.height / 2;
                btn.style.transform = `translate(${x * 0.15}px, ${y * 0.25}px)`;
            });
            btn.addEventListener('mouseleave', () => {
                btn.style.transform = '';
            });
        });
    }

    /* ============== Section progress indicator ============== */
    const sections = $$('section[id]');
    const bar = document.createElement('div');
    bar.style.cssText = 'position:fixed;top:0;left:0;height:2px;width:0;background:linear-gradient(90deg,#c9a24b,#f7d797);z-index:9997;transition:width 0.15s linear;';
    document.body.appendChild(bar);
    window.addEventListener('scroll', () => {
        const h = document.documentElement;
        const total = h.scrollHeight - h.clientHeight;
        const pct = total > 0 ? (h.scrollTop / total) * 100 : 0;
        bar.style.width = pct + '%';
    }, { passive: true });

    /* ============== Back To Top ============== */
    const backTop = $('#backTop');
    if (backTop) {
        const toggle = () => {
            if (window.scrollY > 400) backTop.classList.add('show');
            else backTop.classList.remove('show');
        };
        window.addEventListener('scroll', toggle, { passive: true });
        toggle();
        backTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    /* ============== Language Toggle ============== */
    const langSwitch = $('#langSwitch');
    if (langSwitch) {
        const applyLang = (lang) => {
            document.documentElement.setAttribute('lang', lang);
            const btnText = langSwitch.querySelector('.lang-text');
            if (btnText) btnText.textContent = lang === 'en' ? 'EN' : '中';
            langSwitch.classList.toggle('is-en', lang === 'en');

            document.querySelectorAll('[data-en], [data-zh]').forEach(el => {
                const en = el.getAttribute('data-en');
                const zh = el.getAttribute('data-zh');
                if (lang === 'en') {
                    if (en !== null) {
                        if (en === '') {
                            el.style.display = 'none';
                        } else {
                            el.style.display = '';
                            el.innerHTML = en;
                        }
                    }
                } else {
                    if (en !== null && en === '') {
                        el.style.display = '';
                    }
                    if (zh !== null) {
                        el.innerHTML = zh;
                    } else if (el.hasAttribute('data-en')) {
                        const original = el.getAttribute('data-original');
                        if (original !== null) el.innerHTML = original;
                    }
                }
            });

            document.querySelectorAll('[data-hide-zh], [data-hide-en]').forEach(el => {
                if (lang === 'en') {
                    if (el.hasAttribute('data-hide-en')) el.style.display = 'none';
                    else el.style.display = '';
                } else {
                    if (el.hasAttribute('data-hide-zh')) el.style.display = 'none';
                    else el.style.display = '';
                }
            });
        };

        let currentLang = (document.documentElement.getAttribute('lang') || 'zh').toLowerCase();
        if (currentLang.startsWith('zh')) currentLang = 'zh';
        applyLang(currentLang);

        langSwitch.addEventListener('click', () => {
            currentLang = currentLang === 'zh' ? 'en' : 'zh';
            applyLang(currentLang);
        });
    }

})();
