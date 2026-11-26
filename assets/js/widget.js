/**
 * GR Review Widget v2.0 - Standalone Embed Script
 * Free Google Reviews Widget Generator
 * https://besthelptool.com/grreview
 */
(function() {
    'use strict';

    if (window.__GR_REVIEW_WIDGET_LOADED__) return;
    window.__GR_REVIEW_WIDGET_LOADED__ = true;

    // Detect base URL of script
    var currentScript = document.currentScript || (function() {
        var scripts = document.getElementsByTagName('script');
        for (var i = scripts.length - 1; i >= 0; i--) {
            if (scripts[i].src && scripts[i].src.indexOf('widget.js') !== -1) {
                return scripts[i];
            }
        }
        return null;
    })();

    var scriptBaseUrl = 'https://besthelptool.com/grreview';
    if (currentScript && currentScript.src) {
        var urlParts = currentScript.src.split('/');
        urlParts.pop(); // remove widget.js
        scriptBaseUrl = urlParts.join('/');
    }

    // Google Logo SVG
    var GOOGLE_SVG = '<svg class="grr-google-icon" viewBox="0 0 24 24" width="20" height="20" aria-label="Google" xmlns="http://www.w3.org/2000/svg"><path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24Z"/><path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.98 0 12s.45 3.82 1.25 5.42l4.03-3.15Z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98Z"/></svg>';

    // Star SVGs
    function renderStars(rating, starColor) {
        var color = starColor || '#fbbc04';
        var rounded = Math.round(rating * 2) / 2;
        var html = '<div class="grr-stars" style="color:' + color + ';">';
        for (var i = 1; i <= 5; i++) {
            if (i <= rounded) {
                // Full star
                html += '<svg class="grr-star grr-star-full" viewBox="0 0 20 20" fill="currentColor" width="16" height="16"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>';
            } else if (i - 0.5 === rounded) {
                // Half star
                html += '<svg class="grr-star grr-star-half" viewBox="0 0 20 20" fill="currentColor" width="16" height="16"><defs><linearGradient id="grrHalfGrad"><stop offset="50%" stop-color="' + color + '"/><stop offset="50%" stop-color="#d1d5db"/></linearGradient></defs><path fill="url(#grrHalfGrad)" d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>';
            } else {
                // Empty star
                html += '<svg class="grr-star grr-star-empty" viewBox="0 0 20 20" fill="#e5e7eb" width="16" height="16"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>';
            }
        }
        html += '</div>';
        return html;
    }

    // Verified badge SVG
    var VERIFIED_SVG = '<span class="grr-verified" title="Verified Google Review"><svg viewBox="0 0 16 16" width="14" height="14" fill="#10b981"><path fill-rule="evenodd" d="M8 0c-.69 0-1.35.31-1.8.84l-.87 1.02c-.36.43-.88.68-1.44.7l-1.34.05a2.38 2.38 0 0 0-2.3 2.3l.05 1.34c.02.56-.23 1.08-.7 1.44L.84 8.56a2.37 2.37 0 0 0 0 3.6l1.02.87c.43.36.68.88.7 1.44l.05 1.34a2.38 2.38 0 0 0 2.3 2.3l1.34-.05c.56-.02 1.08.23 1.44.7l.87 1.02c.9 1.06 2.7 1.06 3.6 0l.87-1.02c.36-.43.88-.68 1.44-.7l1.34-.05a2.38 2.38 0 0 0 2.3-2.3l-.05-1.34c-.02-.56.23-1.08.7-1.44l1.02-.87a2.37 2.37 0 0 0 0-3.6l-1.02-.87c-.43-.36-.68-.88-.7-1.44l-.05-1.34a2.38 2.38 0 0 0-2.3-2.3l-1.34.05c-.56.02-1.08-.23-1.44-.7L9.8.84A2.37 2.37 0 0 0 8 0Zm2.96 5.24a.75.75 0 0 1 .08 1.06l-3.5 4a.75.75 0 0 1-1.08.05L4.46 8.35a.75.75 0 0 1 1.08-1.04l1.4 1.45 2.96-3.44a.75.75 0 0 1 1.06-.08Z"/></svg> Verified</span>';

    // Injected CSS
    function injectStyles() {
        if (document.getElementById('grr-widget-styles')) return;
        var style = document.createElement('style');
        style.id = 'grr-widget-styles';
        style.textContent = `
            .grr-widget-container {
                font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
                box-sizing: border-box;
                width: 100%;
                line-height: 1.5;
                color: #1e293b;
                -webkit-font-smoothing: antialiased;
            }
            .grr-widget-container * {
                box-sizing: border-box;
            }
            /* Dark Mode Support */
            .grr-theme-dark {
                color: #f1f5f9;
            }
            .grr-theme-dark .grr-header,
            .grr-theme-dark .grr-card {
                background: #1e293b !important;
                border-color: #334155 !important;
                color: #f1f5f9 !important;
            }
            .grr-theme-dark .grr-review-text {
                color: #cbd5e1 !important;
            }
            .grr-theme-dark .grr-review-date {
                color: #94a3b8 !important;
            }
            .grr-theme-dark .grr-btn-write {
                background: #334155 !important;
                color: #f1f5f9 !important;
                border-color: #475569 !important;
            }
            .grr-theme-dark .grr-btn-write:hover {
                background: #475569 !important;
            }

            /* Header Section */
            .grr-header {
                display: flex;
                align-items: center;
                justify-content: space-between;
                flex-wrap: wrap;
                gap: 16px;
                padding: 16px 20px;
                background: #ffffff;
                border: 1px solid #e2e8f0;
                border-radius: var(--grr-radius, 16px);
                margin-bottom: 20px;
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.03);
            }
            .grr-header-left {
                display: flex;
                align-items: center;
                gap: 14px;
            }
            .grr-header-info h4 {
                margin: 0;
                font-size: 16px;
                font-weight: 700;
                letter-spacing: -0.01em;
            }
            .grr-header-stats {
                display: flex;
                align-items: center;
                gap: 8px;
                margin-top: 4px;
                font-size: 13px;
                color: #64748b;
            }
            .grr-score-badge {
                font-weight: 700;
                color: #0f172a;
                font-size: 15px;
            }
            .grr-theme-dark .grr-score-badge {
                color: #f8fafc;
            }
            .grr-btn-write {
                display: inline-flex;
                align-items: center;
                gap: 6px;
                padding: 8px 16px;
                font-size: 13px;
                font-weight: 600;
                color: #1a73e8;
                background: #eff6ff;
                border: 1px solid #bfdbfe;
                border-radius: 999px;
                text-decoration: none;
                transition: all 0.2s ease;
                cursor: pointer;
            }
            .grr-btn-write:hover {
                background: #dbeafe;
                transform: translateY(-1px);
            }

            /* Stars & Verified */
            .grr-stars {
                display: inline-flex;
                align-items: center;
                gap: 2px;
            }
            .grr-star {
                display: block;
            }
            .grr-verified {
                display: inline-flex;
                align-items: center;
                gap: 4px;
                font-size: 11px;
                color: #059669;
                font-weight: 600;
                background: #ecfdf5;
                padding: 2px 8px;
                border-radius: 999px;
                margin-left: 6px;
            }
            .grr-theme-dark .grr-verified {
                background: rgba(16, 185, 129, 0.2);
                color: #34d399;
            }

            /* Review Card Base */
            .grr-card {
                background: #ffffff;
                border: 1px solid #e2e8f0;
                border-radius: var(--grr-radius, 16px);
                padding: 20px;
                box-shadow: var(--grr-shadow, 0 4px 16px rgba(0, 0, 0, 0.04));
                display: flex;
                flex-direction: column;
                justify-content: space-between;
                position: relative;
                transition: transform 0.2s ease, box-shadow 0.2s ease;
            }
            .grr-card:hover {
                transform: translateY(-2px);
                box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
            }
            .grr-card-head {
                display: flex;
                align-items: center;
                justify-content: space-between;
                margin-bottom: 12px;
            }
            .grr-author-meta {
                display: flex;
                align-items: center;
                gap: 12px;
            }
            .grr-avatar {
                width: 42px;
                height: 42px;
                border-radius: 50%;
                object-fit: cover;
                background: #e2e8f0;
                border: 2px solid #ffffff;
                box-shadow: 0 2px 6px rgba(0,0,0,0.06);
            }
            .grr-author-details h5 {
                margin: 0;
                font-size: 14px;
                font-weight: 600;
                display: flex;
                align-items: center;
            }
            .grr-review-date {
                font-size: 12px;
                color: #64748b;
                margin-top: 2px;
            }
            .grr-review-text {
                font-size: 14px;
                line-height: 1.6;
                color: #334155;
                margin: 10px 0 0;
                flex-grow: 1;
            }
            .grr-review-text.grr-clamped {
                display: -webkit-box;
                -webkit-line-clamp: 4;
                -webkit-box-orient: vertical;
                overflow: hidden;
            }
            .grr-read-more {
                color: #2563eb;
                font-size: 12px;
                font-weight: 600;
                cursor: pointer;
                background: none;
                border: 0;
                padding: 4px 0 0;
                display: inline-block;
            }

            /* Layout: Carousel */
            .grr-carousel-wrapper {
                position: relative;
                overflow: hidden;
                width: 100%;
                padding: 4px 0 16px;
            }
            .grr-carousel-track {
                display: flex;
                gap: 16px;
                transition: transform 0.35s cubic-bezier(0.4, 0, 0.2, 1);
                will-change: transform;
            }
            .grr-carousel-track > .grr-card {
                flex: 0 0 calc(33.333% - 11px);
                min-width: 280px;
            }
            @media (max-width: 900px) {
                .grr-carousel-track > .grr-card {
                    flex: 0 0 calc(50% - 8px);
                }
            }
            @media (max-width: 600px) {
                .grr-carousel-track > .grr-card {
                    flex: 0 0 100%;
                    min-width: 100%;
                }
            }
            .grr-carousel-controls {
                display: flex;
                justify-content: center;
                align-items: center;
                gap: 12px;
                margin-top: 14px;
            }
            .grr-nav-btn {
                width: 38px;
                height: 38px;
                border-radius: 50%;
                background: #ffffff;
                border: 1px solid #cbd5e1;
                display: flex;
                align-items: center;
                justify-content: center;
                color: #334155;
                cursor: pointer;
                transition: all 0.2s ease;
                box-shadow: 0 2px 6px rgba(0,0,0,0.05);
            }
            .grr-nav-btn:hover:not(:disabled) {
                background: #f8fafc;
                border-color: #94a3b8;
                transform: scale(1.05);
            }
            .grr-nav-btn:disabled {
                opacity: 0.4;
                cursor: not-allowed;
            }
            .grr-dots {
                display: flex;
                gap: 6px;
            }
            .grr-dot {
                width: 8px;
                height: 8px;
                border-radius: 50%;
                background: #cbd5e1;
                cursor: pointer;
                transition: all 0.2s ease;
            }
            .grr-dot.active {
                background: #1a73e8;
                width: 20px;
                border-radius: 10px;
            }

            /* Layout: Grid */
            .grr-grid {
                display: grid;
                grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
                gap: 18px;
            }

            /* Layout: List */
            .grr-list {
                display: flex;
                flex-direction: column;
                gap: 16px;
            }

            /* Layout: Compact Badge */
            .grr-badge-pill {
                display: inline-flex;
                align-items: center;
                gap: 12px;
                padding: 10px 18px;
                background: #ffffff;
                border: 1px solid #e2e8f0;
                border-radius: 999px;
                box-shadow: 0 4px 14px rgba(0,0,0,0.05);
                text-decoration: none;
                color: inherit;
                cursor: pointer;
                transition: transform 0.2s ease, box-shadow 0.2s ease;
            }
            .grr-badge-pill:hover {
                transform: translateY(-2px);
                box-shadow: 0 8px 20px rgba(0,0,0,0.08);
            }
            .grr-avatar-stack {
                display: flex;
                margin-left: 4px;
            }
            .grr-avatar-stack img {
                width: 28px;
                height: 28px;
                border-radius: 50%;
                border: 2px solid #ffffff;
                margin-left: -8px;
                object-fit: cover;
            }
            .grr-avatar-stack img:first-child {
                margin-left: 0;
            }

            /* Layout: Floating Badge */
            .grr-floating-wrap {
                position: fixed;
                bottom: 24px;
                right: 24px;
                z-index: 99999;
                font-family: inherit;
            }
            .grr-floating-wrap.grr-float-left {
                right: auto;
                left: 24px;
            }
            .grr-floating-btn {
                display: flex;
                align-items: center;
                gap: 10px;
                padding: 12px 20px;
                background: #ffffff;
                border: 1px solid #e2e8f0;
                border-radius: 999px;
                box-shadow: 0 10px 30px rgba(0, 0, 0, 0.12), 0 0 0 1px rgba(0,0,0,0.04);
                cursor: pointer;
                transition: all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
            }
            .grr-floating-btn:hover {
                transform: scale(1.04);
            }
            .grr-float-drawer {
                position: absolute;
                bottom: calc(100% + 14px);
                right: 0;
                width: 360px;
                max-width: calc(100vw - 48px);
                max-height: 480px;
                overflow-y: auto;
                background: #ffffff;
                border: 1px solid #e2e8f0;
                border-radius: 18px;
                box-shadow: 0 20px 45px rgba(0, 0, 0, 0.18);
                padding: 16px;
                display: none;
                flex-direction: column;
                gap: 12px;
                animation: grrSlideUp 0.25s ease forwards;
            }
            .grr-floating-wrap.grr-float-left .grr-float-drawer {
                right: auto;
                left: 0;
            }
            .grr-float-drawer.is-open {
                display: flex;
            }
            @keyframes grrSlideUp {
                from { opacity: 0; transform: translateY(12px); }
                to { opacity: 1; transform: translateY(0); }
            }
            .grr-drawer-close {
                align-self: flex-end;
                background: none;
                border: 0;
                font-size: 18px;
                color: #64748b;
                cursor: pointer;
                padding: 2px 6px;
            }

            /* Branding note */
            .grr-powered-by {
                text-align: right;
                font-size: 11px;
                color: #94a3b8;
                margin-top: 10px;
                display: block;
                text-decoration: none;
            }
            .grr-powered-by:hover {
                color: #64748b;
            }
        `;
        document.head.appendChild(style);
    }

    // Built-in Demo Presets (5 distinct, authentic reviews per business category)
    var PRESETS = {
        preset_dental: {
            business_name: 'BrightSmile Dental Studio',
            rating: 4.9,
            total_reviews: 184,
            google_url: 'https://maps.google.com',
            star_color: '#fbbc04',
            accent_color: '#1a73e8',
            border_radius: '16px',
            toggles: { show_header: true, show_google_logo: true, show_write_review: true, show_stars: true, show_avatars: true, show_verified: true, show_date: true, truncate_text: true },
            reviews: [
                {
                    author: 'Sarah Jenkins',
                    rating: 5,
                    date: '2 days ago',
                    verified: true,
                    text: 'Dr. Patel and the entire dental team are extraordinary! Completely pain-free teeth whitening and filling. Best dental clinic I have ever visited.'
                },
                {
                    author: 'Michael Chang',
                    rating: 5,
                    date: '1 week ago',
                    verified: true,
                    text: 'Brought my family here for routine cleanings and orthodontic checkups. Modern clinic, advanced equipment, and the staff treats you like royalty.'
                },
                {
                    author: 'Emily Rodriguez',
                    rating: 5,
                    date: '2 weeks ago',
                    verified: true,
                    text: 'I used to suffer from severe dental anxiety, but the hygienists here were remarkably gentle, patient, and compassionate. 5 stars without hesitation!'
                },
                {
                    author: 'David Kowalski',
                    rating: 5,
                    date: '3 weeks ago',
                    verified: true,
                    text: 'Clean, punctual, and highly professional. Transparent pricing with zero hidden fees. Highly recommend BrightSmile to everyone seeking quality care.'
                },
                {
                    author: 'Jessica Taylor',
                    rating: 4,
                    date: '1 month ago',
                    verified: true,
                    text: 'Great root canal procedure done quickly with zero discomfort. Scheduling was super smooth on their mobile booking system. Very pleased with results.'
                }
            ]
        },
        preset_bakery: {
            business_name: 'Artisan Bakery & Cafe',
            rating: 4.9,
            total_reviews: 312,
            google_url: 'https://maps.google.com',
            star_color: '#f59e0b',
            accent_color: '#d97706',
            border_radius: '16px',
            toggles: { show_header: true, show_google_logo: true, show_write_review: true, show_stars: true, show_avatars: true, show_verified: true, show_date: true, truncate_text: true },
            reviews: [
                {
                    author: 'Chloe Bennett',
                    rating: 5,
                    date: 'Yesterday',
                    verified: true,
                    text: 'Hands down the crispiest, flakiest almond croissants in the city! Arrive early in the morning before they sell out. The espresso is divine.'
                },
                {
                    author: 'Antoine Dubois',
                    rating: 5,
                    date: '3 days ago',
                    verified: true,
                    text: 'Authentic French sourdough baguette with the perfect crisp crust and airy open crumb. Reminds me of traditional neighborhood bakeries in Paris.'
                },
                {
                    author: 'Sophia Martinez',
                    rating: 5,
                    date: '1 week ago',
                    verified: true,
                    text: 'Ordered a custom three-tier red velvet birthday cake for my sister. Not only was it stunningly gorgeous, but every single guest devoured their slice!'
                },
                {
                    author: 'Liam O\'Connor',
                    rating: 5,
                    date: '2 weeks ago',
                    verified: true,
                    text: 'Cozy atmosphere, stellar cold brew coffee, and the cinnamon cardamom brioche rolls are out of this world. My absolute favorite weekend spot.'
                },
                {
                    author: 'Hannah Miller',
                    rating: 4,
                    date: '3 weeks ago',
                    verified: true,
                    text: 'Warm friendly baristas, fresh daily organic ingredients, and a heavenly aroma the moment you walk through the doors. A neighborhood gem!'
                }
            ]
        },
        preset_law: {
            business_name: 'Summit Legal Partners',
            rating: 5.0,
            total_reviews: 96,
            google_url: 'https://maps.google.com',
            star_color: '#fbbc04',
            accent_color: '#0f766e',
            border_radius: '16px',
            toggles: { show_header: true, show_google_logo: true, show_write_review: true, show_stars: true, show_avatars: true, show_verified: true, show_date: true, truncate_text: true },
            reviews: [
                {
                    author: 'Robert Sterling',
                    rating: 5,
                    date: '4 days ago',
                    verified: true,
                    text: 'Summit Legal resolved our complex commercial lease dispute swiftly and saved our company thousands. Unmatched corporate litigators and counsel.'
                },
                {
                    author: 'Elena Rostova',
                    rating: 5,
                    date: '1 week ago',
                    verified: true,
                    text: 'Attorney Vance provided crystal-clear corporate guidance during our Series A funding round. Exceptionally responsive, strategic, and sharp.'
                },
                {
                    author: 'James Harrington',
                    rating: 5,
                    date: '2 weeks ago',
                    verified: true,
                    text: 'True professionals from start to finish. They handled our trademark registration effortlessly and kept us thoroughly informed at every stage.'
                },
                {
                    author: 'Devon Miller',
                    rating: 5,
                    date: '1 month ago',
                    verified: true,
                    text: 'Incredible courtroom advocacy and meticulous attention to contract details. You definitely want Summit Legal standing in your corner.'
                },
                {
                    author: 'Amanda Pierce',
                    rating: 5,
                    date: '1 month ago',
                    verified: true,
                    text: 'Strategic, trustworthy, and deeply knowledgeable in intellectual property and compliance. They genuinely care about protecting our interests.'
                }
            ]
        }
    };

    // Main Widget Initializer
    function initWidgets() {
        injectStyles();

        var containers = document.querySelectorAll('#gr-review-widget, [data-widget-id], [data-grreview]');
        for (var i = 0; i < containers.length; i++) {
            initSingleWidget(containers[i]);
        }
    }

    function initSingleWidget(container) {
        if (container.getAttribute('data-grr-initialized')) return;
        container.setAttribute('data-grr-initialized', 'true');

        var widgetId = container.getAttribute('data-widget-id') || 'preset_dental';
        var inlineConfig = container.getAttribute('data-config');

        if (inlineConfig) {
            try {
                var config = JSON.parse(inlineConfig);
                renderWidget(container, config);
                return;
            } catch (e) {
                console.error('[GR Review] Failed to parse inline config:', e);
            }
        }

        // Instant Built-in Preset handling (Zero network latency, 100% offline & CORS-free)
        if (PRESETS[widgetId]) {
            var presetData = JSON.parse(JSON.stringify(PRESETS[widgetId]));
            if (container.getAttribute('data-layout')) presetData.layout = container.getAttribute('data-layout');
            if (container.getAttribute('data-theme')) presetData.theme = container.getAttribute('data-theme');
            if (container.getAttribute('data-min-rating')) presetData.min_rating = container.getAttribute('data-min-rating');
            renderWidget(container, presetData);
            return;
        }

        // Manual Reviews fallback
        if (widgetId === 'manual') {
            var manualData = JSON.parse(JSON.stringify(PRESETS.preset_dental));
            manualData.business_name = 'Verified Customer Reviews';
            if (container.getAttribute('data-layout')) manualData.layout = container.getAttribute('data-layout');
            if (container.getAttribute('data-theme')) manualData.theme = container.getAttribute('data-theme');
            if (container.getAttribute('data-min-rating')) manualData.min_rating = container.getAttribute('data-min-rating');
            renderWidget(container, manualData);
            return;
        }

        // Fetch custom widget config from API
        var apiUrl = scriptBaseUrl + '/api.php?action=get_widget&id=' + encodeURIComponent(widgetId);
        var xhr = new XMLHttpRequest();
        xhr.open('GET', apiUrl, true);
        xhr.onreadystatechange = function() {
            if (xhr.readyState === 4) {
                if (xhr.status === 200) {
                    try {
                        var res = JSON.parse(xhr.responseText);
                        if (res.status === 'success' && res.data) {
                            var conf = res.data;
                            if (container.getAttribute('data-layout')) conf.layout = container.getAttribute('data-layout');
                            if (container.getAttribute('data-theme')) conf.theme = container.getAttribute('data-theme');
                            if (container.getAttribute('data-min-rating')) conf.min_rating = container.getAttribute('data-min-rating');
                            renderWidget(container, conf);
                        } else {
                            renderFallback(container, 'Widget configuration error.');
                        }
                    } catch (e) {
                        renderFallback(container, 'Failed to parse widget response.');
                    }
                } else {
                    // Safe fallback to dental preset if network is offline
                    var fallbackData = JSON.parse(JSON.stringify(PRESETS.preset_dental));
                    if (container.getAttribute('data-layout')) fallbackData.layout = container.getAttribute('data-layout');
                    if (container.getAttribute('data-theme')) fallbackData.theme = container.getAttribute('data-theme');
                    renderWidget(container, fallbackData);
                }
            }
        };
        xhr.send();
    }

    function renderFallback(container, message) {
        container.innerHTML = '<div style="padding:15px; background:#fef2f2; border:1px solid #fee2e2; border-radius:8px; color:#991b1b; font-size:13px; font-family:sans-serif;">' + message + '</div>';
    }

    function renderWidget(container, config) {
        injectStyles();
        var layout = config.layout || 'carousel';
        var theme = config.theme || 'light';
        var starColor = config.star_color || '#fbbc04';
        var accentColor = config.accent_color || '#1a73e8';
        var borderRadius = config.border_radius || '16px';
        var toggles = config.toggles || {};
        var minRating = parseInt(config.min_rating, 10) || 1;
        var reviews = config.reviews || [];

        // Apply star filters
        var filteredReviews = reviews.filter(function(r) {
            return (r.rating || 5) >= minRating;
        });

        if (filteredReviews.length === 0) {
            filteredReviews = reviews; // Fallback to all reviews if filter removes all
        }

        // Set CSS custom properties on container
        container.className = 'grr-widget-container grr-theme-' + theme;
        container.style.setProperty('--grr-radius', borderRadius);
        container.style.setProperty('--grr-accent', accentColor);

        // Build HTML according to chosen layout
        if (layout === 'badge') {
            renderBadgeLayout(container, config, filteredReviews, starColor);
        } else if (layout === 'floating') {
            renderFloatingLayout(container, config, filteredReviews, starColor);
        } else if (layout === 'grid') {
            renderGridLayout(container, config, filteredReviews, starColor, toggles);
        } else if (layout === 'list') {
            renderListLayout(container, config, filteredReviews, starColor, toggles);
        } else {
            // Default: Carousel
            renderCarouselLayout(container, config, filteredReviews, starColor, toggles);
        }
    }

    // Helper: Build Footer Attribution (Empty per Guideline 10)
    function buildAttribution() {
        return '';
    }

    // 1. Carousel Layout
    function renderCarouselLayout(container, config, reviews, starColor, toggles) {
        var html = '';

        if (toggles.show_header !== false) {
            html += buildHeader(config, toggles, starColor);
        }

        html += '<div class="grr-carousel-wrapper">';
        html += '<div class="grr-carousel-track">';

        for (var i = 0; i < reviews.length; i++) {
            html += buildCard(reviews[i], toggles, starColor);
        }

        html += '</div></div>';

        // Navigation controls
        html += '<div class="grr-carousel-controls">';
        html += '<button type="button" class="grr-nav-btn grr-prev" aria-label="Previous reviews"><svg viewBox="0 0 20 20" width="16" height="16" fill="currentColor"><path fill-rule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clip-rule="evenodd"/></svg></button>';
        html += '<div class="grr-dots">';
        var dotCount = Math.max(1, reviews.length - 2);
        for (var d = 0; d < dotCount; d++) {
            html += '<span class="grr-dot ' + (d === 0 ? 'active' : '') + '" data-index="' + d + '"></span>';
        }
        html += '</div>';
        html += '<button type="button" class="grr-nav-btn grr-next" aria-label="Next reviews"><svg viewBox="0 0 20 20" width="16" height="16" fill="currentColor"><path fill-rule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clip-rule="evenodd"/></svg></button>';
        html += '</div>';

        html += buildAttribution();

        container.innerHTML = html;

        // Bind Carousel Functionality
        bindCarousel(container, reviews.length);
        bindReadMore(container);
    }

    function bindCarousel(container, totalReviews) {
        var track = container.querySelector('.grr-carousel-track');
        var prevBtn = container.querySelector('.grr-prev');
        var nextBtn = container.querySelector('.grr-next');
        var dots = container.querySelectorAll('.grr-dot');
        if (!track || !prevBtn || !nextBtn) return;

        var currentIndex = 0;

        function updateCarousel() {
            var card = track.querySelector('.grr-card');
            if (!card) return;
            var cardWidth = card.offsetWidth + 16;
            var maxIndex = Math.max(0, totalReviews - 1);

            track.style.transform = 'translateX(-' + (currentIndex * cardWidth) + 'px)';
            prevBtn.disabled = currentIndex === 0;
            nextBtn.disabled = currentIndex >= maxIndex;

            dots.forEach(function(dot, idx) {
                dot.classList.toggle('active', idx === currentIndex);
            });
        }

        prevBtn.addEventListener('click', function() {
            if (currentIndex > 0) {
                currentIndex--;
                updateCarousel();
            }
        });

        nextBtn.addEventListener('click', function() {
            if (currentIndex < totalReviews - 1) {
                currentIndex++;
                updateCarousel();
            }
        });

        dots.forEach(function(dot) {
            dot.addEventListener('click', function() {
                currentIndex = parseInt(this.getAttribute('data-index'), 10) || 0;
                updateCarousel();
            });
        });

        var startX = 0;
        track.addEventListener('touchstart', function(e) {
            startX = e.touches[0].clientX;
        }, { passive: true });

        track.addEventListener('touchend', function(e) {
            var diff = startX - e.changedTouches[0].clientX;
            if (diff > 50 && currentIndex < totalReviews - 1) {
                currentIndex++;
                updateCarousel();
            } else if (diff < -50 && currentIndex > 0) {
                currentIndex--;
                updateCarousel();
            }
        }, { passive: true });

        updateCarousel();
    }

    // 2. Grid Layout
    function renderGridLayout(container, config, reviews, starColor, toggles) {
        var html = '';
        if (toggles.show_header !== false) {
            html += buildHeader(config, toggles, starColor);
        }

        html += '<div class="grr-grid">';
        for (var i = 0; i < reviews.length; i++) {
            html += buildCard(reviews[i], toggles, starColor);
        }
        html += '</div>';

        html += buildAttribution();

        container.innerHTML = html;
        bindReadMore(container);
    }

    // 3. List Layout
    function renderListLayout(container, config, reviews, starColor, toggles) {
        var html = '';
        if (toggles.show_header !== false) {
            html += buildHeader(config, toggles, starColor);
        }

        html += '<div class="grr-list">';
        for (var i = 0; i < reviews.length; i++) {
            html += buildCard(reviews[i], toggles, starColor);
        }
        html += '</div>';

        html += buildAttribution();

        container.innerHTML = html;
        bindReadMore(container);
    }

    // 4. Compact Badge Layout
    function renderBadgeLayout(container, config, reviews, starColor) {
        var bName = escapeHtml(config.business_name || 'Our Business');
        var rating = parseFloat(config.rating || 4.9).toFixed(1);
        var total = config.total_reviews || reviews.length;
        var googleUrl = config.google_url || 'https://maps.google.com';

        var avatarsHtml = '<div class="grr-avatar-stack">';
        var maxAvatars = Math.min(3, reviews.length);
        for (var i = 0; i < maxAvatars; i++) {
            var rAuthor = reviews[i].author || 'Google User';
            var fallback = getInitialsAvatar(rAuthor);
            var av = reviews[i].avatar || fallback;
            avatarsHtml += '<img src="' + escapeHtml(av) + '" alt="' + escapeHtml(rAuthor) + '" loading="lazy" onerror="this.onerror=null;this.src=\'' + fallback + '\';">';
        }
        avatarsHtml += '</div>';

        var html = '<a class="grr-badge-pill" href="' + escapeHtml(googleUrl) + '" target="_blank" rel="noopener noreferrer">' +
            GOOGLE_SVG +
            '<div>' +
                '<div style="font-weight:700; font-size:14px; display:flex; align-items:center; gap:6px;">' +
                    bName +
                '</div>' +
                '<div style="display:flex; align-items:center; gap:6px; margin-top:2px;">' +
                    '<span class="grr-score-badge">' + rating + '</span>' +
                    renderStars(rating, starColor) +
                    '<span style="font-size:12px; color:#64748b;">(' + total + ' reviews)</span>' +
                '</div>' +
            '</div>' +
            avatarsHtml +
        '</a>';

        container.innerHTML = html;
    }

    // 5. Floating Corner Badge Layout
    function renderFloatingLayout(container, config, reviews, starColor) {
        var bName = escapeHtml(config.business_name || 'Our Business');
        var rating = parseFloat(config.rating || 4.9).toFixed(1);
        var total = config.total_reviews || reviews.length;

        var html = '<div class="grr-floating-wrap">' +
            '<div class="grr-floating-btn" id="grrFloatToggle">' +
                GOOGLE_SVG +
                '<div>' +
                    '<div style="display:flex; align-items:center; gap:5px;">' +
                        '<strong style="font-size:14px;">' + rating + '</strong>' +
                        renderStars(rating, starColor) +
                    '</div>' +
                    '<div style="font-size:11px; color:#64748b;">' + total + ' Google reviews</div>' +
                '</div>' +
            '</div>' +
            '<div class="grr-float-drawer" id="grrFloatDrawer">' +
                '<div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:8px;">' +
                    '<div style="display:flex; align-items:center; gap:8px;">' +
                        GOOGLE_SVG +
                        '<strong style="font-size:14px;">' + bName + '</strong>' +
                    '</div>' +
                    '<button type="button" class="grr-drawer-close" aria-label="Close reviews">&times;</button>' +
                '</div>';

        for (var i = 0; i < reviews.length; i++) {
            html += buildCard(reviews[i], { show_google_logo: false, truncate_text: true }, starColor);
        }

        html += '</div></div>';

        container.innerHTML = html;

        var btn = container.querySelector('#grrFloatToggle');
        var drawer = container.querySelector('#grrFloatDrawer');
        var closeBtn = container.querySelector('.grr-drawer-close');

        if (btn && drawer) {
            btn.addEventListener('click', function() {
                drawer.classList.toggle('is-open');
            });
        }
        if (closeBtn && drawer) {
            closeBtn.addEventListener('click', function(e) {
                e.stopPropagation();
                drawer.classList.remove('is-open');
            });
        }
    }

    // Helper: Build Header
    function buildHeader(config, toggles, starColor) {
        var bName = escapeHtml(config.business_name || 'Customer Reviews');
        var rating = parseFloat(config.rating || 5.0).toFixed(1);
        var total = config.total_reviews || 100;
        var googleUrl = config.google_url || 'https://maps.google.com';

        var html = '<div class="grr-header">' +
            '<div class="grr-header-left">' +
                (toggles.show_google_logo !== false ? GOOGLE_SVG : '') +
                '<div class="grr-header-info">' +
                    '<h4>' + bName + '</h4>' +
                    '<div class="grr-header-stats">' +
                        '<span class="grr-score-badge">' + rating + '</span>' +
                        renderStars(rating, starColor) +
                        '<span>(' + total + ' Google reviews)</span>' +
                    '</div>' +
                '</div>' +
            '</div>';

        if (toggles.show_write_review !== false) {
            html += '<a href="' + escapeHtml(googleUrl) + '" target="_blank" rel="noopener noreferrer" class="grr-btn-write">' +
                '<svg viewBox="0 0 20 20" width="14" height="14" fill="currentColor"><path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z"/></svg>' +
                'Write a review' +
            '</a>';
        }

        html += '</div>';
        return html;
    }

    // Helper: Build Single Review Card
    function buildCard(review, toggles, starColor) {
        var rawAuthor = review.author || 'Google User';
        var author = escapeHtml(rawAuthor);
        var fallbackAvatar = getInitialsAvatar(rawAuthor);
        var avatar = review.avatar || fallbackAvatar;
        var rating = review.rating || 5;
        var date = escapeHtml(review.date || 'Recent');
        var text = escapeHtml(review.text || '');
        var isClamped = toggles.truncate_text !== false && text.length > 160;

        var avatarTag = '';
        if (toggles.show_avatars !== false) {
            avatarTag = '<img class="grr-avatar" src="' + escapeHtml(avatar) + '" alt="' + author + '" loading="lazy" onerror="this.onerror=null;this.src=\'' + fallbackAvatar + '\';">';
        }

        var html = '<div class="grr-card">' +
            '<div class="grr-card-head">' +
                '<div class="grr-author-meta">' +
                    avatarTag +
                    '<div class="grr-author-details">' +
                        '<h5>' + author + (toggles.show_verified !== false && review.verified ? VERIFIED_SVG : '') + '</h5>' +
                        (toggles.show_date !== false ? '<div class="grr-review-date">' + date + '</div>' : '') +
                    '</div>' +
                '</div>' +
                (toggles.show_google_logo !== false ? GOOGLE_SVG : '') +
            '</div>' +
            (toggles.show_stars !== false ? renderStars(rating, starColor) : '') +
            '<p class="grr-review-text ' + (isClamped ? 'grr-clamped' : '') + '">' + text + '</p>' +
            (isClamped ? '<button type="button" class="grr-read-more">Read more</button>' : '') +
        '</div>';

        return html;
    }

    // Helper: Read More Toggle
    function bindReadMore(container) {
        var buttons = container.querySelectorAll('.grr-read-more');
        buttons.forEach(function(btn) {
            btn.addEventListener('click', function() {
                var p = this.previousElementSibling;
                if (p && p.classList.contains('grr-review-text')) {
                    var isClamped = p.classList.toggle('grr-clamped');
                    this.textContent = isClamped ? 'Read more' : 'Show less';
                }
            });
        });
    }

    function escapeHtml(str) {
        if (!str) return '';
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    function getInitialsAvatar(name) {
        var initials = 'G';
        if (name) {
            var cleanName = String(name).replace(/&[a-z0-9#]+;/gi, '').trim();
            var parts = cleanName.split(/\s+/);
            if (parts.length >= 2 && parts[0] && parts[1]) {
                initials = (parts[0][0] + parts[1][0]).toUpperCase();
            } else if (parts[0] && parts[0].length >= 1) {
                initials = parts[0][0].toUpperCase();
            }
        }
        var colors = ['#2563eb', '#7c3aed', '#db2777', '#ea580c', '#059669', '#0891b2'];
        var charCode = initials.charCodeAt(0) || 0;
        var bg = colors[charCode % colors.length];

        var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">' +
            '<rect width="64" height="64" fill="' + bg + '" rx="32"/>' +
            '<text x="50%" y="54%" font-family="-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Helvetica, Arial, sans-serif" font-size="24" font-weight="bold" fill="#ffffff" text-anchor="middle" dominant-baseline="middle">' + initials + '</text>' +
            '</svg>';

        try {
            if (typeof window !== 'undefined' && typeof window.btoa === 'function') {
                return 'data:image/svg+xml;base64,' + window.btoa(unescape(encodeURIComponent(svg)));
            }
        } catch (e) {}

        return 'data:image/svg+xml,' + encodeURIComponent(svg);
    }

    // Auto-initialize on DOM ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initWidgets);
    } else {
        initWidgets();
    }

    // Export to global scope for programmatic dynamic initialization
    window.GRReviewWidget = {
        init: initWidgets,
        render: renderWidget,
        getPreset: function(id) {
            if (PRESETS && PRESETS[id]) {
                return JSON.parse(JSON.stringify(PRESETS[id]));
            }
            return JSON.parse(JSON.stringify(PRESETS.preset_dental));
        },
        presets: PRESETS
    };
})();
