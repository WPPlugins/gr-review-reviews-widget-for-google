/**
 * Google Reviews Widget - WordPress Admin Controller
 * High-Converting Visual Interactive Studio Engine
 */
(function($) {
    'use strict';

    $(document).ready(function() {
        var $layoutSelect   = $('#cfgLayout');
        var $presetSelect   = $('#cfgBusinessPreset');
        var $themeSelect    = $('#cfgTheme');
        var $ratingSelect   = $('#cfgMinRating');
        var $shortcodeBox   = $('#grShortcodeOutput');
        var $copyBtn        = $('#btnCopyShortcode');
        var $stage          = $('#grAdminPreviewStage');
        var $btnDesktop     = $('#btnViewDesktop');
        var $btnMobile      = $('#btnViewMobile');

        // Visual Pills
        var $layoutPills    = $('.gr-pill-layout');
        var $presetPills    = $('.gr-preset-pill');
        var $themePills     = $('.gr-theme-pill');

        function updateShortcode() {
            var preset = $presetSelect.val();
            var layout = $layoutSelect.val();
            var theme  = $themeSelect.val();
            var minR   = $ratingSelect.val();

            var sc = '[grreview_google_reviews id="' + preset + '" layout="' + layout + '"';
            if (theme !== 'light') {
                sc += ' theme="' + theme + '"';
            }
            if (minR !== '4') {
                sc += ' min_rating="' + minR + '"';
            }
            sc += ']';

            $shortcodeBox.val(sc);
            reloadPreview();
        }

        function reloadPreview() {
            var preset = $presetSelect.val();
            var layout = $layoutSelect.val();
            var theme  = $themeSelect.val();
            var minR   = $ratingSelect.val();

            $stage.empty();
            var $widget = $('<div>', {
                id: 'gr-review-widget',
                'data-widget-id': preset
            });

            $stage.append($widget);

            function doRender() {
                if (window.GRReviewWidget && typeof window.GRReviewWidget.getPreset === 'function') {
                    var conf = window.GRReviewWidget.getPreset(preset);
                    conf.layout = layout;
                    conf.theme = theme;
                    conf.min_rating = minR;
                    window.GRReviewWidget.render($widget[0], conf);
                } else if (window.GRReviewWidget && typeof window.GRReviewWidget.render === 'function') {
                    window.GRReviewWidget.render($widget[0], {
                        layout: layout,
                        theme: theme,
                        min_rating: minR
                    });
                } else {
                    setTimeout(doRender, 50);
                }
            }
            doRender();
        }

        // 1. Layout Visual Pill Clicks
        $layoutPills.on('click', function(e) {
            e.preventDefault();
            var val = $(this).data('val');
            $layoutPills.removeClass('active');
            $(this).addClass('active');
            $layoutSelect.val(val).trigger('change');
        });

        // 2. Business Preset Visual Pill Clicks
        $presetPills.on('click', function(e) {
            e.preventDefault();
            var val = $(this).data('val');
            $presetPills.removeClass('active');
            $(this).addClass('active');
            $presetSelect.val(val).trigger('change');
        });

        // 3. Theme Visual Pill Clicks
        $themePills.on('click', function(e) {
            e.preventDefault();
            var val = $(this).data('val');
            $themePills.removeClass('active');
            $(this).addClass('active');
            $themeSelect.val(val).trigger('change');
        });

        // 4. Form Select Changes
        $layoutSelect.on('change', function() {
            var val = $(this).val();
            $layoutPills.removeClass('active').filter('[data-val="' + val + '"]').addClass('active');
            updateShortcode();
        });

        $presetSelect.on('change', function() {
            var val = $(this).val();
            $presetPills.removeClass('active').filter('[data-val="' + val + '"]').addClass('active');
            updateShortcode();
        });

        $themeSelect.on('change', function() {
            var val = $(this).val();
            $themePills.removeClass('active').filter('[data-val="' + val + '"]').addClass('active');
            updateShortcode();
        });

        $ratingSelect.on('change', updateShortcode);

        // 5. Desktop / Mobile Viewport Switcher
        $btnDesktop.on('click', function(e) {
            e.preventDefault();
            $btnMobile.removeClass('active');
            $btnDesktop.addClass('active');
            $stage.removeClass('mobile-frame');
            reloadPreview();
        });

        $btnMobile.on('click', function(e) {
            e.preventDefault();
            $btnDesktop.removeClass('active');
            $btnMobile.addClass('active');
            $stage.addClass('mobile-frame');
            reloadPreview();
        });

        // 6. Copy Shortcode with Fluid Animation
        $copyBtn.on('click', function() {
            $shortcodeBox.select();
            var label = $copyBtn.find('.gr-copy-label');
            var icon = $copyBtn.find('.gr-copy-icon');

            var originalLabel = label.text() || 'Copy Shortcode';

            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText($shortcodeBox.val()).then(function() {
                    label.text('Copied! ✅');
                    $copyBtn.css('background', '#059669');
                    setTimeout(function() {
                        label.text(originalLabel);
                        $copyBtn.css('background', '');
                    }, 2000);
                });
            } else {
                document.execCommand('copy');
                label.text('Copied! ✅');
                $copyBtn.css('background', '#059669');
                setTimeout(function() {
                    label.text(originalLabel);
                    $copyBtn.css('background', '');
                }, 2000);
            }
        });

        // Initial preview load
        updateShortcode();
    });

})(jQuery);
