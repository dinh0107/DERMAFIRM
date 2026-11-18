const HEADER_SCROLL_OFFSET = 1;
const ANIMATION_DURATION = 0.8;
const ANIMATION_EASE = 'power2.out';
const STEP_DURATION_MIN = 1.6;
const STEP_DURATION_MAX = 6;
const STEP_DURATION_PER_VH = 1.6;
const STEP_EASE = 'sine.out';
const SECTION_SETTLE = 0.12;
const SECTION_SNAP_GAP = 8;
const WHEEL_UNLOCK_IDLE = 160;
const TRACKPAD_UNLOCK_IDLE = 220;
const WHEEL_NOISE_DELTA = 2;
const SWIPE_THRESHOLD = 40;
const DESKTOP_QUERY = '(min-width: 992px)';
const SCROLL_KEYS = { ArrowDown: 1, PageDown: 1, ' ': 1, ArrowUp: -1, PageUp: -1 };
const FORMULA_TITLE_SHIFT = -16.944;
const FORMULA_BOTTLE_SHIFT = { x: -26.75, y: -3.264 };
const FORMULA_LIST_OFFSET = 19.028;
const FORMULA_ITEM_GAP = 8;
const PRODUCTS_PIN_SCREENS = 2;
const PIN_EXIT_SCREENS = 0.25;
const PRODUCTS_GRID_COLS = 16;
const PRODUCTS_GRID_ROWS = 10;

const remToPx = (rem) => rem * parseFloat(getComputedStyle(document.documentElement).fontSize);

if (history.scrollRestoration) history.scrollRestoration = 'manual';
window.scrollTo(0, 0);

function initLenis() {
    const lenis = new Lenis();
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(500, 33);
    return lenis;
}

function initHeader(lenis) {
    const $header = $('.header');
    const $lang = $('#langSelector');

    const syncScrolled = () => {
        $header.toggleClass('header--scrolled', lenis.scroll > HEADER_SCROLL_OFFSET);
    };

    lenis.on('scroll', syncScrolled);
    syncScrolled();

    $('#langToggle').on('click', (event) => {
        event.stopPropagation();
        $('#searchDrawer').removeClass('search-drawer--open').attr('aria-hidden', true);
        $lang.toggleClass('header__lang--open');
    });

    $lang.on('click', '.header__lang-item', function (event) {
        event.preventDefault();
        event.stopPropagation();
        const $item = $(this);
        $lang.find('.header__lang-item').removeClass('header__lang-item--active');
        $item.addClass('header__lang-item--active');
        $lang.find('.header__lang-current').text($item.data('label'));
        $lang.removeClass('header__lang--open');
    });

    $(document).on('click', () => $lang.removeClass('header__lang--open'));
}

function initSearch() {
    const $drawer = $('#searchDrawer');
    const $input = $drawer.find('.search-drawer__input');

    const close = () => {
        $drawer.removeClass('search-drawer--open').attr('aria-hidden', true);
    };

    $('#searchToggle').on('click', (event) => {
        event.preventDefault();
        event.stopPropagation();
        $('#langSelector').removeClass('header__lang--open');
        const open = !$drawer.hasClass('search-drawer--open');
        $drawer.toggleClass('search-drawer--open', open).attr('aria-hidden', !open);
        if (open) $input.trigger('focus');
    });

    $('#searchClose').on('click', (event) => {
        event.preventDefault();
        close();
    });

    $drawer.on('click', (event) => event.stopPropagation());

    $drawer.on('click', '.search-drawer__popular-tag', function (event) {
        event.preventDefault();
        $input.val($(this).text()).trigger('focus');
    });

    $(document).on('click', close);
    $(document).on('keydown', (event) => {
        if (event.key === 'Escape') close();
    });
}

