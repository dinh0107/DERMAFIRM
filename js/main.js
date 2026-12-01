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
const PRODUCTS_PIN_SCREENS = 1.3;
const PRODUCTS_INTRO_HOLD = 0;
const PRODUCTS_ENTER_DURATION = 2.8;
const PRODUCTS_ENTER_STAGGER = 0.4;
const PRODUCTS_ENTER_EASE = 'power2.out';
const PRODUCTS_ENTER_SHIFT = 20;
const PIN_EXIT_SCREENS = 0.25;
const PRODUCTS_GRID_COLS = 12;
const PRODUCTS_GRID_ROWS = 8;
const DIRECTION_ENTER = 4;
const LOGO_SHIFT = 13.75;
const LOGO_SPEED = 80;
const VOICE_SPEED = 50;
const MEGAMENU_LEAVE_MS = 180;
const MEGAMENU_AIM_MS = 80;

const remToPx = (rem) => rem * parseFloat(getComputedStyle(document.documentElement).fontSize);

const headerOffset = () => {
    const raw = getComputedStyle(document.documentElement).getPropertyValue('--header-h').trim();
    if (!raw) return 0;
    if (raw.endsWith('rem')) return remToPx(parseFloat(raw));
    if (raw.endsWith('px')) return parseFloat(raw);
    const probe = document.createElement('div');
    probe.style.cssText = 'position:absolute;visibility:hidden;height:var(--header-h)';
    document.body.appendChild(probe);
    const value = probe.offsetHeight;
    probe.remove();
    return value;
};

const viewHeight = () => Math.max(0, window.innerHeight - headerOffset());

function initLenis() {
    const lenis = new Lenis();
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
    return lenis;
}

