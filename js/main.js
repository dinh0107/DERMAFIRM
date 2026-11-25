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
const FORMULA_BOTTLE_SHIFT = { x: -26.75, y: -3.264 };
const FORMULA_LIST_OFFSET = 19.028;
const FORMULA_ITEM_GAP = 8;
const PRODUCTS_PIN_SCREENS = 2;
const PIN_EXIT_SCREENS = 0.25;
const PRODUCTS_GRID_COLS = 16;
const PRODUCTS_GRID_ROWS = 10;
const DIRECTION_ENTER = 4;
const LOGO_SHIFT = 13.75;
const LOGO_SPEED = 80;
const VOICE_SPEED = 50;
const MEGAMENU_LEAVE_MS = 400;
const MEGAMENU_AIM_MS = 480;

const remToPx = (rem) => rem * parseFloat(getComputedStyle(document.documentElement).fontSize);

function initLenis() {
    const lenis = new Lenis();
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(500, 33);
    return lenis;
}

function initHeader(lenis) {
    const lockHeader = $('.partners, .press').length > 0;
    const syncScrolled = () => {
        $('.header').toggleClass('header--scrolled', lockHeader || lenis.scroll > HEADER_SCROLL_OFFSET);
    };

    lenis.on('scroll', syncScrolled);
    $(document).on('header:ready', syncScrolled);
    syncScrolled();

    $(document).on('click', '#langToggle', (event) => {
        event.preventDefault();
        $('#searchDrawer').removeClass('search-drawer--open').attr('aria-hidden', true);
        $('#langSelector').toggleClass('header__lang--open');
    });

    $(document).on('click', '.header__lang-item', function (event) {
        event.preventDefault();
        const $lang = $('#langSelector');
        const $item = $(this);
        $lang.find('.header__lang-item').removeClass('header__lang-item--active');
        $item.addClass('header__lang-item--active');
        $lang.find('.header__lang-current').text($item.data('label'));
        $lang.removeClass('header__lang--open');
    });

    $(document).on('click', (event) => {
        if ($(event.target).closest('#langSelector').length) return;
        $('#langSelector').removeClass('header__lang--open');
    });
}

function initSearch() {
    const close = () => {
        $('#searchDrawer').removeClass('search-drawer--open').attr('aria-hidden', true);
    };

    $(document).on('click', '#searchToggle', (event) => {
        event.preventDefault();
        $('#langSelector').removeClass('header__lang--open');
        const $drawer = $('#searchDrawer');
        const open = !$drawer.hasClass('search-drawer--open');
        $drawer.toggleClass('search-drawer--open', open).attr('aria-hidden', !open);
        if (open) $drawer.find('.search-drawer__input').trigger('focus');
    });

    $(document).on('click', '#searchClose', (event) => {
        event.preventDefault();
        close();
    });

    $(document).on('click', '.search-drawer__popular-tag', function (event) {
        event.preventDefault();
        $('#searchDrawer .search-drawer__input').val($(this).text()).trigger('focus');
    });

    $(document).on('click', (event) => {
        if ($(event.target).closest('#searchDrawer, #searchToggle').length) return;
        close();
    });
    $(document).on('keydown', (event) => {
        if (event.key === 'Escape') close();
    });
}

function syncScrollLock(lenis) {
    const root = document.documentElement;
    const locked = $('#cartDrawer').hasClass('cart-drawer--open') || $('#megamenu').hasClass('megamenu--open');
    const home = root.classList.contains('page-home');
    if (locked && !home && !root.classList.contains('is-scroll-locked')) {
        root.style.setProperty('--scroll-lock', `${window.innerWidth - root.clientWidth}px`);
        root.classList.add('is-scroll-locked');
    }
    if (locked) lenis.stop();
    else lenis.start();
    if (!locked && !home) {
        root.classList.remove('is-scroll-locked');
        root.style.removeProperty('--scroll-lock');
    }
}

