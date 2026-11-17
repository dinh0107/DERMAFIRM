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
                        <span class="header__lang-current">VIE</span>
                        <i class="fal fa-angle-down header__lang-caret"></i>
                    </a>
                    <div class="header__lang-dropdown d-flex flex-column">
                        <a href="javascript:void(0)" class="header__lang-item header__lang-item--active d-flex align-items-center justify-content-between" data-lang="vie" data-label="VIE" role="button">
                            <span>Tiếng Việt</span>
                            <span class="header__lang-radio" aria-hidden="true"></span>
                        </a>
                        <a href="javascript:void(0)" class="header__lang-item d-flex align-items-center justify-content-between" data-lang="eng" data-label="ENG" role="button">
                            <span>Tiếng Anh</span>
                            <span class="header__lang-radio" aria-hidden="true"></span>
                        </a>
                        <a href="javascript:void(0)" class="header__lang-item d-flex align-items-center justify-content-between" data-lang="kor" data-label="KOR" role="button">
                            <span>Tiếng Hàn</span>
                            <span class="header__lang-radio" aria-hidden="true"></span>
                        </a>
                    </div>
                </div>

                <a href="./dang-nhap.html" class="header__login-btn d-none d-md-flex align-items-center justify-content-center">Đăng nhập</a>
            </div>
        </div>
    </div>
</header>

<div class="search-drawer" id="searchDrawer" aria-hidden="true">
    <div class="search-drawer__body">
        <div class="search-drawer__top">
            <span class="search-drawer__title">Tìm kiếm sản phẩm</span>
            <a href="javascript:void(0)" class="search-drawer__close" id="searchClose" role="button" aria-label="Đóng tìm kiếm">
                <i class="fal fa-times"></i>
            </a>
        </div>
        <form class="search-drawer__form" action="./tim-kiem.html" method="GET">
            <input type="text" name="q" class="search-drawer__input" placeholder="Nhập từ khóa tìm kiếm..." autocomplete="off">
            <button type="submit" class="search-drawer__submit" aria-label="Tìm kiếm">
                <i class="fal fa-search"></i>
            </button>
        </form>
        <div class="search-drawer__popular">
            <span class="search-drawer__popular-label">Gợi ý tìm kiếm:</span>
            <a href="javascript:void(0)" class="search-drawer__popular-tag">Exosome Cera-HA</a>
            <a href="javascript:void(0)" class="search-drawer__popular-tag">Nano Liposome</a>
            <a href="javascript:void(0)" class="search-drawer__popular-tag">Melavita-C</a>
            <a href="javascript:void(0)" class="search-drawer__popular-tag">Azulene</a>
            <a href="javascript:void(0)" class="search-drawer__popular-tag">Peptide</a>
        </div>
    </div>
</div>