function initHeader(lenis) {
    const lockHeader = $('.partners, .press, .pdp, .checkout, .article, .contact, .search-result').length > 0;
    const syncScrolled = () => {
        const mobileSticky = !window.matchMedia(DESKTOP_QUERY).matches;
        $('.header').toggleClass(
            'header--scrolled',
            mobileSticky || lockHeader || lenis.scroll > HEADER_SCROLL_OFFSET
        );
    };

    lenis.on('scroll', syncScrolled);
    $(document).on('header:ready', syncScrolled);
    window.matchMedia(DESKTOP_QUERY).addEventListener('change', syncScrolled);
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

function initSearchResult() {
    const $box = $('.search-result');
    if (!$box.length) return;

    const $input = $box.find('.search-result__input');
    const $query = $box.find('.search-result__query');
    const params = new URLSearchParams(window.location.search);
    const q = (params.get('q') || $input.val() || '').trim();

    if (q) {
        $input.val(q);
        $query.text(q);
        document.title = `Tìm kiếm: ${q} - DERMAFIRM Việt Nam`;
    }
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
    const locked = $('#cartDrawer').hasClass('cart-drawer--open') || $('#megamenu').hasClass('megamenu--open') || $('#addressModal').hasClass('address-modal--open') || $('#orderSuccess').hasClass('order-success--open') || $('#loginModal').hasClass('login-modal--open') || $('#registerModal').hasClass('login-modal--open') || $('#registerSuccessModal').hasClass('login-modal--open') || $('#forgotModal').hasClass('login-modal--open') || $('.catalog').hasClass('is-filter-open');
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
        const empty = $items.length === 0;
        $drawer.toggleClass('cart-drawer--empty', empty);
        // shortcut: Bootstrap .d-flex beats .d-none; drop d-flex when empty
        $drawer.find('.cart-drawer__toolbar, .cart-drawer__list, .cart-drawer__foot')
            .toggleClass('d-none', empty)
            .toggleClass('d-flex', !empty);
        $drawer.find('.cart-drawer__count').text(empty ? 0 : selected);
        $drawer.find('.cart-drawer__checkout-count').text(selected);
        $('.header__cart-badge').text(empty ? 0 : selected);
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

function ellipsisMiddle(el, dots) {
    const full = el.dataset.full || el.textContent.trim();
    el.dataset.full = full;
    el.setAttribute('title', full);
    el.textContent = full;
    if (el.scrollWidth <= el.clientWidth + 1) return;

    let lo = 0;
    let hi = full.length;
    let best = dots;

    while (lo <= hi) {
        const keep = (lo + hi) >> 1;
        const left = Math.ceil(keep * 0.45);
        const right = keep - left;
        const text = full.slice(0, left) + dots + full.slice(full.length - right);
        el.textContent = text;
        if (el.scrollWidth <= el.clientWidth + 1) {
            best = text;
            lo = keep + 1;
        } else {
            hi = keep - 1;
        }
    }

    el.textContent = best;
}

function refreshAddressEllipsis() {
    document.querySelectorAll('.checkout-option__desc').forEach((el) => ellipsisMiddle(el, '...'));
    document.querySelectorAll('.stores-item__addr-text').forEach((el) => ellipsisMiddle(el, '......'));
}

function initAddressEllipsis() {
    if (!$('.checkout-option__desc, .stores-item__addr-text').length) return;
    refreshAddressEllipsis();

    if (typeof ResizeObserver !== 'undefined') {
        const ro = new ResizeObserver(refreshAddressEllipsis);
        document.querySelectorAll('.checkout-option__desc, .checkout-address__list, .checkout__main, .stores__list, .stores-item').forEach((el) => ro.observe(el));
    } else {
        $(window).on('resize.addressEllipsis', refreshAddressEllipsis);
    }
}

function initAddressModal(lenis) {
    const $modal = $('#addressModal');
    const $list = $('.checkout-address__list');
    if (!$modal.length || !$list.length) return;

    const $form = $modal.find('.address-modal__form');
    const $title = $modal.find('.address-modal__title');
    const $submit = $modal.find('.address-modal__submit');
    let editItem = null;
    let addressSeq = $list.find('.checkout-address__item').length;

    const optionLabel = ($select, value) => {
        const $opt = $select.find(`option[value="${value}"]`);
        return $opt.length ? $opt.text() : value;
    };

    const escapeHtml = (value) => $('<div>').text(value == null ? '' : String(value)).html();

    const buildName = (province, ward) => {
        const wardText = optionLabel($form.find('[name="ward"]'), ward);
        const provinceText = optionLabel($form.find('[name="province"]'), province);
        return `${wardText}, ${provinceText}`;
    };

    const buildDesc = (street, ward, province) => {
        const wardText = optionLabel($form.find('[name="ward"]'), ward).toLowerCase();
        const provinceText = optionLabel($form.find('[name="province"]'), province);
        return `${street}, ${wardText}, ${provinceText}`;
    };

    const clearDefaultBadges = () => {
        $list.find('.checkout-option__badge').remove();
        $list.find('.checkout-address__item').attr('data-default', 'false');
    };

    const ensureBadge = ($item) => {
        const $row = $item.find('.checkout-option__row');
        if (!$row.find('.checkout-option__badge').length) {
            $row.append('<span class="checkout-option__badge">Mặc định</span>');
        }
    };

    const setDefault = ($item) => {
        clearDefaultBadges();
        $item.attr('data-default', 'true');
        ensureBadge($item);
        $item.find('.checkout-option__input').prop('checked', true);
    };

    const fillForm = (data) => {
        $form.find('[name="province"]').val(data.province || '');
        $form.find('[name="ward"]').val(data.ward || '');
        $form.find('[name="street"]').val(data.street || '');
        $form.find('[name="is_default"]').prop('checked', data.isDefault !== false);
    };

    const openModal = (mode, $item) => {
        editItem = mode === 'edit' ? $item : null;
        $form.find('[name="mode"]').val(mode);
        $form.find('[name="edit_id"]').val(mode === 'edit' ? $item.find('.checkout-option__input').val() : '');

        if (mode === 'edit') {
            $title.text('Sửa địa chỉ nhận hàng');
            $submit.text('Lưu địa chỉ');
            fillForm({
                province: $item.attr('data-province'),
                ward: $item.attr('data-ward'),
                street: $item.attr('data-street'),
                isDefault: String($item.attr('data-default')) === 'true'
            });
        } else {
            $title.text('Thêm địa chỉ nhận hàng');
            $submit.text('Thêm địa chỉ');
            $form[0].reset();
            fillForm({ province: '', ward: '', street: '', isDefault: true });
            $form.find('[name="province"]').val('');
            $form.find('[name="ward"]').val('');
        }

        $modal.addClass('address-modal--open').attr('aria-hidden', false);
        syncScrollLock(lenis);
    };

    const closeModal = () => {
        editItem = null;
        $modal.removeClass('address-modal--open').attr('aria-hidden', true);
        syncScrollLock(lenis);
    };

    const renderItem = (data) => {
        addressSeq += 1;
        const id = `addr-${addressSeq}`;
        const badge = data.isDefault ? '<span class="checkout-option__badge">Mặc định</span>' : '';
        return $(`
            <div class="checkout-option checkout-address__item d-flex align-items-center" data-province="${escapeHtml(data.province)}" data-ward="${escapeHtml(data.ward)}" data-street="${escapeHtml(data.street)}" data-name="${escapeHtml(data.name)}" data-default="${data.isDefault}">
                <label class="checkout-option__pick d-flex align-items-center">
                    <input class="checkout-option__input" type="radio" name="shipping_address" value="${id}" ${data.isDefault ? 'checked' : ''}>
                    <span class="checkout-option__mark" aria-hidden="true"></span>
                    <span class="checkout-option__content">
                        <span class="checkout-option__row d-flex align-items-center flex-wrap">
                            <span class="checkout-option__name">${escapeHtml(data.name)}</span>
                            ${badge}
                        </span>
                        <span class="checkout-option__desc">${escapeHtml(data.desc)}</span>
                    </span>
                </label>
                <div class="checkout-option__actions d-flex align-items-center">
                    <a class="checkout-option__action checkout-option__action--edit" href="javascript:void(0)" role="button" data-address-edit aria-label="Sửa địa chỉ">
                        <i class="fal fa-pen" aria-hidden="true"></i>
                    </a>
                    <span class="checkout-option__sep" aria-hidden="true"></span>
                    <a class="checkout-option__action checkout-option__action--remove" href="javascript:void(0)" role="button" data-address-remove aria-label="Xóa địa chỉ">
                        <i class="fal fa-trash-alt" aria-hidden="true"></i>
                    </a>
                </div>
            </div>
        `);
    };

    $(document).on('click', '[data-address-open]', (event) => {
        event.preventDefault();
        openModal('add');
    });

    $(document).on('click', '[data-address-edit]', (event) => {
        event.preventDefault();
        openModal('edit', $(event.currentTarget).closest('.checkout-address__item'));
    });

    $(document).on('click', '[data-address-remove]', (event) => {
        event.preventDefault();
        const $item = $(event.currentTarget).closest('.checkout-address__item');
        const wasChecked = $item.find('.checkout-option__input').prop('checked');
        const wasDefault = String($item.attr('data-default')) === 'true';
        $item.remove();
        const $first = $list.find('.checkout-address__item').first();
        if ($first.length && (wasChecked || wasDefault)) setDefault($first);
        refreshAddressEllipsis();
    });

    $(document).on('click', '[data-address-close]', (event) => {
        event.preventDefault();
        closeModal();
    });

    $(document).on('keydown', (event) => {
        if (event.key === 'Escape' && $modal.hasClass('address-modal--open')) closeModal();
    });

    $form.on('submit', (event) => {
        event.preventDefault();
        const province = $form.find('[name="province"]').val();
        const ward = $form.find('[name="ward"]').val();
        const street = $.trim($form.find('[name="street"]').val());
        const isDefault = $form.find('[name="is_default"]').prop('checked');
        if (!province || !ward || !street) return;

        const name = buildName(province, ward);
        const desc = buildDesc(street, ward, province);
        const mode = $form.find('[name="mode"]').val();

        if (mode === 'edit' && editItem && editItem.length) {
            editItem.attr({
                'data-province': province,
                'data-ward': ward,
                'data-street': street,
                'data-name': name
            });
            editItem.find('.checkout-option__name').text(name);
            const $desc = editItem.find('.checkout-option__desc');
            $desc.removeAttr('data-full').text(desc);
            if (isDefault) setDefault(editItem);
            else {
                editItem.attr('data-default', 'false');
                editItem.find('.checkout-option__badge').remove();
                if (!$list.find('.checkout-address__item[data-default="true"]').length) {
                    setDefault($list.find('.checkout-address__item').first());
                }
            }
        } else {
            if (isDefault) clearDefaultBadges();
            const $item = renderItem({ province, ward, street, name, desc, isDefault });
            $list.append($item);
            if (isDefault) setDefault($item);
        }

        closeModal();
        refreshAddressEllipsis();
    });
}

function initOrderSuccess(lenis) {
    const $modal = $('#orderSuccess');
    if (!$modal.length) return;

    const toggle = (open) => {
        $modal.toggleClass('order-success--open', open).attr('aria-hidden', !open);
        syncScrollLock(lenis);
    };

    $(document).on('submit', '.checkout__form', (event) => {
        event.preventDefault();
        if (!$('.checkout-summary__agree .cart-check__input').prop('checked')) return;
        toggle(true);
    });

    $(document).on('click', '[data-order-success-close]', (event) => {
        event.preventDefault();
        toggle(false);
    });

    $(document).on('keydown', (event) => {
        if (event.key === 'Escape' && $modal.hasClass('order-success--open')) toggle(false);
    });
}

function initMegamenu(lenis) {
    let previewToken = 0;
    let defaultSrc = '';
    let preloaded = false;
    let leaveTimer = 0;
    let aimTimer = 0;
    let $activeItem = $();
    const desktopMenu = window.matchMedia(DESKTOP_QUERY);

    const setPreview = (src) => {
        const $preview = $('#menuPreview');
        if (!$preview.length || !src) return;
        if ($preview.attr('src') === src && Number(gsap.getProperty($preview[0], 'opacity')) > 0.95) return;
        const token = ++previewToken;
        gsap.killTweensOf($preview);
        gsap.to($preview, {
            autoAlpha: 0,
            duration: 0.12,
            ease: 'power1.out',
            overwrite: true,
            onComplete: () => {
                if (token !== previewToken) return;
                $preview.attr('src', src);
                gsap.to($preview, { autoAlpha: 1, duration: 0.2, ease: 'power2.out', overwrite: true });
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

    const clearMobileOpen = () => {
        $('#megamenu .megamenu__item').removeClass('megamenu__item--open');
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
        if (!desktopMenu.matches) return;
        clearTimers();
        leaveTimer = window.setTimeout(clearActive, MEGAMENU_LEAVE_MS);
    };

    const toggleMenu = (open) => {
        const $menu = $('#megamenu');
        if (!$menu.length) return;
        clearTimers();
        if (!open) {
            clearActive();
            clearMobileOpen();
        }
        $menu.toggleClass('megamenu--open', open).attr('aria-hidden', !open);
        $('#menuToggle').attr('aria-expanded', open ? 'true' : 'false');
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

    $(document).on('click', '#megamenu .megamenu__link', function (event) {
        if (desktopMenu.matches) return;
        const $item = $(this).closest('.megamenu__item');
        const $sub = $item.children('.megamenu__sub');
        if (!$sub.length) {
            toggleMenu(false);
            return;
        }
        if (!$(event.target).closest('.megamenu__caret').length && $(this).attr('href') !== 'javascript:void(0)') {
            toggleMenu(false);
            return;
        }
        event.preventDefault();
        const open = !$item.hasClass('megamenu__item--open');
        clearMobileOpen();
        if (open) $item.addClass('megamenu__item--open');
    });

    $(document).on('click', '#megamenu .megamenu__sub-link, #megamenu .megamenu__bottom-link', () => {
        if (!desktopMenu.matches) toggleMenu(false);
    });

    $(document).on('mouseenter', '#megamenu', () => {
        if (!desktopMenu.matches) return;
        window.clearTimeout(leaveTimer);
    });
    $(document).on('mouseleave', '#megamenu', scheduleClear);
    $(document).on('mouseenter', '#megamenu .megamenu__aside', () => {
        if (!desktopMenu.matches) return;
        window.clearTimeout(aimTimer);
        window.clearTimeout(leaveTimer);
    });
    $(document).on('mouseenter', '#megamenu .megamenu__item', function () {
        if (!desktopMenu.matches) return;
        scheduleActivate($(this));
    });
    $(document).on('mouseenter', '#megamenu .megamenu__link', function () {
        if (!desktopMenu.matches) return;
        const $item = $(this).closest('.megamenu__item');
        if ($activeItem[0] === $item[0]) setPreview(itemPreview($item));
    });
    $(document).on('mouseenter', '#megamenu .megamenu__sub', () => {
        if (!desktopMenu.matches) return;
        window.clearTimeout(aimTimer);
        window.clearTimeout(leaveTimer);
    });
    $(document).on('mouseenter', '#megamenu .megamenu__sub [data-img], #megamenu .megamenu__bottom-link[data-img]', function () {
        if (!desktopMenu.matches) return;
        setPreview($(this).data('img'));
    });

    desktopMenu.addEventListener('change', () => {
        clearActive();
        clearMobileOpen();
    });
}

function initBanner(scrollStep) {
    const $banner = $('.banner');
    if (!$banner.length) return;
    const lines = $banner.find('.banner__line').toArray();
    const $scroll = $banner.find('.banner__scroll');
    const scrollIcon = $scroll.find('i')[0];
    if (!lines.length) return;

    $scroll.on('click', () => scrollStep(1));

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration = reduced ? 0.01 : 1.9;
    const stagger = reduced ? 0 : 0.22;

    gsap.set(lines, {
        xPercent: (index) => (index % 2 === 0 ? -40 : 40),
        autoAlpha: 0,
        force3D: true
    });
    if ($scroll.length) gsap.set($scroll[0], { y: 16, autoAlpha: 0 });

    const playIntro = () => {
        gsap.to(lines, {
            xPercent: 0,
            autoAlpha: 1,
            duration,
            ease: 'power3.out',
            stagger,
            overwrite: true,
            force3D: true,
            onComplete: () => {
                if (reduced || !scrollIcon) return;
                gsap.to(scrollIcon, {
                    yPercent: 12,
                    duration: 1.2,
                    ease: 'sine.inOut',
                    repeat: -1,
                    yoyo: true
                });
            }
        });

        if ($scroll.length) {
            gsap.to($scroll[0], {
                y: 0,
                autoAlpha: 1,
                duration: reduced ? 0.01 : 1.15,
                ease: 'power2.out',
                delay: reduced ? 0 : 0.7,
                overwrite: true
            });
        }
    };

    requestAnimationFrame(playIntro);
}

function initFormula() {
    const $formula = $('.formula');
    if (!$formula.length) return;
    const $list = $formula.find('.formula__list');
    const $items = $formula.find('.formula__item');
    const $title = $formula.find('.formula__title');
    const title = $title[0];

    gsap.matchMedia().add(DESKTOP_QUERY, () => {
        const nodes = $items.toArray();
        const setters = nodes.map((node) => ({
            y: gsap.quickSetter(node, 'y', 'px'),
            opacity: gsap.quickSetter(node, 'opacity')
        }));
        let dist = 0;
        let titleExitY = 0;
        let tl;

        const measure = () => {
            dist = ($list[0].offsetHeight || 0) + remToPx(FORMULA_ITEM_GAP);
            if (!title) return;
            const y = Number(gsap.getProperty(title, 'y')) || 0;
            gsap.set(title, { y: 0 });
            titleExitY = -(title.offsetHeight + remToPx(2.5));
            gsap.set(title, { y });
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

        const syncTitle = (time) => {
            if (!title || !tl) return;
            const introEnd = tl.labels['item-0'] || 1;
            if (time >= introEnd) {
                gsap.set(title, { y: titleExitY, autoAlpha: 0 });
            }
        };

        gsap.set(nodes, { force3D: true });
        if (title) gsap.set(title, { y: 0, autoAlpha: 1, force3D: true });

        tl = gsap.timeline({
            defaults: { ease: 'none', duration: 1 },
            scrollTrigger: {
                trigger: $formula[0],
                start: () => `top top+=${headerOffset()}`,
                end: () => `+=${viewHeight() * (nodes.length + PIN_EXIT_SCREENS)}`,
                pin: true,
                scrub: true,
                anticipatePin: 1,
                invalidateOnRefresh: true,
                refreshPriority: 1,
                onRefresh: measure,
                onUpdate: (self) => {
                    const time = self.progress * tl.duration();
                    placeItems(time);
                    syncTitle(time);
                }
            }
        });

        tl.addLabel('intro')
            .fromTo($title, {
                y: 0,
                autoAlpha: 1
            }, {
                y: () => titleExitY,
                autoAlpha: 0,
                immediateRender: false
            })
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
        syncTitle(0);

        $formula.data('scrollPoints', () => (
            ['intro', ...nodes.map((_, index) => `item-${index}`)]
                .map((label) => tl.scrollTrigger.labelToScroll(label))
        ));
        return () => {
            $formula.removeData('scrollPoints');
            gsap.set(nodes, { clearProps: 'transform,opacity' });
            gsap.set($title, { clearProps: 'transform,opacity,visibility' });
        };
    });

    gsap.matchMedia().add('(max-width: 991.98px)', () => {
        gsap.set($title, { clearProps: 'transform,opacity,visibility' });
        return () => { };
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
    const titleLines = [$titleMain[0], $titleMuted[0]].filter(Boolean);
    const introEls = [...titleLines, $scroll[0], $lines[0]].filter(Boolean);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (titleLines.length && !reducedMotion) {
        gsap.set(titleLines, {
            xPercent: (index) => (index % 2 === 0 ? -PRODUCTS_ENTER_SHIFT : PRODUCTS_ENTER_SHIFT),
            autoAlpha: 0,
            force3D: true
        });
    }

    gsap.matchMedia().add(`${DESKTOP_QUERY} and (prefers-reduced-motion: no-preference)`, () => {
        const cells = buildProductsGrid($coil);
        const titleMain = $titleMain[0];
        const titleMuted = $titleMuted[0];
        const linesEl = $lines[0];
        const scrollEl = $scroll[0];

        gsap.set($bar, { y: 32, autoAlpha: 0 });
        gsap.set($spots, { y: 20, autoAlpha: 0 });
        gsap.set(introEls, { force3D: true });
        gsap.set(titleLines, {
            xPercent: (index) => (index % 2 === 0 ? -PRODUCTS_ENTER_SHIFT : PRODUCTS_ENTER_SHIFT),
            autoAlpha: 0,
            force3D: true
        });
        if (scrollEl) gsap.set(scrollEl, { y: 12, autoAlpha: 0 });
        if (linesEl) gsap.set(linesEl, { autoAlpha: 0 });

        const enterTl = gsap.timeline({
            defaults: { overwrite: 'auto', force3D: true },
            scrollTrigger: {
                trigger: $products[0],
                start: 'top 85%',
                end: () => `top top+=${headerOffset()}`,
                scrub: 0.25,
                invalidateOnRefresh: true
            }
        })
            .fromTo(titleMain, {
                xPercent: -PRODUCTS_ENTER_SHIFT,
                autoAlpha: 0
            }, {
                xPercent: 0,
                autoAlpha: 1,
                duration: 1,
                ease: 'power2.out'
            }, 0)
            .fromTo(titleMuted, {
                xPercent: PRODUCTS_ENTER_SHIFT,
                autoAlpha: 0
            }, {
                xPercent: 0,
                autoAlpha: 1,
                duration: 1,
                ease: 'power2.out'
            }, 0.15)
            .fromTo(scrollEl, {
                y: 12,
                autoAlpha: 0
            }, {
                y: 0,
                autoAlpha: 1,
                duration: 0.65,
                ease: 'power2.out'
            }, 0.3)
            .fromTo(linesEl, {
                autoAlpha: 0
            }, {
                autoAlpha: 1,
                duration: 1,
                ease: 'power2.out'
            }, 0);

        const tl = gsap.timeline({
            defaults: { ease: 'none', force3D: true, overwrite: 'auto' },
            scrollTrigger: {
                trigger: $products[0],
                start: () => `top top+=${headerOffset()}`,
                end: () => `+=${viewHeight() * PRODUCTS_PIN_SCREENS}`,
                pin: true,
                scrub: 0.35,
                anticipatePin: 0,
                invalidateOnRefresh: true,
                refreshPriority: 1
            }
        });

        tl.addLabel('intro')
            .to({}, { duration: PRODUCTS_INTRO_HOLD })
            .fromTo(scrollEl, { autoAlpha: 1, y: 0 }, {
                autoAlpha: 0,
                y: 0,
                duration: 0.2,
                immediateRender: false
            }, PRODUCTS_INTRO_HOLD)
            .fromTo(titleMain, { xPercent: 0, autoAlpha: 1 }, {
                xPercent: -45,
                autoAlpha: 0,
                duration: 0.45,
                immediateRender: false
            }, PRODUCTS_INTRO_HOLD)
            .fromTo(titleMuted, { xPercent: 0, autoAlpha: 1 }, {
                xPercent: 45,
                autoAlpha: 0,
                duration: 0.45,
                immediateRender: false
            }, PRODUCTS_INTRO_HOLD)
            .fromTo(linesEl, { autoAlpha: 1 }, {
                autoAlpha: 0,
                duration: 0.45,
                immediateRender: false
            }, PRODUCTS_INTRO_HOLD)
            .to(cells, {
                autoAlpha: 0,
                scale: 0.78,
                duration: 0.45,
                ease: 'sine.inOut',
                stagger: {
                    amount: 0.55,
                    grid: [PRODUCTS_GRID_ROWS, PRODUCTS_GRID_COLS],
                    from: 'center',
                    axis: null
                }
            }, PRODUCTS_INTRO_HOLD + 0.08)
            .to($spots, {
                y: 0,
                autoAlpha: 1,
                duration: 0.42,
                ease: 'power2.out',
                stagger: 0.045
            }, PRODUCTS_INTRO_HOLD + 0.58)
            .to($bar, {
                y: 0,
                autoAlpha: 1,
                duration: 0.42,
                ease: 'power2.out'
            }, PRODUCTS_INTRO_HOLD + 0.68)
            .addLabel('reveal');

        $products.data('scrollPoints', () => {
            const st = tl.scrollTrigger;
            if (!st) return [];
            return [st.start + 1, st.end];
        });

        return () => {
            $products.removeData('scrollPoints');
            $coil.empty().css({ gridTemplateColumns: '', gridTemplateRows: '' });
            gsap.set([$coil, $bar, $spots, $intro, $titleMain, $titleMuted, $lines, $scroll], { clearProps: 'all' });
        };
    });

    gsap.matchMedia().add(`(max-width: 991.98px) and (prefers-reduced-motion: no-preference)`, () => {
        const titleLines = [$titleMain[0], $titleMuted[0]].filter(Boolean);
        if (!titleLines.length) return;

        let played = false;
        gsap.set(titleLines, {
            force3D: true,
            xPercent: (index) => (index % 2 === 0 ? -PRODUCTS_ENTER_SHIFT : PRODUCTS_ENTER_SHIFT),
            autoAlpha: 0
        });

        const enterTl = gsap.timeline({ paused: true, defaults: { force3D: true } })
            .to(titleLines, {
                xPercent: 0,
                autoAlpha: 1,
                duration: PRODUCTS_ENTER_DURATION,
                ease: PRODUCTS_ENTER_EASE,
                stagger: PRODUCTS_ENTER_STAGGER
            });

        const playMobileEnter = () => {
            if (played) return;
            played = true;
            enterTl.play(0);
        };

        ScrollTrigger.create({
            trigger: $products[0],
            start: 'top 60%',
            once: true,
            onEnter: playMobileEnter
        });

        return () => {
            played = false;
            gsap.set(titleLines, { clearProps: 'transform,opacity,visibility' });
        };
    });

    $scroll.on('click', () => scrollStep(1));
}

function initCatalog(lenis) {
    const $catalog = $('.catalog');
    if (!$catalog.length) return;

    const $statusChips = $catalog.find('[data-filter="status"]');
    const $priceChips = $catalog.find('[data-price-min]');
    const $range = $catalog.find('[data-range]');
    const $track = $range.find('.catalog-range__track');
    const $min = $range.find('[data-range-min]');
    const $max = $range.find('[data-range-max]');
    const $value = $range.find('[data-range-value]');
    const $reset = $('#catalogReset');
    const $toggle = $catalog.find('.catalog-filter-toggle');
    const $close = $catalog.find('.catalog-filter__close');
    const $backdrop = $catalog.find('.catalog-filter-backdrop');
    const $rangeInputs = $min.add($max);
    const rangeMin = Number($min.attr('min'));
    const rangeMax = Number($min.attr('max'));

    const rangeStep = Number($min.attr('step')) || 1;
    const formatVnd = (value) => `${Number(value).toLocaleString('vi-VN')}đ`;

    const setFilterOpen = (open) => {
        $catalog.toggleClass('is-filter-open', open);
        $toggle.attr('aria-expanded', open);
        $backdrop.attr('aria-hidden', !open);
        if (lenis) syncScrollLock(lenis);
    };

    const syncRange = () => {
        const min = Number($min.val());
        const max = Number($max.val());
        $value.text(`${formatVnd(min)} - ${formatVnd(max)}`);
        $priceChips.removeClass('catalog-chip--active');
        $priceChips.filter(`[data-price-min="${min}"][data-price-max="${max}"]`).addClass('catalog-chip--active');
    };

    const raiseRange = ($input) => {
        $rangeInputs.removeClass('is-top');
        $input.addClass('is-top');
    };

    const valueFromX = (clientX) => {
        const rect = $track[0].getBoundingClientRect();
        const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
        const raw = rangeMin + ratio * (rangeMax - rangeMin);
        return Math.min(rangeMax, Math.max(rangeMin, Math.round(raw / rangeStep) * rangeStep));
    };

    const nearerRange = (clientX) => {
        const value = valueFromX(clientX);
        return Math.abs(value - Number($min.val())) <= Math.abs(value - Number($max.val())) ? $min : $max;
    };

    $statusChips.on('click', function (event) {
        event.preventDefault();
        $statusChips.removeClass('catalog-chip--active');
        $(this).addClass('catalog-chip--active');
    });

    $priceChips.on('click', function (event) {
        event.preventDefault();
        $min.val($(this).data('price-min'));
        $max.val($(this).data('price-max'));
        syncRange();
    });

    $track.on('pointerdown', function (event) {
        event.preventDefault();
        const startX = event.clientX;
        let $target = Number($min.val()) === Number($max.val())
            ? null
            : nearerRange(startX);

        if ($target) raiseRange($target);
        this.setPointerCapture(event.pointerId);

        const apply = (clientX) => {
            if (!$target) {
                if (clientX === startX) return;
                $target = clientX > startX ? $max : $min;
                raiseRange($target);
            }

            let value = valueFromX(clientX);
            if ($target.is($min)) {
                value = Math.min(value, Number($max.val()));
                $min.val(value);
            } else {
                value = Math.max(value, Number($min.val()));
                $max.val(value);
            }
            syncRange();
        };

        apply(startX);

        const onMove = (moveEvent) => apply(moveEvent.clientX);
        const onUp = () => {
            $track.off('pointermove', onMove);
            $track.off('pointerup pointercancel', onUp);
        };

        $track.on('pointermove', onMove);
        $track.on('pointerup pointercancel', onUp);
    });

    raiseRange($max);

    $reset.on('click', (event) => {
        event.preventDefault();
        $statusChips.removeClass('catalog-chip--active');
        $priceChips.removeClass('catalog-chip--active');
        $min.val(rangeMin);
        $max.val(rangeMax);
        $value.text('');
        $catalog.find('.catalog-check__input').prop('checked', false);
        $catalog.find('.catalog__select').prop('selectedIndex', -1);
        $catalog.find('.catalog__input').val('');
        raiseRange($max);
    });

    $toggle.on('click', (event) => {
        event.preventDefault();
        setFilterOpen(!$catalog.hasClass('is-filter-open'));
    });

    $close.add($backdrop).on('click', (event) => {
        event.preventDefault();
        setFilterOpen(false);
    });

    $(document).on('keydown.catalogFilter', (event) => {
        if (event.key === 'Escape') setFilterOpen(false);
    });

    window.matchMedia(DESKTOP_QUERY).addEventListener('change', (event) => {
        if (event.matches) setFilterOpen(false);
    });

    syncRange();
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

function initPolicy() {
    const $policy = $('.policy');
    if (!$policy.length) return;

    const $tabs = $policy.find('[data-toggle="tab"]');
    if (!$tabs.length) return;

    const showHash = (hash) => {
        const $tab = $tabs.filter(`[href="${hash}"]`);
        if ($tab.length) $tab.tab('show');
    };

    if (window.location.hash) showHash(window.location.hash);

    $tabs.on('shown.bs.tab', function (event) {
        history.replaceState(null, '', $(event.target).attr('href'));
    });

    $(window).on('hashchange', () => {
        showHash(window.location.hash || '#hop-tac');
    });
}

function initArticle(lenis) {
    const $article = $('.article');
    if (!$article.length) return;

    const $links = $article.find('.article-toc__link');
    const $heads = $article.find('.article-body__heading');
    const headerOffset = -remToPx(8.333);

    $links.on('click', function (event) {
        const href = $(this).attr('href');
        if (!href || href.charAt(0) !== '#') return;
        const target = document.querySelector(href);
        if (!target) return;
        event.preventDefault();
        $links.removeClass('article-toc__link--active');
        $(this).addClass('article-toc__link--active');
        lenis.scrollTo(target, { offset: headerOffset });
    });

    if (!$heads.length || !$links.length) return;

    $heads.each(function () {
        const id = this.id;
        if (!id) return;
        ScrollTrigger.create({
            trigger: this,
            start: 'top center',
            end: 'bottom center',
            onEnter: () => {
                $links.removeClass('article-toc__link--active');
                $links.filter(`[href="#${id}"]`).addClass('article-toc__link--active');
            },
            onEnterBack: () => {
                $links.removeClass('article-toc__link--active');
                $links.filter(`[href="#${id}"]`).addClass('article-toc__link--active');
            }
        });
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
    const offset = section.classList.contains('lab') ? headerOffset() : 0;
    return section.getBoundingClientRect().top + window.scrollY - offset;
}

function initSectionScroll(lenis) {
    const noop = () => { };
    noop.isMoving = () => false;
    noop.settle = () => { };
    if (!document.documentElement.classList.contains('page-home')) return noop;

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

    const goTo = (target) => {
        const destination = target;
        const duration = stepDuration(lenis.scroll, destination);
        const state = { y: lenis.scroll };
        lenis.stop();
        gsap.killTweensOf(state);
        gsap.to(state, {
            y: destination,
            duration,
            ease: STEP_EASE,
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
        goTo(target);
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
                trigger: quote,
                start: 'top 80%',
                end: 'bottom 45%',
                scrub: 0.3,
                invalidateOnRefresh: true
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
    let activeIndex = Math.max(0, $items.index($items.filter('.channels__item--active')));

    const placeBar = () => {
        const travel = Math.max(0, $rail.outerHeight() - $bar.outerHeight());
        const ratio = $items.length > 1 ? activeIndex / ($items.length - 1) : 0;
        $bar.css('transform', 'translateY(' + (travel * ratio) + 'px)');
    };

    const setActive = (index) => {
        if (index === activeIndex || index < 0 || index >= $items.length) return;
        activeIndex = index;
        $items.removeClass('channels__item--active').eq(index).addClass('channels__item--active');
        $collages.removeClass('channels__collage--active').eq(index).addClass('channels__collage--active');
        placeBar();
    };

    $items.on('click', function (event) {
        event.preventDefault();
        setActive($items.index(this));
    });

    gsap.matchMedia().add(`${DESKTOP_QUERY} and (prefers-reduced-motion: no-preference)`, () => {
        if ($items.length < 2) return;
        let stepLocked = false;
        let unlockTimer = 0;

        const st = ScrollTrigger.create({
            trigger: $growth[0],
            start: () => `top top+=${headerOffset()}`,
            end: () => `+=${viewHeight() * 0.4}`,
            pin: true,
            invalidateOnRefresh: true,
            onEnter: () => setActive(0),
            onEnterBack: () => setActive($items.length - 1)
        });

        const stepTo = (next) => {
            stepLocked = true;
            window.clearTimeout(unlockTimer);
            setActive(next);
            unlockTimer = window.setTimeout(() => {
                stepLocked = false;
            }, 380);
        };

        const onWheel = (event) => {
            if (!st.isActive || Math.abs(event.deltaY) < WHEEL_NOISE_DELTA) return;
            const dir = Math.sign(event.deltaY);
            if ((dir > 0 && activeIndex < $items.length - 1) || (dir < 0 && activeIndex > 0)) {
                event.preventDefault();
                event.stopPropagation();
                if (stepLocked) return;
                stepTo(activeIndex + dir);
            }
        };

        window.addEventListener('wheel', onWheel, { capture: true, passive: false });

        return () => {
            window.clearTimeout(unlockTimer);
            window.removeEventListener('wheel', onWheel, { capture: true });
            st.kill();
        };
    });

    placeBar();
    $(window).on('resize', placeBar);
}

function initStores() {
    const $stores = $('.stores');
    if (!$stores.length) return;

    const $frame = $stores.find('.stores__frame');

    $stores.on('click', '[data-stores-gmap]', function (event) {
        event.preventDefault();
        event.stopPropagation();
        const gmap = $(this).closest('.stores-item').attr('data-gmap');
        if (gmap) window.open(gmap, '_blank', 'noopener,noreferrer');
    });

    $stores.on('shown.bs.tab', '.stores-item', function (event) {
        const $item = $(event.target).closest('.stores-item');
        const embed = $item.attr('data-embed');
        if (embed && $frame.attr('src') !== embed) {
            $frame.attr('src', embed);
        }
        $stores.find('#store-map').attr('aria-labelledby', $item.attr('id'));
        refreshAddressEllipsis();
    });
}

function initLogos() {
    const $track = $('.logos__track');
    if (!$track.length || $track.data('logosReady')) return;
    $track.data('logosReady', true);

    const track = $track[0];
    $track.children().clone().attr('aria-hidden', 'true').appendTo($track);

    gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        let tween;
        let timer;

        const play = () => {
            if (tween) tween.kill();
            const distance = track.scrollWidth / 2;
            if (!distance) return;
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
        $track.find('img').on('load', onResize);
        window.addEventListener('resize', onResize);
        return () => {
            clearTimeout(timer);
            $track.find('img').off('load', onResize);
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

function fancyboxVi(lenis) {
    return {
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
        beforeLoad: () => lenis && lenis.stop(),
        afterClose: () => lenis && lenis.start()
    };
}

function initScience(lenis) {
    const $shots = $('.science__gallery [data-fancybox="science"]');
    if (!$shots.length || !$.fn.fancybox) return;
    $shots.fancybox(fancyboxVi(lenis));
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
        $track.find('.owl-item:not(.cloned) [data-fancybox]').fancybox(fancyboxVi(lenis));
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

function initPdp(lenis) {
    const $pdp = $('.pdp');
    if (!$pdp.length) return;

    const formatQty = (value) => String(value).padStart(2, '0');
    const $bar = $('.pdp-sticky');
    const $html = $(document.documentElement);

    $(document).on('click', '[data-pdp-step]', function (event) {
        event.preventDefault();
        const next = Math.max(1, (Number($('[data-pdp-value]').first().text()) || 1) + Number($(this).data('pdp-step')));
        $('[data-pdp-value]').text(formatQty(next));
    });

    $('.pdp__thumbs').on('click', '.pdp__shot', function () {
        const $clickedImg = $(this).find('.pdp__photo');
        const $mainShot = $('.pdp__shot--main');
        const $mainImg = $mainShot.find('.pdp__photo');
        if (!$clickedImg.length || !$mainImg.length) return;
        const curSrc = $mainImg.attr('src');
        const curAlt = $mainImg.attr('alt');
        const nextSrc = $clickedImg.attr('src');
        $mainImg.attr('src', nextSrc).attr('alt', $clickedImg.attr('alt'));
        $mainShot.attr('href', nextSrc);
        $clickedImg.attr('src', curSrc).attr('alt', curAlt);
    });

    $('.pdp__gallery').on('click', '.pdp__shot--main', function (event) {
        event.preventDefault();
        if (!$.fn.fancybox) return;
        const items = $('.pdp__gallery .pdp__photo').map((_, img) => ({
            src: $(img).attr('src'),
            opts: { caption: $(img).attr('alt') || '' }
        })).get();
        if (items.length) $.fancybox.open(items, fancyboxVi(lenis), 0);
    });

    if (!$bar.length) return;

    const setSticky = (on) => {
        $bar.toggleClass('pdp-sticky--visible', on);
        $html.toggleClass('page-pdp--sticky', on);
    };

    ScrollTrigger.create({
        trigger: $pdp[0],
        start: 'bottom top',
        onEnter: () => setSticky(true),
        onLeaveBack: () => setSticky(false)
    });

    const $stars = $('[data-review-stars]');
    const $rating = $('[data-review-rating]');
    $stars.on('click', '[data-star]', function (event) {
        event.preventDefault();
        const value = Number($(this).data('star'));
        $rating.val(value);
        $stars.find('[data-star]').each(function () {
            $(this).toggleClass('is-on', Number($(this).data('star')) <= value);
        });
    });

    $(document).on('submit', '.pdp-reviews__form', (event) => event.preventDefault());
}

function initOtherLines() {
    const $section = $('.other-lines');
    if (!$section.length) return;

    const $track = $section.find('.other-lines__track');
    const $prev = $section.find('.journey__nav-btn--prev');
    const $next = $section.find('.journey__nav-btn--next');

    const syncNav = (event) => {
        const index = event.item.index;
        const visible = event.page.size;
        const total = event.item.count;
        $prev.toggleClass('is-disabled', index <= 0);
        $next.toggleClass('is-disabled', index + visible >= total);
    };

    $track.owlCarousel({
        items: 4,
        margin: remToPx(1.667),
        loop: false,
        nav: false,
        dots: false,
        mouseDrag: true,
        touchDrag: true,
        smartSpeed: 450,
        responsive: {
            0: { items: 2 },
            576: { items: 2 },
            992: { items: 3 },
            1200: { items: 4 }
        },
        onInitialized: syncNav,
        onChanged: syncNav,
        onResized: () => ScrollTrigger.refresh()
    });

    $prev.on('click', () => $track.trigger('prev.owl.carousel'));
    $next.on('click', () => $track.trigger('next.owl.carousel'));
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

function initBackToTop(lenis) {
    let $wrap = $('.cta-sticky');
    if (!$wrap.length) {
        $wrap = $('<div>', { class: 'cta-sticky' }).appendTo('body');
    }
    let $btn = $wrap.find('.cta-sticky__btn--top');
    if (!$btn.length) {
        $btn = $('<a>', {
            class: 'cta-sticky__btn cta-sticky__btn--top',
            href: 'javascript:void(0)',
            role: 'button',
            'aria-label': 'Lên đầu trang'
        }).append($('<i>', { class: 'fal fa-arrow-up', 'aria-hidden': 'true' })).prependTo($wrap);
    }

    const sync = () => {
        $btn.toggleClass('is-visible', (window.scrollY || window.pageYOffset || 0) > 300);
    };

    $(window).on('scroll.backToTop', sync);
    sync();

    $btn.on('click', (event) => {
        event.preventDefault();
        const isHome = document.documentElement.classList.contains('page-home');

        if (!isHome) {
            if (lenis && typeof lenis.scrollTo === 'function') {
                lenis.start();
                lenis.scrollTo(0, { duration: 1.2, easing: (t) => 1 - Math.pow(1 - t, 4), force: true });
            } else {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
            return;
        }

        const jumpTop = () => {
            if (lenis && typeof lenis.scrollTo === 'function') {
                lenis.start();
                lenis.scrollTo(0, { immediate: true, force: true });
            } else {
                window.scrollTo(0, 0);
            }
            if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.update();
        };

        if (typeof gsap !== 'undefined') {
            gsap.killTweensOf(document.body);
            gsap.to(document.body, {
                opacity: 0,
                duration: 0.16,
                ease: 'power1.out',
                onComplete: () => {
                    jumpTop();
                    requestAnimationFrame(() => {
                        gsap.to(document.body, { opacity: 1, duration: 0.22, ease: 'power1.out', clearProps: 'opacity' });
                    });
                }
            });
        } else {
            jumpTop();
        }
    });
}

function initLoginModal(lenis) {
    let registerStep = 1;
    let forgotStep = 1;
    let resendTimer = 0;

    const startResendTimer = () => {
        window.clearInterval(resendTimer);
        let left = 60;
        const $resend = $('[data-forgot-resend]');
        const render = () => {
            $resend.text(left > 0 ? `Gửi lại (${left}s)` : 'Gửi lại')
                .toggleClass('is-disabled', left > 0);
        };
        render();
        resendTimer = window.setInterval(() => {
            left -= 1;
            render();
            if (left <= 0) window.clearInterval(resendTimer);
        }, 1000);
    };

    const forgotTitles = {
        1: 'Quên mật khẩu',
        2: 'Xác nhận tài khoản',
        3: 'Đặt lại mật khẩu'
    };

    const setForgotStep = (step) => {
        forgotStep = step;
        const $forgot = $('#forgotModal');
        $forgot.toggleClass('is-verify', step >= 2);
        $('#forgotModalTitle').text(forgotTitles[step] || forgotTitles[1]);
        $forgot.find('[data-forgot-pane]').removeClass('register-pane--active')
            .filter(`[data-forgot-pane="${step}"]`).addClass('register-pane--active');
        $forgot.find('input[name="email"]').prop('required', step === 1);
        $forgot.find('input[name="otp"]').prop('required', step === 2);
        $forgot.find('input[name="new_password"], input[name="confirm_new_password"]').prop('required', step === 3);
        if (step === 2) {
            const email = $.trim($forgot.find('input[name="email"]').val()) || 'username@gmail.com';
            $forgot.find('[data-forgot-email]').text(email);
            startResendTimer();
        } else {
            window.clearInterval(resendTimer);
        }
    };

    const registerTitles = {
        1: 'Đăng ký tài khoản',
        2: 'Tạo tài khoản',
        3: 'Thông tin chi tiết'
    };

    const syncRegisterRole = () => {
        const isCtv = $('#registerModal input[name="role"]:checked').val() === 'ctv';
        $('#registerModal').toggleClass('is-ctv', isCtv);
    };

    const setRegisterStep = (step) => {
        registerStep = step;
        const $reg = $('#registerModal');
        syncRegisterRole();
        $('#registerModalTitle').text(registerTitles[step] || registerTitles[1]);
        $reg.find('[data-step-tab]').each(function () {
            const tab = Number($(this).data('step-tab'));
            $(this)
                .toggleClass('register-steps__item--done', tab < step)
                .toggleClass('register-steps__item--active', tab === 1 && step === 1)
                .toggleClass('register-steps__item--current', tab === step && step > 1);
        });
        $reg.find('[data-step-pane]').removeClass('register-pane--active')
            .filter(`[data-step-pane="${step}"]`).addClass('register-pane--active');
        $reg.find('[data-step-pane] input, [data-step-pane] textarea').prop('required', false);
        $reg.find(`[data-step-pane="${step}"]`).find('input[name="phone"], input[name="fullname"], input[name="email"], input[name="password"], input[name="confirm_password"], input[name="cccd"], input[name="birthday"], textarea[name="address"], input[name="agree"]').prop('required', true);
    };

    const toggleModal = (id, open) => {
        const $modal = $(id);
        if (!$modal.length) return;
        $modal.toggleClass('login-modal--open', open).attr('aria-hidden', !open);
        syncScrollLock(lenis);
    };

    $(document).on('click', '.header__login-btn, [data-open-login]', (event) => {
        event.preventDefault();
        toggleModal('#registerModal', false);
        toggleModal('#registerSuccessModal', false);
        toggleModal('#forgotModal', false);
        toggleModal('#loginModal', true);
    });

    $(document).on('click', '[data-open-register]', (event) => {
        event.preventDefault();
        setRegisterStep(1);
        toggleModal('#loginModal', false);
        toggleModal('#registerSuccessModal', false);
        toggleModal('#forgotModal', false);
        toggleModal('#registerModal', true);
    });

    $(document).on('click', '[data-open-forgot]', (event) => {
        event.preventDefault();
        setForgotStep(1);
        toggleModal('#loginModal', false);
        toggleModal('#forgotModal', true);
    });

    $(document).on('click', '#loginClose, #loginBackdrop', (event) => {
        event.preventDefault();
        toggleModal('#loginModal', false);
    });

    $(document).on('click', '[data-register-close]', (event) => {
        event.preventDefault();
        toggleModal('#registerModal', false);
    });

    $(document).on('click', '[data-register-success-close]', (event) => {
        event.preventDefault();
        toggleModal('#registerSuccessModal', false);
    });

    $(document).on('click', '[data-forgot-close]', (event) => {
        event.preventDefault();
        toggleModal('#forgotModal', false);
    });

    $(document).on('keydown.loginModal', (event) => {
        if (event.key !== 'Escape') return;
        if ($('#loginModal').hasClass('login-modal--open')) toggleModal('#loginModal', false);
        if ($('#registerModal').hasClass('login-modal--open')) toggleModal('#registerModal', false);
        if ($('#registerSuccessModal').hasClass('login-modal--open')) toggleModal('#registerSuccessModal', false);
        if ($('#forgotModal').hasClass('login-modal--open')) toggleModal('#forgotModal', false);
    });

    $(document).on('click', '[data-forgot-resend]', (event) => {
        event.preventDefault();
        startResendTimer();
    });

    $(document).on('submit', '.forgot-modal__form', (event) => {
        event.preventDefault();
        if (forgotStep < 3) {
            setForgotStep(forgotStep + 1);
            return;
        }
        toggleModal('#forgotModal', false);
        toggleModal('#loginModal', true);
    });

    $(document).on('change', '#registerModal input[name="role"]', syncRegisterRole);

    $(document).on('click', '[data-register-prev]', (event) => {
        event.preventDefault();
        if (registerStep > 1) setRegisterStep(registerStep - 1);
    });

    $(document).on('submit', '.register-modal__form', (event) => {
        event.preventDefault();
        if (registerStep < 3) {
            setRegisterStep(registerStep + 1);
            return;
        }
        toggleModal('#registerModal', false);
        toggleModal('#registerSuccessModal', true);
    });

    const initBirthdayPicker = () => {
        const input = document.querySelector('#registerModal input[name="birthday"]');
        if (!input || input._flatpickr) return;

        const mountPicker = () => {
            if (typeof window.flatpickr !== 'function' || input._flatpickr) return;
            window.flatpickr(input, {
                locale: (window.flatpickr.l10ns && window.flatpickr.l10ns.vn) || 'default',
                dateFormat: 'd/m/Y',
                maxDate: 'today',
                disableMobile: true,
                allowInput: true,
                appendTo: document.body
            });
        };

        if (typeof window.flatpickr === 'function') {
            mountPicker();
            return;
        }

        if (!document.querySelector('link[data-flatpickr-css]')) {
            $('<link>', {
                rel: 'stylesheet',
                href: 'https://cdn.jsdelivr.net/npm/flatpickr@4.6.13/dist/flatpickr.min.css',
                'data-flatpickr-css': '1'
            }).appendTo('head');
        }

        if (!initLoginModal._loadingPicker) {
            initLoginModal._loadingPicker = $.getScript('https://cdn.jsdelivr.net/npm/flatpickr@4.6.13/dist/flatpickr.min.js')
                .then(() => $.getScript('https://cdn.jsdelivr.net/npm/flatpickr@4.6.13/dist/l10n/vn.js'));
        }
        initLoginModal._loadingPicker.then(mountPicker);
    };

    initBirthdayPicker();
    $(document).on('footer:ready', initBirthdayPicker);

    $(document).on('click', '.login-modal__eye', function (event) {
        event.preventDefault();
        const $input = $(this).siblings('.login-modal__control');
        const show = $input.attr('type') === 'password';
        $input.attr('type', show ? 'text' : 'password');
        $(this).find('i').toggleClass('fa-eye', !show).toggleClass('fa-eye-slash', show);
    });
}

$(function () {
    $(document).on('submit', '.footer__form, .checkout__form, .address-modal__form, .login-modal__form', (event) => event.preventDefault());
    gsap.registerPlugin(ScrollTrigger);
    const lenis = initLenis();
    const isHome = document.documentElement.classList.contains('page-home');
    initHeader(lenis);
    initLoginModal(lenis);
    initBackToTop(lenis);
    initSearch();
    initSearchResult();
    initCart(lenis);
    initMegamenu(lenis);
    initAddressModal(lenis);
    initAddressEllipsis();
    initOrderSuccess(lenis);
    initCatalog(lenis);
    initPdp(lenis);
    initOtherLines();
    initArticle(lenis);
    initPolicy();
    initLogos();
    initStores();

    let scrollStep = () => { };
    scrollStep.isMoving = () => false;
    scrollStep.settle = () => { };

    if (isHome) {
        initFormula();
        // scrollStep = initSectionScroll(lenis);
        initBanner(scrollStep);
        initProducts(scrollStep);
        initLine();
        initLab();
        initJourney();
        initNews();
    }

    initOrigin();
    initDirection();
    initGrowth();
    initVoices();
    initScience(lenis);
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
            if (isHome) scrollStep.settle();
        }, 200);
    };
    $(window).on('load', () => {
        ScrollTrigger.refresh();
        if (isHome) scrollStep.settle();
    });
    $('main img, main video').on('load', refreshScroll);
    ScrollTrigger.refresh();
});
