/**
 * GR Review – WordPress Admin Studio Controller (v1.2.0)
 * XSS-safe DOM updates, strict nonce usage, 12 layouts, 18 languages, Install Check & Schema.
 */
( function ( $ ) {
    'use strict';

    $( function () {
        var cfg = window.grreviewAdminData || {};
        var i18n = cfg.i18n || {};
        var activeSource = cfg.active_source || 'preset';
        var consentGranted = !!cfg.consent_granted;
        var manualReviews = Array.isArray( cfg.manual_reviews ) ? cfg.manual_reviews : [];
        var connectedBiz = cfg.connected_business_data || null;

        var $stage = $( '#grAdminPreviewStage' );
        var $shortcode = $( '#grShortcodeOutput' );
        var $layout = $( '#cfgLayout' );
        var $theme = $( '#cfgTheme' );
        var $lang = $( '#cfgLang' );
        var $minRating = $( '#cfgMinRating' );
        var $limit = $( '#cfgLimit' );
        var $sort = $( '#cfgSort' );
        var $position = $( '#cfgPosition' );
        var $accent = $( '#cfgAccent' );
        var $starColor = $( '#cfgStarColor' );
        var $radius = $( '#cfgRadius' );
        var $preset = $( '#cfgBusinessPreset' );

        function showNotice( $el, type, text ) {
            $el.removeClass( 'gr-notice gr-notice--ok gr-notice--err gr-notice--info' )
               .addClass( 'gr-notice gr-notice--' + type )
               .text( text )
               .show();
        }

        // Tabs
        function switchTab( name ) {
            $( '.gr-tab-btn' ).removeClass( 'active' ).attr( 'aria-selected', 'false' )
                .filter( '[data-tab="' + name + '"]' ).addClass( 'active' ).attr( 'aria-selected', 'true' );
            $( '.gr-tab-panel' ).removeClass( 'active' );
            $( '#gr-tab-' + name ).addClass( 'active' );
        }
        $( '.gr-tab-btn' ).on( 'click', function () {
            switchTab( $( this ).data( 'tab' ) );
        } );
        $( '[data-jump-tab]' ).on( 'click', function ( e ) {
            e.preventDefault();
            switchTab( $( this ).data( 'jump-tab' ) );
        } );

        // Calc average rating safely
        function avgRating( list ) {
            if ( !list.length ) return 5.0;
            var sum = 0;
            for ( var i = 0; i < list.length; i++ ) {
                sum += Math.max( 1, Math.min( 5, parseFloat( list[ i ].rating ) || 5 ) );
            }
            return parseFloat( ( sum / list.length ).toFixed( 1 ) );
        }

        function getActiveId() {
            if ( activeSource === 'manual' ) return 'manual';
            if ( activeSource === 'custom' && connectedBiz && connectedBiz.id ) return connectedBiz.id;
            return $preset.val() || 'preset_dental';
        }

        function buildShortcode() {
            var id = getActiveId();
            var parts = [
                'grreview_google_reviews',
                'id="' + id.replace( /"/g, '' ) + '"',
                'layout="' + $layout.val() + '"'
            ];
            if ( $theme.val() !== 'light' ) parts.push( 'theme="' + $theme.val() + '"' );
            if ( $lang.val() !== 'auto' ) parts.push( 'lang="' + $lang.val() + '"' );
            if ( $minRating.val() !== '4' ) parts.push( 'min_rating="' + $minRating.val() + '"' );
            if ( parseInt( $limit.val(), 10 ) !== 6 ) parts.push( 'limit="' + Math.max( 1, Math.min( 30, parseInt( $limit.val(), 10 ) || 6 ) ) + '"' );
            if ( $sort.val() !== 'default' ) parts.push( 'sort="' + $sort.val() + '"' );
            if ( $layout.val() === 'floating' && $position.val() !== 'right' ) parts.push( 'position="' + $position.val() + '"' );
            if ( $accent.val() && $accent.val().toLowerCase() !== '#2563eb' ) parts.push( 'accent="' + $accent.val() + '"' );
            if ( $starColor.val() && $starColor.val().toLowerCase() !== '#fbbc04' ) parts.push( 'star_color="' + $starColor.val() + '"' );
            if ( $radius.val() && $radius.val() !== '16px' ) parts.push( 'radius="' + $radius.val() + '"' );
            $shortcode.val( '[' + parts.join( ' ' ) + ']' );
        }

        function renderPreview() {
            buildShortcode();
            if ( !window.GRReviewWidget || typeof window.GRReviewWidget.render !== 'function' ) {
                return;
            }
            $stage.empty();
            var mount = document.createElement( 'div' );
            mount.className = 'grr-widget-mount';
            if ( $layout.val() === 'floating' ) {
                mount.setAttribute( 'data-preview-inline', 'true' );
            }
            $stage[ 0 ].appendChild( mount );

            var conf;
            if ( activeSource === 'manual' ) {
                conf = {
                    source: 'manual',
                    business_name: cfg.site_name || 'Customer Reviews',
                    rating: avgRating( manualReviews ),
                    total_reviews: manualReviews.length,
                    google_url: cfg.home_url || 'https://maps.google.com',
                    reviews: manualReviews
                };
            } else if ( activeSource === 'custom' && connectedBiz && Array.isArray( connectedBiz.reviews ) ) {
                conf = JSON.parse( JSON.stringify( connectedBiz ) );
                conf.source = 'google';
            } else {
                conf = window.GRReviewWidget.getPreset( $preset.val() || 'preset_dental' );
            }

            conf.layout = $layout.val();
            conf.theme = $theme.val();
            conf.lang = $lang.val();
            conf.min_rating = $minRating.val();
            conf.limit = Math.max( 1, Math.min( 30, parseInt( $limit.val(), 10 ) || 6 ) );
            conf.sort = $sort.val();
            conf.position = $position.val();
            conf.accent_color = $accent.val();
            conf.star_color = $starColor.val();
            conf.border_radius = $radius.val();

            window.GRReviewWidget.render( mount, conf );
        }

        // Source switching
        function setSource( src ) {
            activeSource = src;
            $( '.gr-source-tab' ).removeClass( 'active' ).filter( '[data-source="' + src + '"]' ).addClass( 'active' );
            $( '#grCustomBusinessBox' ).toggle( src === 'custom' );
            $( '#grManualReviewsBox' ).toggle( src === 'manual' );
            $( '#grPresetPills' ).toggle( src === 'preset' );
            renderPreview();
        }
        $( '.gr-source-tab' ).on( 'click', function () {
            var src = $( this ).data( 'source' );
            setSource( src );
            $.post( cfg.ajax_url, {
                action: 'grreview_save_manual_reviews',
                nonce: cfg.nonce,
                reviews: JSON.stringify( manualReviews ),
                source: src
            } );
        } );

        // Layout pills
        $( '.gr-pill-layout' ).on( 'click', function () {
            var v = $( this ).data( 'val' );
            $( '.gr-pill-layout' ).removeClass( 'active' );
            $( this ).addClass( 'active' );
            $layout.val( v );
            renderPreview();
        } );

        // Theme pills
        $( '.gr-theme-pill' ).on( 'click', function () {
            var v = $( this ).data( 'val' );
            $( '.gr-theme-pill' ).removeClass( 'active' );
            $( this ).addClass( 'active' );
            $theme.val( v );
            renderPreview();
        } );

        // Presets
        $( '.gr-preset-pill' ).on( 'click', function () {
            var v = $( this ).data( 'val' );
            $( '.gr-preset-pill' ).removeClass( 'active' );
            $( this ).addClass( 'active' );
            $preset.val( v );
            renderPreview();
        } );

        $( '#cfgLang, #cfgMinRating, #cfgLimit, #cfgSort, #cfgPosition, #cfgAccent, #cfgStarColor, #cfgRadius' )
            .on( 'change input', renderPreview );

        // Viewport toggle
        $( '#btnViewDesktop' ).on( 'click', function () {
            $( this ).addClass( 'active' );
            $( '#btnViewMobile' ).removeClass( 'active' );
            $stage.removeClass( 'mobile-frame' );
            renderPreview();
        } );
        $( '#btnViewMobile' ).on( 'click', function () {
            $( this ).addClass( 'active' );
            $( '#btnViewDesktop' ).removeClass( 'active' );
            $stage.addClass( 'mobile-frame' );
            renderPreview();
        } );

        // Copy shortcode
        $( '#btnCopyShortcode' ).on( 'click', function () {
            var $btn = $( this );
            var text = $shortcode.val();
            function done() {
                $btn.text( i18n.copied || 'Copied!' );
                setTimeout( function () { $btn.text( i18n.copy || 'Copy Shortcode' ); }, 1800 );
            }
            if ( navigator.clipboard && navigator.clipboard.writeText ) {
                navigator.clipboard.writeText( text ).then( done ).catch( done );
            } else {
                $shortcode.trigger( 'select' );
                document.execCommand( 'copy' );
                done();
            }
        } );

        // Save defaults
        $( '#btnSaveDefaults' ).on( 'click', function () {
            var $n = $( '#grDefaultsNotice' );
            $n.css( 'color', '#475569' ).text( 'Saving...' );
            $.post( cfg.ajax_url, {
                action: 'grreview_save_defaults',
                nonce: cfg.nonce,
                layout: $layout.val(),
                theme: $theme.val(),
                lang: $lang.val(),
                sort: $sort.val(),
                position: $position.val(),
                min_rating: $minRating.val(),
                limit: $limit.val(),
                accent: $accent.val(),
                star_color: $starColor.val(),
                radius: $radius.val()
            } ).done( function ( resp ) {
                var ok = resp && resp.success;
                $n.css( 'color', ok ? '#047857' : '#b91c1c' )
                  .text( ( resp && resp.data && resp.data.message ) || ( ok ? 'Saved!' : 'Error' ) );
            } ).fail( function () {
                $n.css( 'color', '#b91c1c' ).text( 'Network error saving defaults.' );
            } );
        } );

        // Manual reviews CRUD (100% XSS-safe DOM creation)
        function renderManualList() {
            var $list = $( '#grManualReviewsList' ).empty();
            if ( !manualReviews.length ) {
                $list.append( $( '<div>', {
                    css: { padding: '12px', textAlign: 'center', color: '#64748b', fontSize: '12px', border: '1px dashed #cbd5e1', borderRadius: '8px', background: '#fff' },
                    text: 'No manual reviews yet. Click + Add Review above.'
                } ) );
                return;
            }
            manualReviews.forEach( function ( r, idx ) {
                var starsCount = Math.max( 1, Math.min( 5, parseInt( r.rating, 10 ) || 5 ) );
                var starsStr = new Array( starsCount + 1 ).join( '★' ) + new Array( 6 - starsCount ).join( '☆' );
                var $item = $( '<div>', { class: 'gr-manual-item' } );
                var $meta = $( '<div>', { css: { flex: 1, minWidth: 0 } } );
                var $head = $( '<div>', { css: { fontWeight: 700, fontSize: '12.5px', color: '#0f172a' } } );
                $head.append( $( '<span>', { text: r.author || 'Customer' } ) );
                $head.append( $( '<span>', { text: ' ' + starsStr, css: { color: '#d97706', marginLeft: '4px' } } ) );
                $head.append( $( '<span>', { text: ' · ' + ( r.date || 'Recently' ), css: { color: '#64748b', fontWeight: 400, fontSize: '11px' } } ) );
                $meta.append( $head );
                $meta.append( $( '<div>', { text: r.text || '', css: { fontSize: '12px', color: '#475569', marginTop: '3px', wordBreak: 'break-word' } } ) );
                var $del = $( '<button>', { type: 'button', class: 'gr-manual-del', text: 'Delete' } ).on( 'click', function () {
                    if ( !window.confirm( i18n.confirmDel || 'Delete this review?' ) ) return;
                    manualReviews.splice( idx, 1 );
                    renderManualList();
                    renderPreview();
                    $.post( cfg.ajax_url, {
                        action: 'grreview_save_manual_reviews',
                        nonce: cfg.nonce,
                        reviews: JSON.stringify( manualReviews ),
                        source: activeSource
                    } );
                } );
                $item.append( $meta, $del );
                $list.append( $item );
            } );
        }

        $( '#btnToggleAddReview' ).on( 'click', function () { $( '#grAddReviewForm' ).slideToggle( 160 ); } );
        $( '#btnCancelManualReview' ).on( 'click', function () { $( '#grAddReviewForm' ).slideUp( 160 ); } );
        $( '#btnSaveManualReview' ).on( 'click', function () {
            var author = $.trim( $( '#manualAuthor' ).val() );
            var text = $.trim( $( '#manualText' ).val() );
            if ( !author || !text ) {
                window.alert( 'Please enter both a customer name and review text.' );
                return;
            }
            manualReviews.unshift( {
                author: author,
                rating: Math.max( 1, Math.min( 5, parseInt( $( '#manualRating' ).val(), 10 ) || 5 ) ),
                date: $.trim( $( '#manualDate' ).val() ) || 'Recently',
                verified: false,
                source: 'manual',
                text: text
            } );
            $( '#manualAuthor, #manualText' ).val( '' );
            $( '#grAddReviewForm' ).slideUp( 160 );
            renderManualList();
            renderPreview();
            $.post( cfg.ajax_url, {
                action: 'grreview_save_manual_reviews',
                nonce: cfg.nonce,
                reviews: JSON.stringify( manualReviews ),
                source: activeSource
            } );
        } );

        // Update connected business card (XSS-safe .text())
        function paintConnectedCard( biz, syncedAt ) {
            if ( !biz || !biz.business_name ) {
                $( '#grConnectedBusinessCard' ).hide();
                return;
            }
            var rating = ( parseFloat( biz.rating ) || 0 ).toFixed( 1 );
            var total = parseInt( biz.total_reviews, 10 ) || 0;
            var cached = Array.isArray( biz.reviews ) ? biz.reviews.length : 0;
            $( '#grConnectedBizName' ).text( biz.business_name );
            $( '#grConnectedBizDetails' ).text( rating + '★ · ' + total + ' reviews on Google · ' + cached + ' cached locally' );
            if ( syncedAt ) $( '#grLastSyncText' ).text( 'Last synced: ' + syncedAt );
            $( '#grConnectedBusinessCard' ).css( 'display', 'flex' );
        }

        // Google Live Connect (strictly server-side via wp_ajax + nonce + explicit consent)
        function connectBusiness() {
            var $btn = $( '#btnApplyPlaceId' );
            var $notice = $( '#grPlaceIdNotice' );
            var query = $.trim( $( '#cfgCustomPlaceId' ).val() );
            var $chk = $( '#chkConsentAgree' );

            if ( !consentGranted && $chk.length && !$chk.is( ':checked' ) ) {
                showNotice( $notice, 'err', 'Please tick the external service consent checkbox above first.' );
                return;
            }
            if ( !query ) {
                showNotice( $notice, 'err', 'Please enter a business name and city, Google Place ID, or Maps URL.' );
                return;
            }

            $btn.prop( 'disabled', true ).text( i18n.syncing || 'Searching & syncing...' );
            showNotice( $notice, 'info', 'Fetching public Google reviews and caching locally in WordPress...' );

            $.post( cfg.ajax_url, {
                action: 'grreview_connect_google',
                nonce: cfg.nonce,
                query: query,
                consent: ( $chk.length && $chk.is( ':checked' ) ) ? '1' : ( consentGranted ? '1' : '0' )
            } ).done( function ( resp ) {
                $btn.prop( 'disabled', false ).text( i18n.fetchBtn || 'Fetch & Cache' );
                if ( resp && resp.success && resp.data && resp.data.data ) {
                    consentGranted = true;
                    $( '#grConsentBox' ).slideUp( 160 );
                    connectedBiz = resp.data.data;
                    paintConnectedCard( connectedBiz, resp.data.synced_at || '' );
                    showNotice( $notice, 'ok', resp.data.message || 'Synced successfully.' );
                    activeSource = 'custom';
                    renderPreview();
                } else {
                    var msg = ( resp && resp.data && resp.data.message ) || 'Could not find reviews for that query.';
                    showNotice( $notice, 'err', msg );
                }
            } ).fail( function () {
                $btn.prop( 'disabled', false ).text( i18n.fetchBtn || 'Fetch & Cache' );
                showNotice( $notice, 'err', 'Request failed. Please check your connection and try again.' );
            } );
        }

        $( '#btnApplyPlaceId' ).on( 'click', connectBusiness );
        $( '#cfgCustomPlaceId' ).on( 'keydown', function ( e ) {
            if ( e.which === 13 ) { e.preventDefault(); connectBusiness(); }
        } );

        // Manual refresh
        $( '#btnSyncNow' ).on( 'click', function () {
            var $btn = $( this );
            var $notice = $( '#grPlaceIdNotice' );
            $btn.prop( 'disabled', true ).text( 'Syncing...' );
            $.post( cfg.ajax_url, { action: 'grreview_sync_now', nonce: cfg.nonce } )
                .done( function ( resp ) {
                    $btn.prop( 'disabled', false ).text( i18n.refreshBtn || 'Sync Now' );
                    if ( resp && resp.success && resp.data && resp.data.data ) {
                        connectedBiz = resp.data.data;
                        paintConnectedCard( connectedBiz, resp.data.synced_at || '' );
                        showNotice( $notice, 'ok', resp.data.message || 'Refreshed!' );
                        renderPreview();
                    } else {
                        showNotice( $notice, 'err', ( resp && resp.data && resp.data.message ) || 'Sync failed.' );
                    }
                } )
                .fail( function () {
                    $btn.prop( 'disabled', false ).text( i18n.refreshBtn || 'Sync Now' );
                    showNotice( $notice, 'err', 'Network error refreshing reviews.' );
                } );
        } );

        // Disconnect
        $( '#btnDisconnectBiz' ).on( 'click', function () {
            if ( !window.confirm( i18n.confirmDisc || 'Disconnect this Google business?' ) ) return;
            $.post( cfg.ajax_url, { action: 'grreview_disconnect_google', nonce: cfg.nonce } )
                .done( function () {
                    connectedBiz = null;
                    paintConnectedCard( null, '' );
                    $( '#cfgCustomPlaceId' ).val( '' );
                    setSource( 'preset' );
                } );
        } );

        // Schema tab save
        $( '#btnSaveSchema' ).on( 'click', function () {
            var $notice = $( '#grSchemaNotice' );
            $.post( cfg.ajax_url, {
                action: 'grreview_save_schema',
                nonce: cfg.nonce,
                enabled: $( '#chkSchemaEnabled' ).is( ':checked' ) ? '1' : '0',
                schema_type: $( '#cfgSchemaType' ).val()
            } ).done( function ( resp ) {
                showNotice( $notice, resp && resp.success ? 'ok' : 'err', ( resp && resp.data && resp.data.message ) || 'Saved.' );
            } );
        } );

        // Install check
        $( '#btnInstallCheck' ).on( 'click', function () {
            var $btn = $( this );
            var $res = $( '#grInstallCheckResult' );
            $btn.prop( 'disabled', true ).text( i18n.checking || 'Checking page...' );
            $.post( cfg.ajax_url, {
                action: 'grreview_install_check',
                nonce: cfg.nonce,
                url: $( '#grInstallCheckUrl' ).val()
            } ).done( function ( resp ) {
                $btn.prop( 'disabled', false ).text( i18n.checkBtn || 'Check This Page' );
                var d = resp && resp.data ? resp.data : { ok: false, message: 'Unexpected response.' };
                showNotice( $res, d.ok ? 'ok' : 'err', d.message );
            } ).fail( function () {
                $btn.prop( 'disabled', false ).text( i18n.checkBtn || 'Check This Page' );
                showNotice( $res, 'err', 'Request failed. Please try again.' );
            } );
        } );

        // Dismiss review-gap card
        $( '#btnDismissGap' ).on( 'click', function () {
            $( '#grGapCard' ).slideUp( 160 );
            $.post( cfg.ajax_url, { action: 'grreview_dismiss_gap', nonce: cfg.nonce } );
        } );

        // WP.org Review ask card
        $( '[data-prompt-action]' ).on( 'click', function () {
            var st = $( this ).data( 'prompt-action' );
            $( '#grReviewAskCard' ).slideUp( 160 );
            $.post( cfg.ajax_url, { action: 'grreview_review_prompt', nonce: cfg.nonce, status: st } );
        } );
        $( '#btnAskWrite' ).on( 'click', function () {
            $.post( cfg.ajax_url, { action: 'grreview_review_prompt', nonce: cfg.nonce, status: 'reviewed' } );
        } );

        // Boot
        renderManualList();
        setSource( activeSource );
    } );
} )( jQuery );
