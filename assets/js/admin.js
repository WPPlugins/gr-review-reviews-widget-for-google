/**
 * Google Reviews Widget - WordPress Admin Controller
 * High-Converting Visual Interactive Studio Engine with Manual Reviews Builder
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

        // Source tabs & containers
        var $tabSourceManual = $('#tabSourceManual');
        var $tabSourceCustom = $('#tabSourceCustom');
        var $tabSourcePreset = $('#tabSourcePreset');

        var $manualBox       = $('#grManualReviewsBox');
        var $customBox       = $('#grCustomBusinessBox');
        var $presetStack     = $('#grPresetPills');

        // Manual Reviews controls
        var $btnToggleAdd    = $('#btnToggleAddReview');
        var $addReviewForm   = $('#grAddReviewForm');
        var $btnSaveManual   = $('#btnSaveManualReview');
        var $btnCancelManual = $('#btnCancelManualReview');
        var $manualList      = $('#grManualReviewsList');

        var $inAuthor        = $('#manualAuthor');
        var $inRating        = $('#manualRating');
        var $inDate          = $('#manualDate');
        var $inText          = $('#manualText');
        var $inVerified      = $('#manualVerified');

        // Custom Place ID controls
        var $customInput     = $('#cfgCustomPlaceId');
        var $btnApplyPlaceId = $('#btnApplyPlaceId');
        var $placeIdNotice   = $('#grPlaceIdNotice');
        var $connectedCard   = $('#grConnectedBusinessCard');
        var $connectedName   = $('#grConnectedBizName');
        var $connectedDetails = $('#grConnectedBizDetails');

        // Visual Pills
        var $layoutPills     = $('.gr-pill-layout');
        var $presetPills     = $('.gr-preset-pill');
        var $themePills      = $('.gr-theme-pill');

        // State
        var activeSource = (window.grreviewAdminData && window.grreviewAdminData.active_source) || 'manual';
        var manualReviews = (window.grreviewAdminData && window.grreviewAdminData.manual_reviews) || [
            {
                author: 'Sarah Jenkins',
                rating: 5,
                date: '2 days ago',
                verified: true,
                text: 'Outstanding customer service and extraordinary quality! Completely exceeded our expectations. Best experience we have had.'
            },
            {
                author: 'Michael Chang',
                rating: 5,
                date: '1 week ago',
                verified: true,
                text: 'Modern, punctual, and highly professional. Transparent communication and prompt turnaround. 5 stars without hesitation!'
            }
        ];

        function calculateAvgRating(reviews) {
            if (!reviews || reviews.length === 0) return 5.0;
            var sum = 0;
            for (var i = 0; i < reviews.length; i++) {
                sum += parseFloat(reviews[i].rating || 5);
            }
            return (sum / reviews.length).toFixed(1);
        }

        function renderManualList() {
            $manualList.empty();
            if (!manualReviews || manualReviews.length === 0) {
                $manualList.html('<div style="text-align:center; padding:15px; color:#64748b; font-size:12px; background:#fff; border:1px dashed #cbd5e1; border-radius:6px;">No manual reviews added yet. Click <strong>+ Add Review</strong> above to create your first customer testimonial!</div>');
                return;
            }

            for (var i = 0; i < manualReviews.length; i++) {
                (function(idx) {
                    var r = manualReviews[idx];
                    var stars = '★'.repeat(r.rating) + '☆'.repeat(5 - r.rating);
                    var $card = $('<div>', {
                        style: 'background:#ffffff; border:1px solid #e2e8f0; border-radius:6px; padding:10px 12px; display:flex; justify-content:space-between; align-items:flex-start; gap:10px;'
                    });

                    var $left = $('<div>', { style: 'flex:1;' });
                    $left.append('<div style="font-weight:700; font-size:13px; color:#1e293b;">' + $('<div>').text(r.author).html() + ' <span style="color:#f59e0b; font-size:12px; margin-left:4px;">' + stars + '</span> <span style="font-size:11px; color:#94a3b8; font-weight:normal;">&bull; ' + $('<div>').text(r.date || 'Recently').html() + '</span></div>');
                    $left.append('<div style="font-size:12px; color:#475569; margin-top:3px; line-height:1.4;">' + $('<div>').text(r.text).html() + '</div>');

                    var $delBtn = $('<button>', {
                        type: 'button',
                        title: 'Delete review',
                        style: 'background:#fee2e2; border:1px solid #fecaca; color:#b91c1c; border-radius:4px; cursor:pointer; padding:3px 7px; font-size:11px;',
                        html: '🗑️'
                    });

                    $delBtn.on('click', function(e) {
                        e.preventDefault();
                        if (confirm('Delete this review?')) {
                            manualReviews.splice(idx, 1);
                            saveManualReviewsToServer();
                            renderManualList();
                            updateShortcode();
                        }
                    });

                    $card.append($left);
                    $card.append($delBtn);
                    $manualList.append($card);
                })(i);
            }
        }

        function saveManualReviewsToServer() {
            if (!window.grreviewAdminData || !window.grreviewAdminData.ajax_url) return;
            $.post(grreviewAdminData.ajax_url, {
                action: 'grreview_save_manual_reviews',
                nonce: grreviewAdminData.nonce,
                reviews: JSON.stringify(manualReviews),
                source: activeSource
            });
        }

        function updateConnectedCard(biz) {
            if (!biz) {
                $connectedCard.hide();
                return;
            }
            var bName = biz.business_name || 'Connected Google Business';
            var bRating = biz.rating || 5.0;
            var bTotal = biz.total_reviews || (biz.reviews ? biz.reviews.length : 0);
            var bCount = (biz.reviews && biz.reviews.length) || 0;

            $connectedName.text(bName);
            $connectedDetails.html('⭐ ' + bRating + ' Rating • ' + bTotal + ' Reviews on Google • ' + bCount + ' Live Reviews Synced');
            $connectedCard.slideDown(200);
        }

        function setSource(src) {
            activeSource = src;
            $tabSourceManual.removeClass('active').css({ 'border-color': '#e2e8f0', 'background': '#fff' });
            $tabSourceCustom.removeClass('active').css({ 'border-color': '#e2e8f0', 'background': '#fff' });
            $tabSourcePreset.removeClass('active').css({ 'border-color': '#e2e8f0', 'background': '#fff' });

            $manualBox.hide();
            $customBox.hide();
            $presetStack.hide();

            if (src === 'manual') {
                $tabSourceManual.addClass('active').css({ 'border-color': '#2563eb', 'background': '#eff6ff' });
                $manualBox.show();
            } else if (src === 'custom') {
                $tabSourceCustom.addClass('active').css({ 'border-color': '#2563eb', 'background': '#eff6ff' });
                $customBox.show();
                if (window.grreviewAdminData && window.grreviewAdminData.connected_business_data) {
                    updateConnectedCard(window.grreviewAdminData.connected_business_data);
                }
            } else {
                $tabSourcePreset.addClass('active').css({ 'border-color': '#2563eb', 'background': '#eff6ff' });
                $presetStack.show();
            }

            saveManualReviewsToServer();
            updateShortcode();
        }

        $tabSourceManual.on('click', function(e) { e.preventDefault(); setSource('manual'); });
        $tabSourceCustom.on('click', function(e) { e.preventDefault(); setSource('custom'); });
        $tabSourcePreset.on('click', function(e) { e.preventDefault(); setSource('preset'); });

        // Add Review Form toggle
        $btnToggleAdd.on('click', function(e) {
            e.preventDefault();
            $addReviewForm.slideToggle(200);
            $inAuthor.focus();
        });

        $btnCancelManualReview.on('click', function(e) {
            e.preventDefault();
            $addReviewForm.slideUp(200);
        });

        $btnSaveManualReview.on('click', function(e) {
            e.preventDefault();
            var author = $inAuthor.val().trim();
            var text   = $inText.val().trim();
            var rating = parseInt($inRating.val(), 10) || 5;
            var date   = $inDate.val().trim() || 'Recently';
            var ver    = $inVerified.is(':checked');

            if (!author) {
                alert('Please enter a reviewer name.');
                $inAuthor.focus();
                return;
            }
            if (!text) {
                alert('Please enter review content.');
                $inText.focus();
                return;
            }

            manualReviews.unshift({
                author: author,
                rating: rating,
                date: date,
                verified: ver,
                text: text
            });

            $inAuthor.val('');
            $inText.val('');
            $addReviewForm.slideUp(200);

            saveManualReviewsToServer();
            renderManualList();
            updateShortcode();
        });

        // Connect & Sync Google Business Reviews via AJAX
        function connectGoogleBusiness(query) {
            if (!query) {
                alert('Please enter a business name, Place ID, or Google Maps URL.');
                $customInput.focus();
                return;
            }

            var $btn = $btnApplyPlaceId;
            var originalBtnText = $btn.text();
            $btn.prop('disabled', true).text('⏳ Syncing from Google...');
            $placeIdNotice.html('<span>🔍 Searching Google Maps and fetching live reviews...</span>').css({ 'background': '#f1f5f9', 'color': '#0284c7', 'border': '1px solid #cbd5e1' }).show();

            function handleSyncSuccess(biz, msg) {
                $btn.prop('disabled', false).text(originalBtnText);
                window.grreviewAdminData.connected_business_data = biz;
                updateConnectedCard(biz);
                $placeIdNotice.html('<strong>✅ ' + (msg || ('Synced ' + (biz.reviews ? biz.reviews.length : 0) + ' live Google reviews for ' + biz.business_name + '!')) + '</strong>').css({ 'background': '#ecfdf5', 'color': '#065f46', 'border': '1px solid #a7f3d0' }).show();

                activeSource = 'custom';
                updateShortcode();

                // Smoothly scroll to preview stage so user instantly sees their live widget
                if ($stage && $stage.length) {
                    $('html, body').animate({
                        scrollTop: Math.max(0, $stage.offset().top - 90)
                    }, 500);
                }
            }

            function tryDirectFetch() {
                $placeIdNotice.html('<span>⚡ Fetching directly from Google Reviews cloud engine...</span>').show();
                var directUrl = 'https://besthelptool.com/api.php?action=fetch_business&name=' + encodeURIComponent(query);

                $.getJSON(directUrl).done(function(directResp) {
                    if (directResp && directResp.status === 'success' && directResp.data) {
                        var biz = directResp.data;
                        var msg = 'Synced ' + (biz.reviews ? biz.reviews.length : 0) + ' live Google reviews for ' + biz.business_name + ' (' + (biz.rating || 5) + '★ verified)!';
                        handleSyncSuccess(biz, msg);

                        // Save in background to WordPress
                        $.post(grreviewAdminData.ajax_url, {
                            action: 'grreview_save_place_id',
                            nonce: grreviewAdminData.nonce,
                            place_id: biz.id,
                            source: 'custom'
                        });
                    } else {
                        $btn.prop('disabled', false).text(originalBtnText);
                        var errMsg = (directResp && directResp.message) ? directResp.message : 'Could not find Google reviews for "' + query + '". Please verify the business name and city.';
                        $placeIdNotice.html('<strong>⚠️ ' + errMsg + '</strong>').css({ 'background': '#fef2f2', 'color': '#991b1b', 'border': '1px solid #fecaca' }).show();
                    }
                }).fail(function() {
                    $btn.prop('disabled', false).text(originalBtnText);
                    $placeIdNotice.html('<strong>⚠️ Network error while connecting to Google. Please check your connection and try again.</strong>').css({ 'background': '#fef2f2', 'color': '#991b1b', 'border': '1px solid #fecaca' }).show();
                });
            }

            // Primary: WordPress AJAX handler
            $.post(grreviewAdminData.ajax_url, {
                action: 'grreview_connect_google',
                nonce: grreviewAdminData.nonce,
                query: query
            }, function(resp) {
                if (resp && resp.success && resp.data && resp.data.data) {
                    handleSyncSuccess(resp.data.data, resp.data.message);
                } else {
                    // Try direct fallback
                    tryDirectFetch();
                }
            }).fail(function() {
                // Try direct fallback if admin-ajax had nonce or server timeout
                tryDirectFetch();
            });
        }

        $btnApplyPlaceId.on('click', function(e) {
            e.preventDefault();
            var val = $customInput.val().trim();
            connectGoogleBusiness(val);
        });

        $customInput.on('keydown', function(e) {
            if (e.which === 13) {
                e.preventDefault();
                $btnApplyPlaceId.trigger('click');
            }
        });

        function getActiveWidgetId() {
            if (activeSource === 'manual') {
                return 'manual';
            }
            if (activeSource === 'custom') {
                if (window.grreviewAdminData && window.grreviewAdminData.connected_business_data && window.grreviewAdminData.connected_business_data.id) {
                    return window.grreviewAdminData.connected_business_data.id;
                }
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
            updateCloudStudioLinks();
        }

        function updateCloudStudioLinks() {
            var activeId = getActiveWidgetId();
            var baseUrl = 'https://besthelptool.com/?ref=wp';
            var currentBiz = null;

            if (activeSource === 'custom' && window.grreviewAdminData && window.grreviewAdminData.connected_business_data) {
                currentBiz = JSON.parse(JSON.stringify(window.grreviewAdminData.connected_business_data));
            } else if (activeSource === 'manual' && manualReviews && manualReviews.length > 0) {
                currentBiz = {
                    business_name: (window.grreviewAdminData && window.grreviewAdminData.site_name) || 'Verified Customer Reviews',
                    rating: parseFloat(calculateAvgRating(manualReviews)),
                    total_reviews: manualReviews.length,
                    google_url: 'https://maps.google.com',
                    reviews: manualReviews,
                    layout: $layoutSelect.val(),
                    theme: $themeSelect.val(),
                    min_rating: $ratingSelect.val()
                };
            }

            if (currentBiz) {
                currentBiz.layout = $layoutSelect.val();
                currentBiz.theme = $themeSelect.val();
                currentBiz.min_rating = $ratingSelect.val();
                try {
                    var b64 = btoa(unescape(encodeURIComponent(JSON.stringify(currentBiz))));
                    baseUrl = 'https://besthelptool.com/?id=' + encodeURIComponent(activeId) + '&name=' + encodeURIComponent(currentBiz.business_name || '') + '&ref=wp#config=' + encodeURIComponent(b64);
                } catch(e) {
                    baseUrl = 'https://besthelptool.com/?id=' + encodeURIComponent(activeId) + '&name=' + encodeURIComponent(currentBiz.business_name || '') + '&ref=wp';
                }
            } else if (activeId) {
                baseUrl = 'https://besthelptool.com/?id=' + encodeURIComponent(activeId) + '&ref=wp';
            }

            $('.gr-btn-gradient, .gr-btn-sync').attr('href', baseUrl);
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
                if (!window.GRReviewWidget || typeof window.GRReviewWidget.render !== 'function') {
                    setTimeout(doRender, 50);
                    return;
                }

                if (activeSource === 'manual') {
                    var manualConfig = {
                        business_name: (window.grreviewAdminData && window.grreviewAdminData.site_name) || 'Verified Customer Reviews',
                        rating: parseFloat(calculateAvgRating(manualReviews)),
                        total_reviews: manualReviews.length,
                        google_url: 'https://maps.google.com',
                        layout: layout,
                        theme: theme,
                        min_rating: minR,
                        reviews: manualReviews,
                        toggles: { show_header: true, show_google_logo: true, show_write_review: true, show_stars: true, show_avatars: true, show_verified: true, show_date: true, truncate_text: true }
                    };
                    window.GRReviewWidget.render($widget[0], manualConfig);
                } else if (activeSource === 'custom') {
                    var conf;
                    if (window.grreviewAdminData && window.grreviewAdminData.connected_business_data) {
                        conf = JSON.parse(JSON.stringify(window.grreviewAdminData.connected_business_data));
                    } else if (window.GRReviewWidget.getPreset && window.GRReviewWidget.getPreset(activeId)) {
                        conf = window.GRReviewWidget.getPreset(activeId);
                    } else {
                        conf = JSON.parse(JSON.stringify(window.GRReviewWidget.getPreset('preset_dental')));
                        conf.business_name = activeId.indexOf('ChIJ') === 0 ? 'Your Google Business' : activeId;
                    }
                    conf.layout = layout;
                    conf.theme = theme;
                    conf.min_rating = minR;
                    window.GRReviewWidget.render($widget[0], conf);
                } else {
                    var presetConf = window.GRReviewWidget.getPreset ? window.GRReviewWidget.getPreset(activeId) : null;
                    if (presetConf) {
                        presetConf.layout = layout;
                        presetConf.theme = theme;
                        presetConf.min_rating = minR;
                        window.GRReviewWidget.render($widget[0], presetConf);
                    }
                }
            }
            doRender();
        }

        // Layout Pills
        $layoutPills.on('click', function(e) {
            e.preventDefault();
            var val = $(this).data('val');
            $layoutPills.removeClass('active');
            $(this).addClass('active');
            $layoutSelect.val(val).trigger('change');
        });

        // Preset Pills
        $presetPills.on('click', function(e) {
            e.preventDefault();
            var val = $(this).data('val');
            $presetPills.removeClass('active');
            $(this).addClass('active');
            $presetSelect.val(val).trigger('change');
        });

        // Theme Pills
        $themePills.on('click', function(e) {
            e.preventDefault();
            var val = $(this).data('val');
            $themePills.removeClass('active');
            $(this).addClass('active');
            $themeSelect.val(val).trigger('change');
        });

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

        // Desktop / Mobile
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

        // Copy Shortcode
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

        // Initialize view
        renderManualList();
        setSource(activeSource);
    });

})(jQuery);