function initCart(lenis) {
    const formatMoney = (value) => `${value.toLocaleString('vi-VN')}VNĐ`;
    const formatQty = (value) => String(value).padStart(2, '0');

    const syncSummary = () => {
        const $drawer = $('#cartDrawer');
        if (!$drawer.length) return;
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
        $drawer.find('.cart-drawer__count').text(selected);
        $drawer.find('.cart-drawer__checkout-count').text(selected);
        $('.header__cart-badge').text(selected);
        $drawer.find('.cart-drawer__total-value').text(formatMoney(total));
        $('#cartSelectAll').prop('checked', $items.length > 0 && $items.find('.cart-item__check:checked').length === $items.length);
    };

    const toggleCart = (open) => {
        const $drawer = $('#cartDrawer');
        $drawer.toggleClass('cart-drawer--open', open).attr('aria-hidden', !open);
        syncScrollLock(lenis);
    };

    $(document).on('click', '#cartToggle', () => toggleCart(true));
    $(document).on('click', '#cartClose, #cartBackdrop', () => toggleCart(false));
    $(document).on('keydown', (event) => {
        if (event.key === 'Escape' && $('#cartDrawer').hasClass('cart-drawer--open')) toggleCart(false);
    });

    $(document).on('change', '#cartSelectAll', function () {
        $('#cartDrawer').find('.cart-item__check').prop('checked', this.checked);
        syncSummary();
    });

    $(document).on('change', '.cart-item__check', syncSummary);

    $(document).on('click', '.cart-item__qty-btn', function (event) {
        event.preventDefault();
        const $item = $(this).closest('.cart-item');
        const $value = $item.find('.cart-item__qty-value');
        const next = Math.max(1, (Number($value.text()) || 1) + Number($(this).data('qty')));
        $value.text(formatQty(next));
        syncSummary();
    });

    $(document).on('click', '.cart-item__remove', function (event) {
        event.preventDefault();
        $(this).closest('.cart-item').remove();
        syncSummary();
    });

    $(document).on('click', '#cartClearAll', (event) => {
        event.preventDefault();
        $('#cartDrawer').find('.cart-item').remove();
        syncSummary();
    });

    $(document).on('footer:ready header:ready', syncSummary);
    syncSummary();
}

function initMegamenu(lenis) {
    let previewToken = 0;
    let defaultSrc = '';
    let preloaded = false;
    let leaveTimer = 0;
    let aimTimer = 0;
    let $activeItem = $();

    const setPreview = (src) => {
        const $preview = $('#menuPreview');
        if (!$preview.length || !src) return;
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

    const itemPreview = ($item) => (
        $item.children('[data-img]').data('img')
        || $item.find('.megamenu__sub [data-img]').first().data('img')
        || defaultSrc
    );

    const clearTimers = () => {
        window.clearTimeout(leaveTimer);
        window.clearTimeout(aimTimer);
    };

    const clearActive = () => {
        clearTimers();
        if (!$activeItem.length) return;
        $activeItem.removeClass('megamenu__item--active');
        $activeItem = $();
        $('#megamenu .megamenu__list').removeClass('is-armed');
        setPreview(defaultSrc);
    };

    const activateItem = ($item) => {
        clearTimers();
        if ($activeItem[0] === $item[0]) return;
        $activeItem.removeClass('megamenu__item--active');
        $activeItem = $item.addClass('megamenu__item--active');
        $('#megamenu .megamenu__list').addClass('is-armed');
        setPreview(itemPreview($item));
    };

    const scheduleActivate = ($item) => {
        window.clearTimeout(leaveTimer);
        if ($activeItem[0] === $item[0]) {
            window.clearTimeout(aimTimer);
            return;
        }
        if (!$activeItem.length) {
            activateItem($item);
            return;
        }
        window.clearTimeout(aimTimer);
        aimTimer = window.setTimeout(() => activateItem($item), MEGAMENU_AIM_MS);
    };

    const scheduleClear = () => {
        clearTimers();
        leaveTimer = window.setTimeout(clearActive, MEGAMENU_LEAVE_MS);
    };

    const toggleMenu = (open) => {
        const $menu = $('#megamenu');
        if (!$menu.length) return;
        clearTimers();
        if (!open) clearActive();
        $menu.toggleClass('megamenu--open', open).attr('aria-hidden', !open);
        if (!open) setPreview(defaultSrc);
        syncScrollLock(lenis);
    };

    $(document).on('header:ready', () => {
        defaultSrc = $('#menuPreview').attr('src') || defaultSrc;
    });

    $(document).on('click', '#menuToggle', () => {
        if (!preloaded) {
            preloaded = true;
            $('#megamenu [data-img]').each((_, link) => { new Image().src = link.dataset.img; });
        }
        toggleMenu(true);
    });
    $(document).on('click', '#menuClose', () => toggleMenu(false));
    $(document).on('keydown', (event) => {
        if (event.key === 'Escape') toggleMenu(false);
    });

    $(document).on('mouseenter', '#megamenu', () => {
        window.clearTimeout(leaveTimer);
    });
    $(document).on('mouseleave', '#megamenu', scheduleClear);
    $(document).on('mouseenter', '#megamenu .megamenu__aside', () => {
        window.clearTimeout(aimTimer);
        window.clearTimeout(leaveTimer);
    });
    $(document).on('mouseenter', '#megamenu .megamenu__item', function () {
        scheduleActivate($(this));
    });
    $(document).on('mouseenter', '#megamenu .megamenu__sub', () => {
        window.clearTimeout(aimTimer);
        window.clearTimeout(leaveTimer);
    });
    $(document).on('mouseenter', '#megamenu .megamenu__sub [data-img]', function () {
        setPreview($(this).data('img'));
    });
}

function initBanner(scrollStep) {
    const $banner = $('.banner');
    if (!$banner.length) return;
    const $lines = $banner.find('.banner__line');
    const $scroll = $banner.find('.banner__scroll');

    gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({ paused: true })
            .fromTo($lines, {
                xPercent: (index) => (index % 2 === 0 ? -45 : 45),
                autoAlpha: 0
            }, {
                xPercent: 0,
                autoAlpha: 1,
                duration: ANIMATION_DURATION,
                ease: ANIMATION_EASE,
                stagger: 0.08
            })
            .from($scroll, { yPercent: -50, autoAlpha: 0, duration: ANIMATION_DURATION, ease: ANIMATION_EASE }, '-=0.4')
            .to($scroll.find('i'), { yPercent: 15, duration: ANIMATION_DURATION, ease: 'sine.inOut', repeat: -1, yoyo: true });

        ScrollTrigger.create({
            trigger: $banner[0],
            start: 'top 80%',
            onEnter: () => tl.play(),
            onEnterBack: () => tl.play()
        });
        tl.play();
    });

    $scroll.on('click', () => scrollStep(1));
}

