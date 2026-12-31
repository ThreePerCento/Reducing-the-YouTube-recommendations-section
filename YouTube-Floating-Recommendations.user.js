// ==UserScript==
// @name         YouTube Floating Recommendations
// @namespace    yt-floating-recommendations
// @version      4.5.2
// @description  Компактные плавающие рекомендации YouTube
// @author       ThreePerCento
// @homepageURL  https://github.com/ThreePerCento/YouTube-Floating-Recommendations.user.js
// @supportURL   https://github.com/ThreePerCento/YouTube-Floating-Recommendations.user.js/issues
// @updateURL    https://raw.githubusercontent.com/ThreePerCento/YouTube-Floating-Recommendations/main/YouTube-Floating-Recommendations.user.js
// @downloadURL  https://raw.githubusercontent.com/ThreePerCento/YouTube-Floating-Recommendations/main/YouTube-Floating-Recommendations.user.js
// @match        https://www.youtube.com/*
// @grant        GM_addStyle
// @run-at       document-idle
// ==/UserScript==

(() => {
    'use strict';

    const KEY = 'yt_fr_v4_settings';

    const defaults = {
        width: 300,
        top: 90,
        right: 15,
        hidden: false
    };

    let settings;

    try {
        settings = {
            ...defaults,
            ...JSON.parse(localStorage.getItem(KEY) || '{}')
        };
    } catch {
        settings = { ...defaults };
    }

    const save = () => {
        localStorage.setItem(KEY, JSON.stringify(settings));
    };

    GM_addStyle(`
        html.yt-fr4 #secondary {
            position: absolute !important;
            top: var(--fr-top, 90px) !important;
            right: var(--fr-right, 15px) !important;
            left: auto !important;

            width: var(--fr-width, 300px) !important;
            height: auto !important;
            max-height: none !important;

            min-width: 190px !important;
            max-width: 600px !important;

            overflow: visible !important;
            z-index: 9997 !important;

            box-sizing: border-box !important;
            padding: 10px !important;

            background: var(--yt-spec-base-background) !important;
            border-radius: 12px !important;
            box-shadow: 0 2px 15px #0005 !important;

            transform: translateY(var(--fr-scroll-offset, 0px)) !important;
        }

        /* Основное видео */

        html.yt-fr4 #primary {
            width: min(1280px, calc(100% - 40px)) !important;
            max-width: 1280px !important;

            margin-left: auto !important;
            margin-right: auto !important;

            transform: none !important;
            position: relative !important;
            left: auto !important;
            min-width: 0 !important;
            box-sizing: border-box !important;
        }

        /* Адаптивное освобождение места под рекомендации */

        html.yt-fr4:not(.yt-fr4-hidden):not(.yt-fr4-profile-open) #primary {
            width: min(
                1280px,
                calc(100% - var(--fr-width, 300px) - var(--fr-right, 15px) - 40px)
            ) !important;

            margin-left: auto !important;

            margin-right: calc(
                var(--fr-width, 300px) + var(--fr-right, 15px) + 20px
            ) !important;
        }

        /* Возврат обычного размера видео */

        html.yt-fr4.yt-fr4-hidden #primary,
        html.yt-fr4.yt-fr4-profile-open #primary {
            width: min(1280px, calc(100% - 40px)) !important;
            margin-left: auto !important;
            margin-right: auto !important;
        }

        html.yt-fr4 #secondary #contents {
            overflow: visible !important;
            max-height: none !important;
        }

        html.yt-fr4 #secondary::-webkit-scrollbar {
            display: none !important;
        }

        /* Горизонтальная прокрутка фильтров YouTube */

        html.yt-fr4 #secondary #chips,
        html.yt-fr4 #secondary yt-chip-cloud-renderer #chips,
        html.yt-fr4 #secondary ytd-feed-filter-chip-bar-renderer #chips {
            display: flex !important;
            flex-wrap: nowrap !important;

            overflow-x: auto !important;
            overflow-y: hidden !important;

            max-width: 100% !important;
            width: 100% !important;

            scrollbar-width: none !important;
            -ms-overflow-style: none !important;

            cursor: grab !important;
            user-select: none !important;
            -webkit-user-select: none !important;

            touch-action: pan-y !important;
            scroll-behavior: auto !important;
        }

        html.yt-fr4 #secondary #chips::-webkit-scrollbar {
            display: none !important;
        }

        html.yt-fr4 #secondary #chips.yt-fr4-dragging {
            cursor: grabbing !important;
        }

        html.yt-fr4 #secondary #chips > *,
        html.yt-fr4 #secondary #chips yt-chip-cloud-chip-renderer {
            flex-shrink: 0 !important;
        }

        /* Шапка рекомендаций */

        #yt-fr4-header {
            display: flex !important;
            align-items: center !important;
            justify-content: space-between !important;

            padding: 5px 3px 12px !important;
            margin-bottom: 10px !important;

            border-bottom: 1px solid #ffffff20 !important;

            cursor: grab !important;
            user-select: none !important;
        }

        #yt-fr4-header:active {
            cursor: grabbing !important;
        }

        /* Заголовок */

        #yt-fr4-header span {
            display: inline-flex !important;
            align-items: center !important;

            padding: 5px 10px !important;

            font-size: 13px !important;
            font-weight: 600 !important;

            color: #0f0f0f !important;
            background: #f2f2f2 !important;
            border: 1px solid #d0d0d0 !important;

            border-radius: 8px !important;
        }

        html[dark] #yt-fr4-header span {
            color: #ffffff !important;
            background: #272727 !important;
            border-color: #444444 !important;
        }

        /* Кнопка скрытия */

        #yt-fr4-hide {
            display: inline-flex !important;
            align-items: center !important;
            justify-content: center !important;

            width: 27px !important;
            height: 25px !important;
            padding: 0 !important;

            color: #0f0f0f !important;
            background: #f2f2f2 !important;
            border: 1px solid #d0d0d0 !important;
            border-radius: 6px !important;

            opacity: 0.85 !important;
            cursor: pointer !important;
            font-size: 19px !important;
            font-weight: 500 !important;

            transition: opacity .2s, background .2s !important;
        }

        #yt-fr4-hide:hover {
            opacity: 1 !important;
            background: #dedede !important;
        }

        html[dark] #yt-fr4-hide {
            color: #ffffff !important;
            background: #272727 !important;
            border-color: #444444 !important;
        }

        html[dark] #yt-fr4-hide:hover {
            background: #444444 !important;
        }

        /* Кнопка восстановления */

        #yt-fr4-restore {
            position: fixed !important;
            top: var(--fr-restore-top, 90px) !important;
            right: var(--fr-right, 15px) !important;
            bottom: auto !important;

            z-index: 2147483647 !important;

            width: 34px !important;
            height: 34px !important;

            display: inline-flex !important;
            align-items: center !important;
            justify-content: center !important;

            border: none !important;
            border-radius: 9px !important;

            color: white !important;
            background: rgba(40,40,40,0.45) !important;

            opacity: 0.4 !important;
            cursor: pointer !important;
            font-size: 20px !important;
            font-weight: 600 !important;

            transition: opacity .2s, background .2s !important;
        }

        #yt-fr4-restore:hover {
            opacity: 1 !important;
            background: rgba(70,70,70,0.9) !important;
        }

        /* Скрытие рекомендаций */

        html.yt-fr4.yt-fr4-hidden #secondary {
            display: none !important;
        }

        html.yt-fr4:not(.yt-fr4-hidden) #yt-fr4-restore {
            display: none !important;
        }

        /* При открытом меню профиля */

        html.yt-fr4.yt-fr4-profile-open #secondary {
            display: none !important;
        }

        html.yt-fr4.yt-fr4-profile-open #yt-fr4-restore {
            display: inline-flex !important;

            top: auto !important;
            bottom: 20px !important;
            right: 20px !important;
        }

        /* Возврат кнопки наверх */

        html.yt-fr4:not(.yt-fr4-profile-open) #yt-fr4-restore {
            top: var(--fr-restore-top, 90px) !important;
            bottom: auto !important;
            right: var(--fr-right, 15px) !important;
        }

        /* Изменение размера панели */

        #yt-fr4-resizer {
            position: absolute !important;
            right: 0 !important;
            bottom: 0 !important;

            width: 18px !important;
            height: 18px !important;

            cursor: ew-resize !important;
            z-index: 10000 !important;
        }

        #yt-fr4-resizer::after {
            content: '◢';
            position: absolute;
            right: 3px;
            bottom: 1px;
            color: #888;
            font-size: 13px;
        }
    `);

    /* Проверка видимости элемента */

    function isElementVisible(element) {
        if (!element) return false;

        const style = window.getComputedStyle(element);

        return style.display !== 'none' &&
               style.visibility !== 'hidden' &&
               element.getClientRects().length > 0;
    }

    /* Проверка открытия меню профиля */

    function isProfileMenuOpen() {
        const selectors = [
            'ytd-popup-container ytd-multi-page-menu-renderer',
            'ytd-popup-container ytd-active-account-header-renderer',
            'ytd-popup-container #header ytd-active-account-header-renderer'
        ];

        for (const selector of selectors) {
            const elements = document.querySelectorAll(selector);

            for (const element of elements) {
                if (isElementVisible(element)) {
                    return true;
                }
            }
        }

        return false;
    }

    /* Получение исходной координаты панели */

    function getDocumentTop(element) {
        let top = 0;
        let current = element;

        while (current) {
            top += current.offsetTop;
            current = current.offsetParent;
        }

        return top;
    }

    /* Защита от наложения на верхнюю шапку */

    function updateScrollPosition() {
        const panel = document.querySelector('#secondary');
        const header = document.querySelector('#masthead-container');

        if (!panel || !header) return;

        if (settings.hidden || isProfileMenuOpen()) {
            panel.style.setProperty('--fr-scroll-offset', '0px');
            return;
        }

        const headerBottom = Math.max(
            0,
            header.getBoundingClientRect().bottom
        );

        const panelDocumentTop = getDocumentTop(panel);
        const naturalPanelTop = panelDocumentTop - window.scrollY;
        const gap = 12;

        const offset = Math.max(
            0,
            headerBottom + gap - naturalPanelTop
        );

        panel.style.setProperty(
            '--fr-scroll-offset',
            offset + 'px'
        );
    }

    /* Обновление положения при прокрутке */

    let scrollScheduled = false;

    function scheduleScrollUpdate() {
        if (scrollScheduled) return;

        scrollScheduled = true;

        requestAnimationFrame(() => {
            scrollScheduled = false;
            updateScrollPosition();
        });
    }

    window.addEventListener(
        'scroll',
        scheduleScrollUpdate,
        { passive: true }
    );

    window.addEventListener(
        'resize',
        scheduleScrollUpdate
    );

    /* Применение настроек */

    function apply() {
        const root = document.documentElement;

        root.classList.add('yt-fr4');

        root.classList.toggle(
            'yt-fr4-hidden',
            settings.hidden
        );

        root.classList.toggle(
            'yt-fr4-profile-open',
            isProfileMenuOpen()
        );

        root.style.setProperty(
            '--fr-width',
            settings.width + 'px'
        );

        root.style.setProperty(
            '--fr-top',
            settings.top + 'px'
        );

        root.style.setProperty(
            '--fr-right',
            settings.right + 'px'
        );

        /*
         * Ограничиваем высоту кнопки восстановления.
         * Она всегда будет минимум на 20px ниже шапки YouTube.
         */

        const header = document.querySelector('#masthead-container');

        const headerBottom = header
            ? Math.max(0, header.getBoundingClientRect().bottom)
            : 70;

        const restoreTop = Math.max(
            settings.top,
            headerBottom + 20
        );

        root.style.setProperty(
            '--fr-restore-top',
            restoreTop + 'px'
        );

        updateScrollPosition();
    }

    /* Создание кнопки восстановления */

    function createRestore() {
        if (document.getElementById('yt-fr4-restore')) return;

        const button = document.createElement('button');

        button.id = 'yt-fr4-restore';
        button.textContent = '←';
        button.title = 'Показать рекомендации';

        button.addEventListener('click', () => {
            settings.hidden = false;
            save();
            apply();
        });

        document.body.appendChild(button);
    }

    /* Горизонтальное перетаскивание фильтров */

    function enableChipDragging(panel) {
        const selectors = [
            'ytd-feed-filter-chip-bar-renderer #chips',
            'yt-chip-cloud-renderer #chips',
            '#chips.yt-chip-cloud-renderer',
            '#chips'
        ];

        const containers = new Set();

        for (const selector of selectors) {
            panel.querySelectorAll(selector).forEach(element => {
                if (element.scrollWidth > element.clientWidth) {
                    containers.add(element);
                }
            });
        }

        containers.forEach(container => {
            if (container.dataset.ytFrDragBound === 'true') return;

            container.dataset.ytFrDragBound = 'true';

            let startX = 0;
            let startScrollLeft = 0;
            let dragging = false;
            let pointerId = null;
            let suppressClick = false;

            container.addEventListener('pointerdown', e => {
                if (e.pointerType === 'mouse' && e.button !== 0) return;

                startX = e.clientX;
                startScrollLeft = container.scrollLeft;
                dragging = false;
                pointerId = e.pointerId;
            });

            window.addEventListener('pointermove', e => {
                if (pointerId === null || e.pointerId !== pointerId) return;

                const deltaX = e.clientX - startX;

                if (!dragging && Math.abs(deltaX) > 5) {
                    dragging = true;
                    container.classList.add('yt-fr4-dragging');
                }

                if (dragging) {
                    if (e.cancelable) e.preventDefault();

                    container.scrollLeft = startScrollLeft - deltaX;
                }
            }, { passive: false });

            const stopDragging = e => {
                if (pointerId === null) return;
                if (e && e.pointerId !== pointerId) return;

                if (dragging) {
                    suppressClick = true;

                    setTimeout(() => {
                        suppressClick = false;
                    }, 250);
                }

                dragging = false;
                pointerId = null;

                container.classList.remove('yt-fr4-dragging');
            };

            window.addEventListener('pointerup', stopDragging);
            window.addEventListener('pointercancel', stopDragging);

            container.addEventListener('click', e => {
                if (!suppressClick) return;

                e.preventDefault();
                e.stopPropagation();
                e.stopImmediatePropagation();

                suppressClick = false;
            }, true);
        });
    }

    /* Создание панели рекомендаций */

    function createPanel() {
        const panel = document.querySelector('#secondary');

        if (!panel) return;

        if (!panel.querySelector('#yt-fr4-header')) {
            const header = document.createElement('div');

            header.id = 'yt-fr4-header';

            const title = document.createElement('span');
            title.textContent = 'Рекомендации';

            const hide = document.createElement('button');

            hide.id = 'yt-fr4-hide';
            hide.textContent = '×';
            hide.title = 'Скрыть рекомендации';

            hide.addEventListener('click', () => {
                settings.hidden = true;
                save();
                apply();
            });

            header.append(title, hide);
            panel.prepend(header);

            /* Перемещение панели за шапку */

            header.addEventListener('pointerdown', e => {
                if (e.target.closest('button')) return;
                if (e.button !== 0) return;

                e.preventDefault();

                const startX = e.clientX;
                const startY = e.clientY;

                const startRight = settings.right;
                const startTop = settings.top;

                const move = ev => {
                    settings.right = Math.max(
                        0,
                        Math.min(
                            window.innerWidth - 190,
                            startRight - (ev.clientX - startX)
                        )
                    );

                    settings.top = Math.max(
                        0,
                        startTop + (ev.clientY - startY)
                    );

                    apply();
                };

                const stop = () => {
                    window.removeEventListener('pointermove', move);
                    window.removeEventListener('pointerup', stop);
                    save();
                };

                window.addEventListener('pointermove', move);
                window.addEventListener('pointerup', stop);
            });
        }

        /* Изменение ширины панели */

        if (!panel.querySelector('#yt-fr4-resizer')) {
            const grip = document.createElement('div');

            grip.id = 'yt-fr4-resizer';
            panel.appendChild(grip);

            grip.addEventListener('pointerdown', e => {
                e.preventDefault();

                const startX = e.clientX;
                const startWidth = settings.width;

                const move = ev => {
                    settings.width = Math.max(
                        190,
                        Math.min(
                            600,
                            startWidth + startX - ev.clientX
                        )
                    );

                    apply();
                };

                const stop = () => {
                    window.removeEventListener('pointermove', move);
                    window.removeEventListener('pointerup', stop);
                    save();
                };

                window.addEventListener('pointermove', move);
                window.addEventListener('pointerup', stop);
            });
        }

        /* Включение перетаскивания фильтров */

        enableChipDragging(panel);

        apply();
    }

    /* Обновление */

    function update() {
        createRestore();
        createPanel();
        apply();
    }

    /* Планирование обновления */

    let scheduled = false;

    function scheduleUpdate() {
        if (scheduled) return;

        scheduled = true;

        requestAnimationFrame(() => {
            scheduled = false;
            update();
        });
    }

    /* Наблюдение за изменениями YouTube */

    const observer = new MutationObserver(records => {
        const relevant = records.some(record => {
            const target = record.target;

            if (
                target.nodeType === 1 &&
                (
                    target.closest('#secondary') ||
                    target.closest('#yt-fr4-restore') ||
                    target === document.documentElement
                )
            ) {
                return false;
            }

            return true;
        });

        if (relevant) {
            scheduleUpdate();
        }
    });

    observer.observe(document.documentElement, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: [
            'class',
            'style',
            'hidden',
            'aria-expanded'
        ]
    });

    update();

})();
