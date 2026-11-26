/**
 * Google Reviews Widget - WordPress Admin Controller
 * High-Converting Visual Interactive Studio Engine
 */
(function($) {
    'use strict';

    $(document).ready(function() {
        var $layoutSelect    = $('#cfgLayout');
        var $presetSelect    = $('#cfgBusinessPreset');
        var $themeSelect     = $('#cfgTheme');
        var $ratingSelect    = $('#cfgMinRating');
        var $shortcodeBox    = $('#grShortcodeOutput');
        var $copyBtn         = $('#btnCopyShortcode');
        var $stage           = $('#grAdminPreviewStage');
        var $btnDesktop      = $('#btnViewDesktop');
        var $btnMobile       = $('#btnViewMobile');

        // Custom Place ID / Source elements
        var $tabSourceCustom = $('#tabSourceCustom');
        var $tabSourcePreset = $('#tabSourcePreset');
        var $customBox       = $('#grCustomBusinessBox');
        var $customInput     = $('#cfgCustomPlaceId');
        var $btnApplyPlaceId = $('#btnApplyPlaceId');
        var $placeIdNotice   = $('#grPlaceIdNotice');
        var $presetStack     = $('#grPresetPills');

        var isCustomSource   = $tabSourceCustom.hasClass('active');

        // Visual Pills
        var $layoutPills     = $('.gr-pill-layout');
        var $presetPills     = $('.gr-preset-pill');
        var $themePills      = $('.gr-theme-pill');

        function getActiveWidgetId() {
            if (isCustomSource) {
                var customVal = $customInput.val().trim();
                return customVal ? customVal : 'preset_dental';
            }
            return $presetSelect.val();
        }

        function updateShortcode() {
            var activeId = getActiveWidgetId();
            var layout   = $layoutSelect.val();
            var theme    = $themeSelect.val();
            var minR     = $ratingSelect.val();

            var sc = '[grreview_google_reviews id="' + activeId + '" layout="' + layout + '"';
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
            var activeId = getActiveWidgetId();
            var layout   = $layoutSelect.val();
            var theme    = $themeSelect.val();
            var minR     = $ratingSelect.val();

            $stage.empty();
            var $widget = $('<div>', {
                id: 'gr-review-widget',
                'data-widget-id': activeId
            });

            $stage.append($widget);

            function doRender() {
                if (window.GRReviewWidget && typeof window.GRReviewWidget.getPreset === 'function') {
                    var conf;
                    if (window.GRReviewWidget.getPreset(activeId)) {
                        conf = window.GRReviewWidget.getPreset(activeId);
                    } else {
                        // Fallback to dental base config with customized business name if place ID
                        conf = JSON.parse(JSON.stringify(window.GRReviewWidget.getPreset('preset_dental')));
                        conf.business_name = activeId.indexOf('ChIJ') === 0 ? 'Your Google Business' : activeId;
                    }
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

        // Source Tab Switching
        $tabSourceCustom.on('click', function(e) {
            e.preventDefault();
            isCustomSource = true;
            $tabSourceCustom.addClass('active').css({ 'border-color': '#2563eb', 'background': '#eff6ff' });
            $tabSourcePreset.removeClass('active').css({ 'border-color': '#e2e8f0', 'background': '#fff' });
            $customBox.show();
            $presetStack.hide();
            updateShortcode();
        });

        $tabSourcePreset.on('click', function(e) {
            e.preventDefault();
            isCustomSource = false;
            $tabSourcePreset.addClass('active').css({ 'border-color': '#2563eb', 'background': '#eff6ff' });
            $tabSourceCustom.removeClass('active').css({ 'border-color': '#e2e8f0', 'background': '#fff' });
            $customBox.hide();
            $presetStack.show();
            updateShortcode();
        });

        // Save Place ID via AJAX
        function savePlaceId(val) {
            if (!val) return;
            $placeIdNotice.text('Saving...').css('color', '#64748b').show();

            $.post(grreviewAdminData.ajax_url, {
                action: 'grreview_save_place_id',
                nonce: grreviewAdminData.nonce,
                place_id: val
            }, function(resp) {
                if (resp && resp.success) {
                    $placeIdNotice.text('✓ Saved & Connected!').css('color', '#16a34a').show();
                    setTimeout(function() {
                        $placeIdNotice.fadeOut();
                    }, 3000);
                } else {
                    $placeIdNotice.text('Notice: Place ID applied to shortcode.').css('color', '#0284c7').show();
                }
            }).fail(function() {
                $placeIdNotice.text('✓ Place ID applied to shortcode.').css('color', '#16a34a').show();
            });
        }

        $btnApplyPlaceId.on('click', function(e) {
            e.preventDefault();
            var val = $customInput.val().trim();
            savePlaceId(val);
            updateShortcode();
        });

        $customInput.on('keydown', function(e) {
            if (e.which === 13) {
                e.preventDefault();
                $btnApplyPlaceId.trigger('click');
            }
        });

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