function initFormula() {
    const $formula = $('.formula');
    if (!$formula.length) return;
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

        const titleExitY = () => {
            const title = $formula.find('.formula__title')[0];
            const currentY = Number(gsap.getProperty(title, 'y')) || 0;
            const naturalTop = title.getBoundingClientRect().top - currentY
                - $formula[0].getBoundingClientRect().top;
            return -(naturalTop + title.offsetHeight + remToPx(1));
        };

        tl.addLabel('intro')
            .to($formula.find('.formula__title'), { y: titleExitY, autoAlpha: 0 })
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
            gsap.set($formula.find('.formula__title'), { clearProps: 'transform,opacity,visibility' });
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
    if (!$products.length) return;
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
        gsap.set([$titleMain, $titleMuted, $scroll, $lines], { force3D: true });

        let enterTl;
        const playEnter = () => enterTl && enterTl.restart();
        const resetEnter = () => enterTl && enterTl.pause(0);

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
                refreshPriority: 1,
                onEnterBack: () => {
                    if (!enterTl) return;
                    if (tl.scrollTrigger.progress < 0.05) playEnter();
                    else enterTl.progress(1);
                }
            }
        });

        tl.addLabel('intro')
            .to({}, { duration: 0.8 })
            .fromTo($scroll, { autoAlpha: 1, y: 0 }, { autoAlpha: 0, duration: 0.4 })
            .fromTo($titleMain, { xPercent: 0, autoAlpha: 1 }, { xPercent: -45, autoAlpha: 0, duration: 1 }, '<')
            .fromTo($titleMuted, { xPercent: 0, autoAlpha: 1 }, { xPercent: 45, autoAlpha: 0, duration: 1 }, '<')
            .fromTo($lines, { autoAlpha: 1 }, { autoAlpha: 0, duration: 1 }, '<')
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

        enterTl = gsap.timeline({ paused: true })
            .fromTo($titleMain, { xPercent: -45, autoAlpha: 0 }, {
                xPercent: 0,
                autoAlpha: 1,
                duration: ANIMATION_DURATION,
                ease: ANIMATION_EASE
            }, 0)
            .fromTo($titleMuted, { xPercent: 45, autoAlpha: 0 }, {
                xPercent: 0,
                autoAlpha: 1,
                duration: ANIMATION_DURATION,
                ease: ANIMATION_EASE
            }, 0.08)
            .fromTo($scroll, { y: 12, autoAlpha: 0 }, {
                y: 0,
                autoAlpha: 1,
                duration: ANIMATION_DURATION,
                ease: ANIMATION_EASE
            }, 0.12)
            .fromTo($lines, { autoAlpha: 0 }, {
                autoAlpha: 1,
                duration: ANIMATION_DURATION,
                ease: ANIMATION_EASE
            }, 0);

        enterTl.progress(0);

        ScrollTrigger.create({
            trigger: $products[0],
            start: 'top 80%',
            onEnter: playEnter,
            onEnterBack: playEnter,
            onLeaveBack: resetEnter
        });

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
    if (!$cta.length) return;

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
    if (!$news.length) return;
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
    if (!$journey.length) return;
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
        if (!sections.length || locked) return;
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
        if (!sections.length || locked || !window.matchMedia(DESKTOP_QUERY).matches) return;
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
        if (!sections.length) return;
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