function initCart(lenis) {
    const $drawer = $('#cartDrawer');
    const $badge = $('.header__cart-badge');
    const $count = $drawer.find('.cart-drawer__count');
    const $checkoutCount = $drawer.find('.cart-drawer__checkout-count');
    const $total = $drawer.find('.cart-drawer__total-value');
    const $selectAll = $('#cartSelectAll');
    const formatMoney = (value) => `${value.toLocaleString('vi-VN')}VNĐ`;
    const formatQty = (value) => String(value).padStart(2, '0');

    const syncSummary = () => {
        const $items = $drawer.find('.cart-item');
        let selected = 0;
        let total = 0;
        $items.each((_, item) => {
            const $item = $(item);
            const qty = Number($item.find('.cart-item__qty-value').text()) || 0;
            const checked = $item.find('.cart-item__check').prop('checked');
            if (checked) {
                selected += qty;
                total += qty * (Number($item.data('price')) || 0);
            }
        });
        $count.text(selected);
        $checkoutCount.text(selected);
        $badge.text(selected);
        $total.text(formatMoney(total));
        $selectAll.prop('checked', $items.length > 0 && $items.find('.cart-item__check:checked').length === $items.length);
    };

    const toggleCart = (open) => {
        $drawer.toggleClass('cart-drawer--open', open).attr('aria-hidden', !open);
        if (open) {
            lenis.stop();
        } else {
            lenis.start();
        }
    };

    $('#cartToggle').on('click', () => toggleCart(true));
    $('#cartClose, #cartBackdrop').on('click', () => toggleCart(false));
    $(document).on('keydown', (event) => {
        if (event.key === 'Escape' && $drawer.hasClass('cart-drawer--open')) toggleCart(false);
    });

    $selectAll.on('change', function () {
        $drawer.find('.cart-item__check').prop('checked', this.checked);
        syncSummary();
    });

    $drawer.on('change', '.cart-item__check', syncSummary);

    $drawer.on('click', '.cart-item__qty-btn', function (event) {
        event.preventDefault();
        const $item = $(this).closest('.cart-item');
        const $value = $item.find('.cart-item__qty-value');
        const next = Math.max(1, (Number($value.text()) || 1) + Number($(this).data('qty')));
        $value.text(formatQty(next));
        syncSummary();
    });

    $drawer.on('click', '.cart-item__remove', function (event) {
        event.preventDefault();
        $(this).closest('.cart-item').remove();
        syncSummary();
    });

    $('#cartClearAll').on('click', (event) => {
        event.preventDefault();
        $drawer.find('.cart-item').remove();
        syncSummary();
    });

    syncSummary();
}

function initMegamenu(lenis) {
    const $menu = $('#megamenu');
    const $toggle = $('#menuToggle');
    const $preview = $('#menuPreview');
    const $imgLinks = $menu.find('[data-img]');
    const defaultSrc = $preview.attr('src');

    let previewToken = 0;

    const setPreview = (src) => {
        if ($preview.attr('src') === src && Number(gsap.getProperty($preview[0], 'opacity')) > 0.95) return;
        const token = ++previewToken;
        gsap.killTweensOf($preview);
        gsap.to($preview, {
            autoAlpha: 0,
            duration: 0.2,
            ease: 'power1.out',
            overwrite: true,
            onComplete: () => {
                if (token !== previewToken) return;
                $preview.attr('src', src);
                gsap.to($preview, { autoAlpha: 1, duration: 0.4, ease: 'power2.out', overwrite: true });
            }
        });
    };

    const toggleMenu = (open) => {
        $menu.toggleClass('megamenu--open', open).attr('aria-hidden', !open);
        if (open) {
            lenis.stop();
        } else {
            lenis.start();
            setPreview(defaultSrc);
        }
    };

    $toggle.one('click', () => $imgLinks.each((_, link) => { new Image().src = link.dataset.img; }));
    $toggle.on('click', () => toggleMenu(true));
    $('#menuClose').on('click', () => toggleMenu(false));
    $(document).on('keydown', (event) => {
        if (event.key === 'Escape') toggleMenu(false);
    });

    $imgLinks.on('mouseenter', function () {
        setPreview($(this).data('img'));
    });
    $menu.find('.megamenu__list').on('mouseleave', () => setPreview(defaultSrc));
}

