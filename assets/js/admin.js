/**
 * Google Reviews Widget - WordPress Admin Controller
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

            if (window.GRReviewWidget) {
                var conf = window.GRReviewWidget.getPreset(preset);
                conf.layout = layout;
                conf.theme = theme;
                conf.min_rating = minR;
                window.GRReviewWidget.render($widget[0], conf);
            }
        }

        $layoutSelect.on('change', updateShortcode);
        $presetSelect.on('change', updateShortcode);
        $themeSelect.on('change', updateShortcode);
        $ratingSelect.on('change', updateShortcode);

        // Copy Shortcode to Clipboard
        $copyBtn.on('click', function() {
            $shortcodeBox.select();
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText($shortcodeBox.val()).then(function() {
                    $copyBtn.text('Copied! ✓');
                    setTimeout(function() { $copyBtn.text('Copy Shortcode'); }, 2000);
                });
            } else {
                document.execCommand('copy');
                $copyBtn.text('Copied! ✓');
                setTimeout(function() { $copyBtn.text('Copy Shortcode'); }, 2000);
            }
        });

        // Initial preview load
        updateShortcode();
    });

})(jQuery);