function initOrigin() {
    const $quote = $('.origin__quote');
    if (!$quote.length) return;

    const quote = $quote[0];
    const words = quote.textContent.trim().split(/\s+/);
    $quote.empty();
    words.forEach((word, index) => {
        if (index) $quote.append(document.createTextNode(' '));
        $quote.append($('<span>', { class: 'origin__word', text: word }));
    });

    const $words = $quote.find('.origin__word');
    const rootStyle = getComputedStyle(document.documentElement);
    const faint = rootStyle.getPropertyValue('--text-ink-faint').trim();
    const ink = rootStyle.getPropertyValue('--text-ink').trim();
    const motion = gsap.matchMedia();

    motion.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.set($words, { color: faint });
        gsap.to($words, {
            color: ink,
            ease: 'none',
            stagger: 0.05,
            scrollTrigger: {
                trigger: quote.closest('.origin'),
                start: 'top 75%',
                end: 'bottom 35%',
                scrub: true
            }
        });
    });

    motion.add('(prefers-reduced-motion: reduce)', () => {
        gsap.set($words, { color: ink });
    });
}

function initGrowth() {
    const $growth = $('.channels');
    if (!$growth.length) return;

    const $items = $growth.find('.channels__item');
    const $collages = $growth.find('.channels__collage');
    const $rail = $growth.find('.channels__rail');
    const $bar = $growth.find('.channels__rail-bar');

    const placeBar = () => {
        const index = $items.index($items.filter('.channels__item--active'));
        const travel = Math.max(0, $rail.outerHeight() - $bar.outerHeight());
        const y = index <= 0 ? 0 : index >= $items.length - 1 ? travel : travel / 2;
        $bar.css('transform', 'translateY(' + y + 'px)');
    };

    $items.on('click', function (event) {
        event.preventDefault();
        const index = $items.index(this);
        $items.removeClass('channels__item--active');
        $(this).addClass('channels__item--active');
        $collages.removeClass('channels__collage--active').eq(index).addClass('channels__collage--active');
        placeBar();
    });

    placeBar();
    $(window).on('resize', placeBar);
}

function initLogos() {
    const $track = $('.logos__track');
    if (!$track.length) return;

    const track = $track[0];
    $track.children().clone().attr('aria-hidden', 'true').appendTo($track);

    gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        let tween;
        let timer;

        const play = () => {
            if (tween) tween.kill();
            const distance = track.scrollWidth / 2;
            const shift = remToPx(LOGO_SHIFT);
            tween = gsap.fromTo(track, { x: -shift }, {
                x: -(shift + distance),
                duration: distance / LOGO_SPEED,
                ease: 'none',
                repeat: -1
            });
        };

        const onResize = () => {
            clearTimeout(timer);
            timer = setTimeout(play, 150);
        };

        play();
        window.addEventListener('resize', onResize);
        return () => {
            clearTimeout(timer);
            window.removeEventListener('resize', onResize);
            if (tween) tween.kill();
        };
    });
}

function initVoices() {
    const $track = $('.voices__track');
    if (!$track.length) return;

    const track = $track[0];
    const $cards = $track.children();
    const count = $cards.length;

    const fill = () => {
        $track.children().slice(count).remove();
        gsap.set(track, { x: 0 });
        $cards.clone().attr('aria-hidden', 'true').appendTo($track);
        const distance = track.children[count].getBoundingClientRect().left - track.children[0].getBoundingClientRect().left;
        const copies = Math.ceil(document.documentElement.clientWidth / distance) + 1;
        for (let i = 2; i < copies; i++) {
            $cards.clone().attr('aria-hidden', 'true').appendTo($track);
        }
        return distance;
    };

    gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        let tween;
        let timer;

        const play = () => {
            if (tween) tween.kill();
            const distance = fill();
            if (!distance) return;
            tween = gsap.fromTo(track, { x: 0 }, {
                x: -distance,
                duration: distance / VOICE_SPEED,
                ease: 'none',
                repeat: -1
            });
        };

        const onResize = () => {
            clearTimeout(timer);
            timer = setTimeout(play, 150);
        };

        play();
        window.addEventListener('resize', onResize);
        return () => {
            clearTimeout(timer);
            window.removeEventListener('resize', onResize);
            if (tween) tween.kill();
        };
    });
}