function initBanner(scrollStep) {
    const $banner = $('.banner');
    const $title = $banner.find('.banner__title');
    const $scroll = $banner.find('.banner__scroll');

    gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({ paused: true })
            .from($title, { y: 24, autoAlpha: 0, duration: ANIMATION_DURATION, ease: ANIMATION_EASE })
            .from($scroll, { yPercent: -50, autoAlpha: 0, duration: ANIMATION_DURATION, ease: ANIMATION_EASE }, '-=0.4')
            .to($scroll.find('i'), { yPercent: 15, duration: ANIMATION_DURATION, ease: 'sine.inOut', repeat: -1, yoyo: true });

        ScrollTrigger.create({
            trigger: $banner[0],
            start: 'top center',
            end: 'bottom center',
            onEnter: () => tl.play(),
            onEnterBack: () => tl.play()
        });
    });

    $scroll.on('click', () => scrollStep(1));
}

function initFormula() {
    const $formula = $('.formula');
    const $list = $formula.find('.formula__list');
    const $items = $formula.find('.formula__item');

    gsap.matchMedia().add(DESKTOP_QUERY, () => {
        const nodes = $items.toArray();
        const setters = nodes.map((node) => ({
            y: gsap.quickSetter(node, 'y', 'px'),
            opacity: gsap.quickSetter(node, 'opacity')
        }));
        let dist = 0;
        let tl;

        const measure = () => {
            dist = ($list[0].offsetHeight || 0) + remToPx(FORMULA_ITEM_GAP);
        };

        const placeItems = (time) => {
            const last = nodes.length - 1;
            let index = 0;
            let progress = 1;

            for (let i = 0; i < last; i += 1) {
                const start = tl.labels[`item-${i}`];
                const end = tl.labels[`item-${i + 1}`];
                if (time < start) break;
                if (time >= end) {
                    index = i + 1;
                    continue;
                }
                index = i;
                progress = (time - start) / (end - start);
                break;
            }

            setters.forEach((set, item) => {
                if (progress < 1 && item === index) {
                    set.y(-dist * progress);
                    set.opacity(1 - progress);
                } else if (progress < 1 && item === index + 1) {
                    set.y(dist * (1 - progress));
                    set.opacity(progress);
                } else if (item === index) {
                    set.y(0);
                    set.opacity(1);
                } else if (item < index) {
                    set.y(-dist);
                    set.opacity(0);
                } else {
                    set.y(dist);
                    set.opacity(0);
                }
            });
        };

        gsap.set(nodes, { force3D: true });

        tl = gsap.timeline({
            defaults: { ease: 'none', duration: 1 },
            scrollTrigger: {
                trigger: $formula[0],
                start: 'top top',
                end: () => `+=${window.innerHeight * (nodes.length + PIN_EXIT_SCREENS)}`,
                pin: true,
                scrub: true,
                anticipatePin: 1,
                invalidateOnRefresh: true,
                refreshPriority: 1,
                onRefresh: measure,
                onUpdate: (self) => placeItems(self.progress * tl.duration())
            }
        });

        tl.addLabel('intro')
            .to($formula.find('.formula__title'), { y: () => remToPx(FORMULA_TITLE_SHIFT) })
            .to($formula.find('.formula__bottle'), {
                x: () => remToPx(FORMULA_BOTTLE_SHIFT.x),
                y: () => remToPx(FORMULA_BOTTLE_SHIFT.y)
            }, '<')
            .fromTo($list, { y: () => remToPx(FORMULA_LIST_OFFSET), opacity: 0 }, { y: 0, opacity: 1 }, '<');

        tl.addLabel('item-0');
        nodes.slice(0, -1).forEach((_, index) => {
            tl.to({}, { duration: 1 }).addLabel(`item-${index + 1}`);
        });
        tl.to({}, { duration: PIN_EXIT_SCREENS }).addLabel('exit');
        measure();
        placeItems(0);

        $formula.data('scrollPoints', () => (
            ['intro', ...nodes.map((_, index) => `item-${index}`)]
                .map((label) => tl.scrollTrigger.labelToScroll(label))
        ));
        return () => {
            $formula.removeData('scrollPoints');
            gsap.set(nodes, { clearProps: 'transform,opacity' });
        };
    });
}

