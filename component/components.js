(function () {
    const headerTemplate = `
<header class="header" id="mainHeader">
    <div class="container">
        <div class="d-flex justify-content-between">
            <div class="header__left d-flex">
                <a href="javascript:void(0)" class="header__menu-trigger d-flex align-items-center" id="menuToggle" role="button" aria-label="Mở Menu">
                    <span class="header__menu-icon d-flex flex-column">
                        <span class="header__menu-bar"></span>
                        <span class="header__menu-bar header__menu-bar--long"></span>
                        <span class="header__menu-bar"></span>
                    </span>
                    <span class="header__menu-text">MENU</span>
                </a>
                <div class="header__divider"></div>
            </div>

            <a href="./index.html" class="header__logo" aria-label="DERMAFIRM Trang chủ">
                <img src="./images/logo-white.png" alt="DERMAFIRM Logo" class="header__logo-img header__logo-img--white" loading="lazy">
                <img src="./images/logo-dark.png" alt="DERMAFIRM Logo" class="header__logo-img header__logo-img--dark" loading="lazy">
            </a>

            <div class="header__right d-flex align-items-center justify-content-end">
                <a href="javascript:void(0)" class="header__action-btn d-flex align-items-center justify-content-center" id="searchToggle" role="button" aria-label="Tìm kiếm">
                    <i class="fal fa-search"></i>
                </a>

                <a href="javascript:void(0)" class="header__action-btn d-flex align-items-center justify-content-center" id="cartToggle" role="button" aria-label="Giỏ hàng">
                    <i class="fal fa-shopping-cart"></i>
                    <span class="header__cart-badge d-flex align-items-center justify-content-center">3</span>
                </a>

                <div class="header__lang d-none d-md-block" id="langSelector">
                    <a href="javascript:void(0)" class="header__action-btn header__action-btn--lang d-flex align-items-center justify-content-center" id="langToggle" role="button" aria-label="Chọn ngôn ngữ">
                        <span class="header__lang-current">VN</span>
                        <i class="fal fa-angle-down header__lang-caret"></i>
                    </a>
                    <div class="header__lang-dropdown d-flex flex-column">
                        <a href="javascript:void(0)" class="header__lang-item header__lang-item--active d-flex align-items-center justify-content-between" data-lang="vie" data-label="VN" role="button">
                            <span>Tiếng Việt</span>
                            <span class="header__lang-radio" aria-hidden="true"></span>
                        </a>
                        <a href="javascript:void(0)" class="header__lang-item d-flex align-items-center justify-content-between" data-lang="eng" data-label="ENG" role="button">
                            <span>Tiếng Anh</span>
                            <span class="header__lang-radio" aria-hidden="true"></span>
                        </a>
                    </div>
                </div>

                <span class="header__login-btn d-none d-md-flex align-items-center justify-content-center">Đăng nhập</span>
            </div>
        </div>
    </div>

    <div class="search-drawer" id="searchDrawer" aria-hidden="true">
        <div class="container">
            <div class="search-drawer__top d-flex align-items-center justify-content-between">
                <span class="search-drawer__title">Tìm kiếm sản phẩm</span>
                <a href="javascript:void(0)" class="search-drawer__close d-flex align-items-center justify-content-center" id="searchClose" role="button" aria-label="Đóng tìm kiếm">
                    <i class="fal fa-times"></i>
                </a>
            </div>
            <form class="search-drawer__form d-flex" method="GET">
                <input type="text" name="q" class="search-drawer__input" placeholder="Nhập từ khóa tìm kiếm..." autocomplete="off">
                <button type="submit" class="search-drawer__submit d-flex align-items-center justify-content-center" aria-label="Tìm kiếm">
                    <i class="fal fa-search"></i>
                </button>
            </form>
            <div class="search-drawer__popular d-flex flex-wrap align-items-center">
                <span class="search-drawer__popular-label">Gợi ý tìm kiếm:</span>
                <a href="javascript:void(0)" class="search-drawer__popular-tag">Exosome Cera-HA</a>
                <a href="javascript:void(0)" class="search-drawer__popular-tag">Nano Liposome</a>
                <a href="javascript:void(0)" class="search-drawer__popular-tag">Melavita-C</a>
                <a href="javascript:void(0)" class="search-drawer__popular-tag">Azulene</a>
                <a href="javascript:void(0)" class="search-drawer__popular-tag">Peptide</a>
            </div>
        </div>
    </div>
</header>

<div class="megamenu d-flex" id="megamenu" aria-hidden="true" data-lenis-prevent>
    <div class="megamenu__aside d-none d-lg-flex flex-column">
        <a href="./index.html" class="megamenu__logo" aria-label="DERMAFIRM Trang chủ">
            <img src="./images/logo-white.png" alt="DERMAFIRM Logo" class="d-block w-100" loading="lazy">
        </a>
        <img src="./images/menu-default.png" alt="DERMAFIRM" class="megamenu__preview" id="menuPreview" loading="lazy">
        <div class="megamenu__contact d-flex flex-column">
            <div class="megamenu__contact-item d-flex flex-column">
                <span class="megamenu__contact-label">Hotline</span>
                <a href="tel:0911.966.116" class="megamenu__contact-value">0911.966.116</a>
            </div>
            <div class="megamenu__contact-item d-flex flex-column">
                <span class="megamenu__contact-label">Email</span>
                <a href="mailto:info.dermafirm@gmail.com" class="megamenu__contact-value">info.dermafirm@gmail.com</a>
            </div>
            <div class="megamenu__contact-item d-flex flex-column">
                <span class="megamenu__contact-label">Địa chỉ</span>
                <span class="megamenu__contact-value">Tòa C, Nhà khách La Thành, 226 Vạn Phúc, Ngọc Hà, Hà Nội </span>
            </div>
        </div>
    </div>

    <div class="megamenu__main d-flex flex-column">
        <div class="megamenu__top d-flex align-items-center justify-content-between">
            <span class="megamenu__heading">Navigation</span>
            <a href="javascript:void(0)" class="megamenu__close d-flex align-items-center justify-content-center" id="menuClose" role="button" aria-label="Đóng menu">
                <i class="fal fa-times"></i>
            </a>
        </div>

        <div class="megamenu__list">
            <div class="megamenu__item">
                <span class="megamenu__link" data-img="./images/menu-about.png">Giới thiệu về chúng tôi</span>
                <div class="megamenu__sub d-none d-lg-flex flex-column">
                    <span class="megamenu__sub-link">Bài viết giới thiệu</span>
                    <span class="megamenu__sub-link">Hệ thống đối tác</span>
                    <span class="megamenu__sub-link">Báo chí nói về chúng tôi</span>
                </div>
            </div>
            <div class="megamenu__item">
                <span class="megamenu__link" data-img="./images/menu-tech.png">Công nghệ đột phá</span>
                <div class="megamenu__sub d-none d-lg-flex flex-column">
                    <span class="megamenu__sub-link" data-img="./images/menu-tech-exosome.png">Công nghệ Exosome thực vật</span>
                    <span class="megamenu__sub-link">Công nghệ Nano Liposome</span>
                    <span class="megamenu__sub-link">Công nghệ Microbiome</span>
                    <span class="megamenu__sub-link">Công nghệ Peptide tinh khiết</span>
                    <span class="megamenu__sub-link">Các công nghệ khác</span>
                </div>
            </div>
            <div class="megamenu__item">
                <span class="megamenu__link" data-img="./images/menu-pro.png">Sản phẩm Chuyên nghiệp</span>
                <div class="megamenu__sub d-none d-lg-flex flex-column">
                    <span class="megamenu__sub-link">Exosome Cera-HA</span>
                    <span class="megamenu__sub-link">Exosome Purifying AC</span>
                    <span class="megamenu__sub-link">Exosome Melavita-C</span>
                    <span class="megamenu__sub-link">Ceramide</span>
                    <span class="megamenu__sub-link">Azulene</span>
                    <span class="megamenu__sub-link">RMA</span>
                    <span class="megamenu__sub-link">Các sản phẩm khác</span>
                </div>
            </div>
            <div class="megamenu__item">
                <span class="megamenu__link" data-img="./images/menu-homecare.png">Sản phẩm Homecare</span>
                <div class="megamenu__sub d-none d-lg-flex flex-column">
                    <span class="megamenu__sub-link" data-img="./images/menu-homecare-cleansing.png">Làm sạch</span>
                    <span class="megamenu__sub-link">Làm dịu và cân bằng</span>
                    <span class="megamenu__sub-link">Dưỡng chuyên biệt</span>
                    <span class="megamenu__sub-link">Bảo vệ</span>
                    <span class="megamenu__sub-link">Bổ sung phục hồi</span>
                </div>
            </div>
            <div class="megamenu__item">
                <span class="megamenu__link" data-img="./images/menu-experts.png">Đội ngũ chuyên gia</span>
                <div class="megamenu__sub d-none d-lg-flex flex-column">
                    <span class="megamenu__sub-link" data-img="./images/menu-expert-a.png">Chuyên gia A</span>
                    <span class="megamenu__sub-link">Chuyên gia B</span>
                    <span class="megamenu__sub-link">Chuyên gia C</span>
                </div>
            </div>
            <div class="megamenu__item">
                <span class="megamenu__link" data-img="./images/menu-default.png">Chính sách</span>
                <div class="megamenu__sub d-none d-lg-flex flex-column">
                    <span class="megamenu__sub-link">Chính sách bảo mật</span>
                    <span class="megamenu__sub-link">Chính sách vận chuyển</span>
                    <span class="megamenu__sub-link">Chính sách đổi trả</span>
                </div>
            </div>
        </div>

        <div class="megamenu__bottom d-flex flex-column">
            <span class="megamenu__bottom-link">Tin tức</span>
            <span class="megamenu__bottom-link">Liên hệ</span>
        </div>
    </div>
</div>
`;

    class AppHeader extends HTMLElement {
        connectedCallback() {
            this.innerHTML = headerTemplate;
        }
    }

    if (!customElements.get('app-header')) {
        customElements.define('app-header', AppHeader);
    }

    const footerTemplate = `
<footer class="footer">
    <img class="footer__banner-img w-100" src="./images/footer-banner.jpg" alt="Chăm sóc làn da cùng DERMAFIRM" loading="lazy">
    <div class="footer__bottom">
        <div class="container">
            <div class="footer__stage">
                <div class="footer__mark" aria-hidden="true">DERM<span class="footer__mark-a">A</span>FIRM</div>
                <div class="footer__body">
                    <div class="footer__main d-flex justify-content-between align-items-start">
                        <div class="footer__menus d-flex">
                            <div class="footer__col d-flex flex-column">
                                <div class="footer__col-title">DERMAFIRM</div>
                                <div class="footer__links d-flex flex-column">
                                    <span class="footer__link">Giới thiệu về chúng tôi</span>
                                    <span class="footer__link">Công nghệ đột phá</span>
                                    <span class="footer__link">Đội ngũ chuyên gia</span>
                                </div>
                            </div>
                            <div class="footer__col d-flex flex-column">
                                <div class="footer__col-title">SẢN PHẨM</div>
                                <div class="footer__links d-flex flex-column">
                                    <span class="footer__link">Sản phẩm Chuyên nghiệp</span>
                                    <span class="footer__link">Sản phẩm Homecare</span>
                                </div>
                            </div>
                            <div class="footer__col d-flex flex-column">
                                <div class="footer__col-title">CHÍNH SÁCH</div>
                                <div class="footer__links d-flex flex-column">
                                    <span class="footer__link">Chính sách bảo mật</span>
                                    <span class="footer__link">Điều khoản sử dụng</span>
                                    <span class="footer__link">Chính sách quyền riêng tư</span>
                                </div>
                            </div>
                            <div class="footer__col d-flex flex-column">
                                <div class="footer__col-title">KẾT NỐI</div>
                                <div class="footer__links d-flex flex-column">
                                    <a href="https://facebook.com" class="footer__link" target="_blank" rel="noopener noreferrer">Facebook</a>
                                    <a href="https://instagram.com" class="footer__link" target="_blank" rel="noopener noreferrer">Instagram</a>
                                    <a href="https://tiktok.com" class="footer__link" target="_blank" rel="noopener noreferrer">Tiktok</a>
                                </div>
                            </div>
                        </div>
                        <form class="footer__form d-flex flex-column" method="post">
                            <div class="footer__form-intro d-flex flex-column">
                                <div class="footer__form-title">Chăm sóc làn da của bạn mỗi ngày</div>
                                <div class="footer__form-desc">Hãy để lại thông tin, đội ngũ tư vấn của chúng tôi sẽ liên hệ trong thời gian sớm nhất, giải đáp mọi thắc mắc và đồng hành cùng bạn.</div>
                            </div>
                            <div class="footer__form-fields d-flex flex-column">
                                <div class="footer__form-row d-flex">
                                    <label class="footer__field">
                                        <input class="footer__input" type="text" name="name" placeholder="Họ và tên *" required autocomplete="name" aria-label="Họ và tên">
                                    </label>
                                    <label class="footer__field">
                                        <input class="footer__input" type="tel" name="phone" placeholder="Số điện thoại *" required autocomplete="tel" aria-label="Số điện thoại">
                                    </label>
                                </div>
                                <label class="footer__field footer__field--message">
                                    <textarea class="footer__input footer__input--message" name="message" rows="3" placeholder="Lời nhắn của bạn cho chúng tôi" aria-label="Lời nhắn"></textarea>
                                </label>
                            </div>
                            <button type="submit" class="footer__submit">Gửi thông tin</button>
                        </form>
                    </div>
                    <div class="footer__copy">Copyright 2026 by DERMAFIRM. All rights reserved.</div>
                </div>
            </div>
        </div>
    </div>
</footer>
`;

    class AppFooter extends HTMLElement {
        connectedCallback() {
            this.innerHTML = footerTemplate;
        }
    }

    if (!customElements.get('app-footer')) {
        customElements.define('app-footer', AppFooter);
    }
})();