function initScenes(lenis) {
    const $track = $('.scenes__track');
    if (!$track.length) return;
    const $nav = $('.scenes__nav');
    let dragged = false;

    $track.on('initialized.owl.carousel refreshed.owl.carousel', () => {
        $track.find('.owl-item.cloned [data-fancybox]').removeAttr('data-fancybox');
    });

    $track.owlCarousel({
        center: true,
        autoWidth: true,
        margin: remToPx(1.048),
        loop: true,
        nav: false,
        dots: false,
        mouseDrag: true,
        touchDrag: true,
        smartSpeed: 450
    });

    if ($.fn.fancybox) {
        $track.find('.owl-item:not(.cloned) [data-fancybox]').fancybox({
            loop: true,
            lang: 'vi',
            i18n: {
                vi: {
                    CLOSE: 'Đóng',
                    NEXT: 'Ảnh sau',
                    PREV: 'Ảnh trước',
                    ERROR: 'Không tải được ảnh',
                    PLAY_START: 'Bắt đầu',
                    PLAY_STOP: 'Dừng',
                    FULL_SCREEN: 'Toàn màn hình',
                    THUMBS: 'Ảnh thu nhỏ',
                    DOWNLOAD: 'Tải xuống',
                    SHARE: 'Chia sẻ',
                    ZOOM: 'Phóng to'
                }
            },
            beforeLoad: () => lenis.stop(),
            afterClose: () => lenis.start()
        });
    }

    $track.on('dragged.owl.carousel', () => {
        dragged = true;
    });

    $track[0].addEventListener('click', (event) => {
        const slide = event.target.closest('.scenes__slide');
        if (!slide) return;
        const item = slide.closest('.owl-item');
        const moved = dragged;
        dragged = false;
        if (item.classList.contains('center') && !moved) return;
        event.preventDefault();
        event.stopPropagation();
        if (moved) return;
        const center = $track.find('.owl-item.center')[0];
        if (!center) return;
        if (item.compareDocumentPosition(center) & Node.DOCUMENT_POSITION_FOLLOWING) {
            $track.trigger('prev.owl.carousel');
            return;
        }
        $track.trigger('next.owl.carousel');
    }, true);

    $nav.on('click', function (event) {
        event.preventDefault();
        $track.trigger($(this).hasClass('scenes__nav--prev') ? 'prev.owl.carousel' : 'next.owl.carousel');
    });
}

function initDirection() {
    const $rows = $('.direction__row');
    if (!$rows.length) return;

    gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        $rows.each(function () {
            const $row = $(this);
            const $photo = $row.find('.direction__photo');
            const $copy = $row.find('.direction__copy');
            const flipped = $row.hasClass('direction__row--flip');

            gsap.timeline({
                scrollTrigger: {
                    trigger: this,
                    start: 'top 80%',
                    toggleActions: 'play none none none',
                    invalidateOnRefresh: true
                }
            })
                .from($photo, {
                    x: () => remToPx(flipped ? DIRECTION_ENTER : -DIRECTION_ENTER),
                    autoAlpha: 0,
                    duration: ANIMATION_DURATION,
                    ease: ANIMATION_EASE
                }, 0)
                .from($copy, {
                    x: () => remToPx(flipped ? -DIRECTION_ENTER : DIRECTION_ENTER),
                    autoAlpha: 0,
                    duration: ANIMATION_DURATION,
                    ease: ANIMATION_EASE
                }, 0);
        });
    });
}

$(function () {
    $(document).on('submit', '.search-drawer__form, .footer__form', (event) => event.preventDefault());
    gsap.registerPlugin(ScrollTrigger);
    const lenis = initLenis();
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
    initOrigin();
    initDirection();
    initGrowth();
    initLogos();
    initVoices();
    initScenes(lenis);

    let refreshTimer;
    const refreshScroll = () => {
        clearTimeout(refreshTimer);
        refreshTimer = setTimeout(() => {
            if (scrollStep.isMoving()) {
                refreshScroll();
                return;
            }
            ScrollTrigger.refresh();
            scrollStep.settle();
        }, 200);
    };
    $(window).on('load', () => {
        ScrollTrigger.refresh();
        scrollStep.settle();
    });
    $('main img, main video').on('load', refreshScroll);
    ScrollTrigger.refresh();
});
    