function buildProductsGrid($coil) {
    const cols = PRODUCTS_GRID_COLS;
    const rows = PRODUCTS_GRID_ROWS;
    const cells = [];

    $coil.empty();
    $coil.css({
        gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
        gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`
    });

    for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
            const cell = document.createElement('span');
            cell.className = 'products__coil-cell';
            $coil[0].appendChild(cell);
            cells.push(cell);
        }
    }

    gsap.set(cells, {
        autoAlpha: 1,
        scale: 1,
        transformOrigin: '50% 50%',
        force3D: true
    });

    return cells;
}

function initProducts(scrollStep) {
    const $products = $('.products');
    const $intro = $products.find('.products__intro');
    const $titleMain = $products.find('.products__title-main');
    const $titleMuted = $products.find('.products__title-muted');
    const $lines = $products.find('.products__lines');
    const $coil = $products.find('.products__coil');
    const $reveal = $products.find('.products__reveal');
    const $bar = $reveal.find('.line__bar');
    const $spots = $reveal.find('.line__spot');
    const $scroll = $products.find('.products__scroll');

    gsap.matchMedia().add(`${DESKTOP_QUERY} and (prefers-reduced-motion: no-preference)`, () => {
        const cells = buildProductsGrid($coil);

        gsap.set($bar, { y: 32, autoAlpha: 0 });
        gsap.set($spots, { y: 20, autoAlpha: 0 });
        gsap.set([$titleMain, $titleMuted, $scroll], { force3D: true });

        const tl = gsap.timeline({
            defaults: { ease: 'none', force3D: true },
            scrollTrigger: {
                trigger: $products[0],
                start: 'top top',
                end: () => `+=${window.innerHeight * (PRODUCTS_PIN_SCREENS + PIN_EXIT_SCREENS)}`,
                pin: true,
                scrub: true,
                anticipatePin: 0,
                invalidateOnRefresh: true,
                refreshPriority: 1
            }
        });

        tl.from($titleMain, { y: 24, autoAlpha: 0, duration: 0.35 }, 0)
            .from($titleMuted, { y: 24, autoAlpha: 0, duration: 0.35 }, 0.04)
            .from($scroll, { y: 12, autoAlpha: 0, duration: 0.3 }, 0.06)
            .from($lines, { autoAlpha: 0, duration: 0.35 }, 0)
            .addLabel('intro')
            .to($scroll, { autoAlpha: 0, duration: 0.4 })
            .to($titleMain, { xPercent: -45, autoAlpha: 0, duration: 1 })
            .to($titleMuted, { xPercent: 45, autoAlpha: 0, duration: 1 }, '<')
            .to($lines, { autoAlpha: 0, duration: 1 }, '<')
            .to(cells, {
                autoAlpha: 0,
                scale: 0.72,
                duration: 0.35,
                stagger: {
                    amount: 0.9,
                    grid: [PRODUCTS_GRID_ROWS, PRODUCTS_GRID_COLS],
                    from: 'center',
                    axis: null
                }
            }, '<0.2')
            .to($spots, { y: 0, autoAlpha: 1, duration: 0.8, ease: 'power2.out', stagger: 0.05 }, '<0.35')
            .to($bar, { y: 0, autoAlpha: 1, duration: 0.9, ease: 'power2.out' }, '<0.1')
            .addLabel('reveal')
            .to({ value: 0 }, { value: 1, duration: PIN_EXIT_SCREENS })
            .addLabel('exit');

        $products.data('scrollPoints', () => (
            ['intro', 'reveal'].map((label) => tl.scrollTrigger.labelToScroll(label))
        ));
        return () => {
            $products.removeData('scrollPoints');
            $coil.empty().css({ gridTemplateColumns: '', gridTemplateRows: '' });
            gsap.set([$coil, $bar, $spots, $intro, $titleMain, $titleMuted, $lines, $scroll], { clearProps: 'all' });
        };
    });

    $scroll.on('click', () => scrollStep(1));
}

function initLine() {
    $('.line').each((_, section) => {
        $(section).data('scrollPoints', () => {
            const start = getSectionStart(section);
            const extra = Math.round(section.offsetHeight - window.innerHeight);
            if (extra <= SECTION_SNAP_GAP) return [start];
            return [start, start + extra];
        });
    });

    gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        $('.line').each((_, section) => {
            const $section = $(section);
            const $bar = $section.find('.line__bar');
            const $spots = $section.find('.line__spot');

            gsap.timeline({
                scrollTrigger: {
                    trigger: section,
                    start: 'top 75%',
                    toggleActions: 'play none none none',
                    invalidateOnRefresh: true
                }
            })
                .from($bar, { y: 32, autoAlpha: 0, duration: ANIMATION_DURATION, ease: ANIMATION_EASE })
                .from($spots, {
                    scale: 0.5,
                    autoAlpha: 0,
                    stagger: 0.06,
                    duration: ANIMATION_DURATION,
                    ease: ANIMATION_EASE
                }, '-=0.4');
        });
    });
}

function initLab() {
    const $cta = $('.lab__cta');

    gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        gsap.timeline({
            scrollTrigger: {
                trigger: '.lab',
                start: 'top 75%',
                toggleActions: 'play none none none',
                invalidateOnRefresh: true
            }
        }).from($cta, { y: 24, autoAlpha: 0, duration: ANIMATION_DURATION, ease: ANIMATION_EASE });
    });
}

function initNews() {
    const $news = $('.news');
    const $head = $news.find('.news__head');
    const $feature = $news.find('.news-feature');
    const $items = $news.find('.news-item');

    gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        gsap.timeline({
            scrollTrigger: {
                trigger: $news[0],
                start: 'top 75%',
                toggleActions: 'play none none none',
                invalidateOnRefresh: true
            }
        })
            .from($head, { y: 24, autoAlpha: 0, duration: ANIMATION_DURATION, ease: ANIMATION_EASE })
            .from($feature, { y: 32, autoAlpha: 0, duration: ANIMATION_DURATION, ease: ANIMATION_EASE }, '-=0.45')
            .from($items, {
                y: 24,
                autoAlpha: 0,
                stagger: 0.1,
                duration: ANIMATION_DURATION,
                ease: ANIMATION_EASE
            }, '-=0.5');
    });
}

function initJourney() {
    const $journey = $('.journey');
    const $track = $journey.find('.journey__track');
    const $prev = $journey.find('.journey__nav-btn--prev');
    const $next = $journey.find('.journey__nav-btn--next');
    const $head = $journey.find('.journey__title, .journey__nav');

    const syncNav = (event) => {
        const index = event.item.index;
        const visible = event.page.size;
        const total = event.item.count;
        $prev.toggleClass('is-disabled', index <= 0);
        $next.toggleClass('is-disabled', index + visible >= total);
    };

    $track.owlCarousel({
        items: 3,
        margin: remToPx(2.222),
        loop: false,
        nav: false,
        dots: false,
        mouseDrag: true,
        touchDrag: true,
        smartSpeed: 450,
        responsive: {
            0: { items: 1 },
            768: { items: 2 },
            992: { items: 3 }
        },
        onInitialized: syncNav,
        onChanged: syncNav,
        onResized: () => ScrollTrigger.refresh()
    });

    $prev.on('click', () => $track.trigger('prev.owl.carousel'));
    $next.on('click', () => $track.trigger('next.owl.carousel'));

    gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        const $steps = $journey.find('.journey-step');

        gsap.timeline({
            scrollTrigger: {
                trigger: $journey[0],
                start: 'top 75%',
                toggleActions: 'play none none none',
                invalidateOnRefresh: true
            }
        })
            .from($head, { y: 24, autoAlpha: 0, duration: ANIMATION_DURATION, ease: ANIMATION_EASE })
            .from($steps, {
                y: 32,
                autoAlpha: 0,
                stagger: 0.12,
                duration: ANIMATION_DURATION,
                ease: ANIMATION_EASE
            }, '-=0.4');
    });
}

function getSectionStart(section) {
    const pin = ScrollTrigger.getAll().find((trigger) => trigger.trigger === section && trigger.pin);
    if (pin) return pin.start;
    return section.getBoundingClientRect().top + window.scrollY;
}

function initSectionScroll(lenis) {
    let locked = false;
    let wheelArmedAt = 0;
    let usingTrackpad = false;
    let touchStartY = 0;
    let failSafeTimer = 0;
    const sections = $('.scroll-section').toArray();

    const getPoints = () => {
        const points = sections.flatMap((section) => {
            const getInnerPoints = $(section).data('scrollPoints');
            return getInnerPoints ? getInnerPoints() : [getSectionStart(section)];
        });
        const footer = document.querySelector('.footer');
        if (footer) {
            points.push(footer.getBoundingClientRect().top + window.scrollY);
        }
        return [...new Set(points.map(Math.round))].sort((a, b) => a - b);
    };

    const nearestPoint = (value, points) => points.reduce((best, point) => (
        Math.abs(point - value) < Math.abs(best - value) ? point : best
    ));

    const unlock = () => {
        locked = false;
        clearTimeout(failSafeTimer);
        wheelArmedAt = performance.now() + (usingTrackpad ? TRACKPAD_UNLOCK_IDLE : WHEEL_UNLOCK_IDLE);
    };

    const stepDuration = (from, to) => {
        const viewports = Math.abs(to - from) / window.innerHeight;
        return Math.min(
            STEP_DURATION_MAX,
            Math.max(STEP_DURATION_MIN, viewports * STEP_DURATION_PER_VH)
        );
    };

    const productsPin = () => ScrollTrigger.getAll().find((trigger) => (
        trigger.pin && trigger.trigger && trigger.trigger.classList.contains('products')
    ));

    const inProducts = (y, pin) => Boolean(
        pin
        && y >= pin.start - SECTION_SNAP_GAP
        && y <= pin.end + SECTION_SNAP_GAP
    );

    const goTo = (target, direction) => {
        const pin = productsPin();
        const onProducts = inProducts(lenis.scroll, pin);
        const toProducts = inProducts(target, pin);
        const soften = direction < 0 && toProducts;
        const leavingProducts = direction > 0 && onProducts && !toProducts;
        const destination = target;
        const duration = soften
            ? Math.min(STEP_DURATION_MAX, Math.max(3.6, stepDuration(lenis.scroll, destination)))
            : leavingProducts
                ? Math.min(STEP_DURATION_MAX, Math.max(2.4, stepDuration(lenis.scroll, destination)))
                : stepDuration(lenis.scroll, destination);
        const state = { y: lenis.scroll };
        lenis.stop();
        gsap.killTweensOf(state);
        gsap.to(state, {
            y: destination,
            duration,
            ease: soften ? 'sine.inOut' : STEP_EASE,
            overwrite: true,
            onUpdate: () => {
                lenis.setScroll(state.y);
                ScrollTrigger.update();
            },
            onComplete: () => {
                clearTimeout(failSafeTimer);
                lenis.setScroll(destination);
                ScrollTrigger.update();
                lenis.start();
                failSafeTimer = setTimeout(unlock, SECTION_SETTLE * 1000);
            }
        });
        failSafeTimer = setTimeout(() => {
            if (!locked) return;
            gsap.killTweensOf(state);
            lenis.setScroll(destination);
            ScrollTrigger.update();
            lenis.start();
            unlock();
        }, (duration + 0.8) * 1000);
    };

    const scrollStep = (direction) => {
        if (locked) return;
        const points = getPoints();
        if (!points.length) return;

        const current = lenis.scroll;
        const anchor = nearestPoint(current, points);
        const from = Math.abs(anchor - current) <= SECTION_SNAP_GAP ? anchor : current;
        const target = direction > 0
            ? points.find((point) => point > from + SECTION_SNAP_GAP)
            : [...points].reverse().find((point) => point < from - SECTION_SNAP_GAP);
        if (target === undefined) return;

        locked = true;
        clearTimeout(failSafeTimer);
        goTo(target, direction);
    };

    scrollStep.isMoving = () => locked;

    scrollStep.settle = () => {
        if (locked || !window.matchMedia(DESKTOP_QUERY).matches) return;
        const points = getPoints();
        if (!points.length) return;
        const current = window.scrollY;
        const target = nearestPoint(current, points);
        if (Math.abs(target - current) <= SECTION_SNAP_GAP) return;
        lenis.scrollTo(target, { immediate: true, force: true });
    };

    const onWheel = (event) => {
        if (locked) {
            event.preventDefault();
            return;
        }
        event.preventDefault();
        if (!event.deltaY || Math.abs(event.deltaY) < WHEEL_NOISE_DELTA) return;

        const now = performance.now();
        usingTrackpad = event.deltaMode === 0 && Math.abs(event.deltaY) < 50;
        if (now < wheelArmedAt) return;

        scrollStep(Math.sign(event.deltaY));
    };

    const onKeydown = (event) => {
        const direction = SCROLL_KEYS[event.key];
        if (!direction || locked || $(event.target).is('input, textarea')) return;
        event.preventDefault();
        scrollStep(direction);
    };

    const onTouchStart = (event) => {
        touchStartY = event.touches[0].clientY;
    };

    const onTouchMove = (event) => {
        if (locked) event.preventDefault();
    };

    const onTouchEnd = (event) => {
        if (locked) return;
        const distance = touchStartY - event.changedTouches[0].clientY;
        if (Math.abs(distance) > SWIPE_THRESHOLD) scrollStep(Math.sign(distance));
    };

    gsap.matchMedia().add(DESKTOP_QUERY, () => {
        lenis.options.smoothWheel = false;
        window.addEventListener('wheel', onWheel, { passive: false });
        window.addEventListener('touchstart', onTouchStart, { passive: true });
        window.addEventListener('touchmove', onTouchMove, { passive: false });
        window.addEventListener('touchend', onTouchEnd);
        $(document).on('keydown', onKeydown);

        return () => {
            clearTimeout(failSafeTimer);
            lenis.options.smoothWheel = true;
            window.removeEventListener('wheel', onWheel);
            window.removeEventListener('touchstart', onTouchStart);
            window.removeEventListener('touchmove', onTouchMove);
            window.removeEventListener('touchend', onTouchEnd);
            $(document).off('keydown', onKeydown);
        };
    });

    return scrollStep;
}

$(function () {
    $('.search-drawer__form, .footer__form').on('submit', (event) => event.preventDefault());
    gsap.registerPlugin(ScrollTrigger);
    window.scrollTo(0, 0);
    const lenis = initLenis();
    lenis.scrollTo(0, { immediate: true, force: true });
    initHeader(lenis);
    initSearch();
    initCart(lenis);
    initMegamenu(lenis);
    initFormula();
    const scrollStep = initSectionScroll(lenis);
    initBanner(scrollStep);
    initProducts(scrollStep);
    initLine();
    initLab();
    initJourney();
    initNews();

    let refreshTimer;
    let booting = true;
    const resetTop = () => {
        window.scrollTo(0, 0);
        lenis.scrollTo(0, { immediate: true, force: true });
        ScrollTrigger.update();
    };
    const refreshScroll = () => {
        clearTimeout(refreshTimer);
        refreshTimer = setTimeout(() => {
            if (scrollStep.isMoving()) {
                refreshScroll();
                return;
            }
            ScrollTrigger.refresh();
            if (booting) resetTop();
            else scrollStep.settle();
        }, 200);
    };
    $(window).on('load', () => {
        ScrollTrigger.refresh();
        resetTop();
        booting = false;
    });
    window.addEventListener('pageshow', () => {
        if (!booting) return;
        resetTop();
    });
    $('main img, main video').on('load', refreshScroll);
    ScrollTrigger.refresh();
    resetTop();
});
    