<div class="megamenu d-flex" id="megamenu" aria-hidden="true" data-lenis-prevent>
    <div class="megamenu__aside d-none d-lg-flex flex-column">
        <a href="./index.html" class="megamenu__logo" aria-label="DERMAFIRM Trang chủ">
            <img src="./images/logo-white.png" alt="DERMAFIRM Logo" class="d-block w-100" loading="lazy">
        </a>
        <img src="./images/menu-default.png" alt="DERMAFIRM" class="megamenu__preview" id="menuPreview" loading="lazy">
        <div class="megamenu__contact d-flex flex-column">
            <div class="megamenu__contact-item d-flex flex-column">
                <span class="megamenu__contact-label">Hotline</span>
                <a href="tel:0123456789" class="megamenu__contact-value">0123 456 789</a>
            </div>
            <div class="megamenu__contact-item d-flex flex-column">
                <span class="megamenu__contact-label">Email</span>
                <a href="mailto:info.dermafirm@gmail.com" class="megamenu__contact-value">info.dermafirm@gmail.com</a>
            </div>
            <div class="megamenu__contact-item d-flex flex-column">
                <span class="megamenu__contact-label">Địa chỉ</span>
                <span class="megamenu__contact-value">Số A, đường B, Thành phố Hà Nội</span>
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
                <a href="./gioi-thieu.html" class="megamenu__link" data-img="./images/menu-about.png">Giới thiệu về chúng tôi</a>
                <div class="megamenu__sub d-none d-lg-flex flex-column">
                    <a href="./gioi-thieu.html#bai-viet" class="megamenu__sub-link">Bài viết giới thiệu</a>
                    <a href="./gioi-thieu.html#doi-tac" class="megamenu__sub-link">Hệ thống đối tác</a>
                    <a href="./gioi-thieu.html#bao-chi" class="megamenu__sub-link">Báo chí nói về chúng tôi</a>
                </div>
            </div>
            <div class="megamenu__item">
                <a href="./cong-nghe.html" class="megamenu__link" data-img="./images/menu-tech.png">Công nghệ đột phá</a>
                <div class="megamenu__sub d-none d-lg-flex flex-column">
                    <a href="./cong-nghe.html#exosome" class="megamenu__sub-link" data-img="./images/menu-tech-exosome.png">Công nghệ Exosome thực vật</a>
                    <a href="./cong-nghe.html#nano-liposome" class="megamenu__sub-link">Công nghệ Nano Liposome</a>
                    <a href="./cong-nghe.html#microbiome" class="megamenu__sub-link">Công nghệ Microbiome</a>
                    <a href="./cong-nghe.html#peptide" class="megamenu__sub-link">Công nghệ Peptide tinh khiết</a>
                    <a href="./cong-nghe.html#khac" class="megamenu__sub-link">Các công nghệ khác</a>
                </div>
            </div>
            <div class="megamenu__item">
                <a href="./san-pham-chuyen-nghiep.html" class="megamenu__link" data-img="./images/menu-pro.png">Sản phẩm Chuyên nghiệp</a>
                <div class="megamenu__sub d-none d-lg-flex flex-column">
                    <a href="./san-pham.html?line=cera-ha" class="megamenu__sub-link">Exosome Cera-HA</a>
                    <a href="./san-pham.html?line=purifying-ac" class="megamenu__sub-link">Exosome Purifying AC</a>
                    <a href="./san-pham.html?line=melavita-c" class="megamenu__sub-link">Exosome Melavita-C</a>
                    <a href="./san-pham.html?line=ceramide" class="megamenu__sub-link">Ceramide</a>
                    <a href="./san-pham.html?line=azulene" class="megamenu__sub-link">Azulene</a>
                    <a href="./san-pham.html?line=rma" class="megamenu__sub-link">RMA</a>
                    <a href="./san-pham.html" class="megamenu__sub-link">Các sản phẩm khác</a>
                </div>
            </div>
            <div class="megamenu__item">
                <a href="./san-pham-homecare.html" class="megamenu__link" data-img="./images/menu-homecare.png">Sản phẩm Homecare</a>
                <div class="megamenu__sub d-none d-lg-flex flex-column">
                    <a href="./san-pham.html?cat=cleansing" class="megamenu__sub-link" data-img="./images/menu-homecare-cleansing.png">Làm sạch</a>
                    <a href="./san-pham.html?cat=soothing" class="megamenu__sub-link">Làm dịu và cân bằng</a>
                    <a href="./san-pham.html?cat=treatment" class="megamenu__sub-link">Dưỡng chuyên biệt</a>
                    <a href="./san-pham.html?cat=protection" class="megamenu__sub-link">Bảo vệ</a>
                    <a href="./san-pham.html?cat=recovery" class="megamenu__sub-link">Bổ sung phục hồi</a>
                </div>
            </div>
            <div class="megamenu__item">
                <a href="./chuyen-gia.html" class="megamenu__link" data-img="./images/menu-experts.png">Đội ngũ chuyên gia</a>
                <div class="megamenu__sub d-none d-lg-flex flex-column">
                    <a href="./chuyen-gia.html#chuyen-gia-a" class="megamenu__sub-link" data-img="./images/menu-expert-a.png">Chuyên gia A</a>
                    <a href="./chuyen-gia.html#chuyen-gia-b" class="megamenu__sub-link">Chuyên gia B</a>
                    <a href="./chuyen-gia.html#chuyen-gia-c" class="megamenu__sub-link">Chuyên gia C</a>
                </div>
            </div>
            <div class="megamenu__item">
                <a href="./chinh-sach.html" class="megamenu__link" data-img="./images/menu-default.png">Chính sách</a>
                <div class="megamenu__sub d-none d-lg-flex flex-column">
                    <a href="./chinh-sach.html#chinh-sach-1" class="megamenu__sub-link">Chính sách bảo mật</a>
                    <a href="./chinh-sach.html#chinh-sach-2" class="megamenu__sub-link">Chính sách vận chuyển</a>
                    <a href="./chinh-sach.html#chinh-sach-3" class="megamenu__sub-link">Chính sách đổi trả</a>
                </div>
            </div>
        </div>

        <div class="megamenu__bottom d-flex flex-column">
            <a href="./tin-tuc.html" class="megamenu__bottom-link">Tin tức</a>
            <a href="./lien-he.html" class="megamenu__bottom-link">Liên hệ</a>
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
                                    <a href="./gioi-thieu.html" class="footer__link">Giới thiệu về chúng tôi</a>
                                    <a href="./cong-nghe.html" class="footer__link">Công nghệ đột phá</a>
                                    <a href="./chuyen-gia.html" class="footer__link">Đội ngũ chuyên gia</a>
                                </div>
                            </div>
                            <div class="footer__col d-flex flex-column">
                                <div class="footer__col-title">SẢN PHẨM</div>
                                <div class="footer__links d-flex flex-column">
                                    <a href="./san-pham-chuyen-nghiep.html" class="footer__link">Sản phẩm Chuyên nghiệp</a>
                                    <a href="./san-pham-homecare.html" class="footer__link">Sản phẩm Homecare</a>
                                </div>
                            </div>
                            <div class="footer__col d-flex flex-column">
                                <div class="footer__col-title">CHÍNH SÁCH</div>
                                <div class="footer__links d-flex flex-column">
                                    <a href="./chinh-sach.html#bao-mat" class="footer__link">Chính sách bảo mật</a>
                                    <a href="./chinh-sach.html#dieu-khoan" class="footer__link">Điều khoản sử dụng</a>
                                    <a href="./chinh-sach.html#rieng-tu" class="footer__link">Chính sách quyền riêng tư</a>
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
                        <form class="footer__form d-flex flex-column" action="./lien-he.html" method="post">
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

