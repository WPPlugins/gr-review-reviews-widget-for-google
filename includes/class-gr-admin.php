<?php
/**
 * Admin Settings & Builder Page for Google Reviews Widget
 *
 * @package GR_Review_Reviews_Widget_For_Google
 */

defined( 'ABSPATH' ) || exit;

class GRREVIEW_Admin {

    /**
     * Initialize Admin Hooks
     */
    public static function init() {
        add_action( 'admin_menu', array( __CLASS__, 'add_admin_menu' ) );
        add_action( 'admin_enqueue_scripts', array( __CLASS__, 'enqueue_admin_assets' ) );
        add_action( 'wp_ajax_grreview_save_place_id', array( __CLASS__, 'ajax_save_place_id' ) );
        add_action( 'wp_ajax_grreview_save_manual_reviews', array( __CLASS__, 'ajax_save_manual_reviews' ) );
        add_action( 'wp_ajax_grreview_connect_google', array( __CLASS__, 'ajax_connect_google' ) );
    }

    /**
     * AJAX handler to search and sync live Google reviews
     */
    public static function ajax_connect_google() {
        if ( ! check_ajax_referer( 'grreview_admin_nonce', 'nonce', false ) && ! current_user_can( 'manage_options' ) ) {
            wp_send_json_error( array( 'message' => 'Security check failed. Please refresh the page.' ) );
        }
        if ( ! current_user_can( 'manage_options' ) ) {
            wp_send_json_error( array( 'message' => 'Permission denied' ) );
        }

        $query = sanitize_text_field( wp_unslash( $_POST['query'] ?? '' ) );
        if ( empty( $query ) ) {
            wp_send_json_error( array( 'message' => 'Please enter a business name, Place ID, or Google Maps URL.' ) );
        }

        // Call BestHelpTool fetch_business engine
        $api_url = 'https://besthelptool.com/api.php?action=fetch_business&name=' . rawurlencode( $query );
        $response = wp_remote_get( $api_url, array(
            'timeout'    => 20,
            'user-agent' => 'WordPress/GRReview-Plugin; ' . home_url(),
        ) );

        if ( is_wp_error( $response ) ) {
            // Fallback domain
            $api_url_fallback = 'https://besthelptool.site/grreview/api.php?action=fetch_business&name=' . rawurlencode( $query );
            $response = wp_remote_get( $api_url_fallback, array(
                'timeout'    => 20,
                'user-agent' => 'WordPress/GRReview-Plugin; ' . home_url(),
            ) );
        }

        if ( is_wp_error( $response ) ) {
            wp_send_json_error( array( 'message' => 'Connection error: ' . $response->get_error_message() ) );
        }

        $status_code = wp_remote_retrieve_response_code( $response );
        $body        = wp_remote_retrieve_body( $response );
        $data        = json_decode( $body, true );

        if ( 200 !== $status_code || empty( $data ) || 'success' !== ( $data['status'] ?? '' ) || empty( $data['data'] ) ) {
            $msg = ! empty( $data['message'] ) ? $data['message'] : 'Unable to find Google reviews for "' . esc_html( $query ) . '". Please check the spelling or enter a specific city.';
            wp_send_json_error( array( 'message' => $msg ) );
        }

        $biz_data = $data['data'];

        // Save in WordPress options
        update_option( 'grreview_connected_business_data', $biz_data );
        update_option( 'grreview_connected_place_id', $biz_data['id'] );
        update_option( 'grreview_connected_business_name', $biz_data['business_name'] );
        update_option( 'grreview_active_source', 'custom' );

        $count = count( $biz_data['reviews'] ?? array() );
        $rating = $biz_data['rating'] ?? 5.0;

        wp_send_json_success( array(
            'data'    => $biz_data,
            'id'      => $biz_data['id'],
            'name'    => $biz_data['business_name'],
            'rating'  => $rating,
            'count'   => $count,
            'message' => 'Synced ' . $count . ' live Google reviews for ' . $biz_data['business_name'] . ' (' . $rating . '★ verified)!',
        ) );
    }

    /**
     * AJAX handler to save manually entered reviews
     */
    public static function ajax_save_manual_reviews() {
        if ( ! check_ajax_referer( 'grreview_admin_nonce', 'nonce', false ) && ! current_user_can( 'manage_options' ) ) {
            wp_send_json_error( array( 'message' => 'Security check failed. Please refresh the page.' ) );
        }
        if ( ! current_user_can( 'manage_options' ) ) {
            wp_send_json_error( array( 'message' => 'Permission denied' ) );
        }

        $raw_reviews = wp_unslash( $_POST['reviews'] ?? '' );
        $decoded = json_decode( $raw_reviews, true );
        if ( ! is_array( $decoded ) ) {
            $decoded = array();
        }

        $sanitized = array();
        foreach ( $decoded as $r ) {
            $author   = sanitize_text_field( $r['author'] ?? '' );
            $text     = sanitize_textarea_field( $r['text'] ?? '' );
            $date     = sanitize_text_field( $r['date'] ?? 'Recently' );
            $rating   = floatval( $r['rating'] ?? 5 );
            $verified = ! empty( $r['verified'] );

            if ( ! empty( $author ) && ! empty( $text ) ) {
                $sanitized[] = array(
                    'author'   => $author,
                    'rating'   => $rating,
                    'date'     => $date,
                    'verified' => $verified,
                    'text'     => $text,
                );
            }
        }

        update_option( 'grreview_manual_reviews', $sanitized );

        if ( isset( $_POST['source'] ) ) {
            update_option( 'grreview_active_source', sanitize_text_field( wp_unslash( $_POST['source'] ) ) );
        }

        wp_send_json_success( array(
            'reviews' => $sanitized,
            'count'   => count( $sanitized ),
            'message' => 'Manual reviews saved successfully'
        ) );
    }

    /**
     * Get default starter manual reviews
     */
    public static function get_default_manual_reviews() {
        return array(
            array(
                'author'   => 'Sarah Jenkins',
                'rating'   => 5,
                'date'     => '2 days ago',
                'verified' => true,
                'text'     => 'Outstanding customer service and extraordinary quality! Completely exceeded our expectations. Best experience we have had.',
            ),
            array(
                'author'   => 'Michael Chang',
                'rating'   => 5,
                'date'     => '1 week ago',
                'verified' => true,
                'text'     => 'Modern, punctual, and highly professional. Transparent communication and prompt turnaround. 5 stars without hesitation!',
            ),
        );
    }

    /**
     * AJAX handler to save connected Google Place ID
     */
    public static function ajax_save_place_id() {
        check_ajax_referer( 'grreview_admin_nonce', 'nonce' );
        if ( ! current_user_can( 'manage_options' ) ) {
            wp_send_json_error( array( 'message' => 'Permission denied' ) );
        }
        $place_id = sanitize_text_field( wp_unslash( $_POST['place_id'] ?? '' ) );
        update_option( 'grreview_connected_place_id', $place_id );
        wp_send_json_success( array(
            'place_id' => $place_id,
            'message'  => 'Saved successfully'
        ) );
    }

    /**
     * Register Admin Menu Page
     */
    public static function add_admin_menu() {
        add_menu_page(
            __( 'Google Reviews', 'gr-review-reviews-widget-for-google' ),
            __( 'Google Reviews', 'gr-review-reviews-widget-for-google' ),
            'manage_options',
            'grreview-google-reviews',
            array( __CLASS__, 'render_admin_page' ),
            'dashicons-star-filled',
            26
        );
    }

    /**
     * Enqueue Admin CSS & JS
     *
     * @param string $hook Page hook suffix.
     */
    public static function enqueue_admin_assets( $hook ) {
        $is_plugin_page = ( false !== strpos( (string) $hook, 'grreview-google-reviews' ) ) || ( isset( $_GET['page'] ) && 'grreview-google-reviews' === sanitize_text_field( wp_unslash( $_GET['page'] ) ) );
        if ( ! $is_plugin_page ) {
            return;
        }

        $css_ver     = file_exists( GRREVIEW_PLUGIN_DIR . 'assets/css/admin.css' ) ? filemtime( GRREVIEW_PLUGIN_DIR . 'assets/css/admin.css' ) : GRREVIEW_VERSION;
        $widget_ver  = file_exists( GRREVIEW_PLUGIN_DIR . 'assets/css/widget.css' ) ? filemtime( GRREVIEW_PLUGIN_DIR . 'assets/css/widget.css' ) : GRREVIEW_VERSION;
        $js_ver      = file_exists( GRREVIEW_PLUGIN_DIR . 'assets/js/admin.js' ) ? filemtime( GRREVIEW_PLUGIN_DIR . 'assets/js/admin.js' ) : GRREVIEW_VERSION;
        $engine_ver  = file_exists( GRREVIEW_PLUGIN_DIR . 'assets/js/widget.js' ) ? filemtime( GRREVIEW_PLUGIN_DIR . 'assets/js/widget.js' ) : GRREVIEW_VERSION;

        wp_enqueue_style( 'grreview-widget-style', GRREVIEW_PLUGIN_URL . 'assets/css/widget.css', array(), $widget_ver );
        wp_enqueue_style( 'grreview-admin-css', GRREVIEW_PLUGIN_URL . 'assets/css/admin.css', array( 'grreview-widget-style' ), $css_ver );
        wp_enqueue_script( 'grreview-widget-engine', GRREVIEW_PLUGIN_URL . 'assets/js/widget.js', array(), $engine_ver, true );
        wp_enqueue_script( 'grreview-admin-js', GRREVIEW_PLUGIN_URL . 'assets/js/admin.js', array( 'jquery', 'grreview-widget-engine' ), $js_ver, true );

        $manual_reviews = get_option( 'grreview_manual_reviews', self::get_default_manual_reviews() );
        $active_source  = get_option( 'grreview_active_source', 'preset' );

        wp_localize_script( 'grreview-admin-js', 'grreviewAdminData', array(
            'ajax_url'                => admin_url( 'admin-ajax.php' ),
            'nonce'                   => wp_create_nonce( 'grreview_admin_nonce' ),
            'saved_place_id'          => get_option( 'grreview_connected_place_id', '' ),
            'manual_reviews'          => $manual_reviews,
            'active_source'           => $active_source,
            'site_name'               => get_bloginfo( 'name' ) ? get_bloginfo( 'name' ) : 'Verified Customer Reviews',
            'connected_business_data' => get_option( 'grreview_connected_business_data', null ),
            'connected_business_name' => get_option( 'grreview_connected_business_name', '' ),
        ) );
    }

    /**
     * Render the Admin Dashboard & Studio Page
     */
    public static function render_admin_page() {
        $saved_place_id    = get_option( 'grreview_connected_place_id', '' );
        $connected_biz     = get_option( 'grreview_connected_business_data', null );
        $connected_name    = get_option( 'grreview_connected_business_name', '' );
        $active_source     = get_option( 'grreview_active_source', 'preset' );
        $default_widget_id = ! empty( $saved_place_id ) ? $saved_place_id : 'preset_dental';
        $extra_stage_attrs = '';
        if ( 'custom' === $active_source && ! empty( $connected_biz ) ) {
            $extra_stage_attrs = ' data-config="' . esc_attr( wp_json_encode( $connected_biz ) ) . '"';
        }

        $cloud_studio_url = 'https://besthelptool.com/?ref=wp';
        if ( ! empty( $connected_biz ) ) {
            $b64_config = base64_encode( wp_json_encode( $connected_biz ) );
            $cloud_studio_url = 'https://besthelptool.com/?id=' . rawurlencode( $default_widget_id ) . '&name=' . rawurlencode( $connected_name ? $connected_name : ( $connected_biz['business_name'] ?? '' ) ) . '&ref=wp#config=' . rawurlencode( $b64_config );
        } elseif ( ! empty( $saved_place_id ) ) {
            $cloud_studio_url = 'https://besthelptool.com/?id=' . rawurlencode( $saved_place_id ) . '&ref=wp';
        }
        ?>
        <div class="wrap gr-admin-wrap">
            
            <!-- Top Hero Brand Header Bar -->
            <div class="gr-admin-header">
                <div class="gr-admin-title-row">
                    <div class="gr-admin-brand">
                        <div class="gr-admin-logo">
                            <span>★</span>
                        </div>
                        <div>
                            <div class="gr-admin-title-badge-wrap">
                                <h1><?php esc_html_e( 'Google Reviews Widget Studio', 'gr-review-reviews-widget-for-google' ); ?></h1>
                                <span class="gr-badge gr-badge-free">100% Free Forever</span>
                                <span class="gr-badge gr-badge-gpl">Verified GPL</span>
                            </div>
                            <p class="gr-admin-subtitle"><?php esc_html_e( 'Showcase verified customer testimonials & Google star ratings with zero page speed penalty.', 'gr-review-reviews-widget-for-google' ); ?></p>
                            
                            <div class="gr-header-stats-row">
                                <span class="gr-stat-pill">⭐ <strong>4.9★</strong> Rating</span>
                                <span class="gr-stat-pill">⚡ <strong>&lt; 10ms</strong> Engine</span>
                                <span class="gr-stat-pill">🔒 <strong>Zero</strong> Google Cloud API Key</span>
                                <span class="gr-stat-pill">📱 <strong>100%</strong> Mobile Responsive</span>
                            </div>
                        </div>
                    </div>
                    
                    <div class="gr-admin-top-links">
                        <a href="#grPricingSection" class="gr-btn-pricing-badge">
                            <span>👑</span> <?php esc_html_e( 'Pro ($2.99/mo) ↓', 'gr-review-reviews-widget-for-google' ); ?>
                        </a>

                        <a href="<?php echo esc_url( $cloud_studio_url ); ?>" target="_blank" rel="noopener noreferrer" class="gr-btn-gradient">
                            <span>🚀</span> <?php esc_html_e( 'Cloud Studio & Generator ↗', 'gr-review-reviews-widget-for-google' ); ?>
                        </a>
                        <a href="https://besthelptool.com/protools/" target="_blank" rel="noopener noreferrer" class="gr-btn-secondary">
                            <span>🛠️</span> <?php esc_html_e( 'More Pro Tools ↗', 'gr-review-reviews-widget-for-google' ); ?>
                        </a>
                    </div>
                </div>
            </div>

            <!-- Main Layout Grid (Controls Left, Live Preview Right) -->
            <div class="gr-admin-grid">
                
                <!-- Left Column: Controls & Shortcode Generator -->
                <div class="gr-admin-col-left">
                    
                    <!-- Widget Customizer Form -->
                    <div class="gr-card gr-card-customizer">
                        <h3>⚙️ <?php esc_html_e( 'Configure Display & Layout', 'gr-review-reviews-widget-for-google' ); ?></h3>
                        <p class="gr-card-desc"><?php esc_html_e( 'Click any layout style or business preset below to preview changes live:', 'gr-review-reviews-widget-for-google' ); ?></p>

                        <!-- Layout Selector Pills -->
                        <div class="gr-form-group">
                            <label><?php esc_html_e( '1. Select Layout Style:', 'gr-review-reviews-widget-for-google' ); ?></label>
                            <div class="gr-pills-grid" id="grLayoutPills">
                                <button type="button" class="gr-pill-layout active" data-val="carousel">
                                    <span class="gr-pill-icon">🎠</span>
                                    <span class="gr-pill-name">Carousel</span>
                                    <span class="gr-pill-sub">Touch Slider</span>
                                </button>
                                <button type="button" class="gr-pill-layout" data-val="grid">
                                    <span class="gr-pill-icon">🧱</span>
                                    <span class="gr-pill-name">Masonry</span>
                                    <span class="gr-pill-sub">Multi-Column</span>
                                </button>
                                <button type="button" class="gr-pill-layout" data-val="list">
                                    <span class="gr-pill-icon">📜</span>
                                    <span class="gr-pill-name">Feed</span>
                                    <span class="gr-pill-sub">Vertical List</span>
                                </button>
                                <button type="button" class="gr-pill-layout" data-val="badge">
                                    <span class="gr-pill-icon">🏷️</span>
                                    <span class="gr-pill-name">Badge</span>
                                    <span class="gr-pill-sub">Compact Pill</span>
                                </button>
                                <button type="button" class="gr-pill-layout" data-val="floating">
                                    <span class="gr-pill-icon">📌</span>
                                    <span class="gr-pill-name">Floating</span>
                                    <span class="gr-pill-sub">Sticky Corner</span>
                                </button>
                            </div>
                            <select id="cfgLayout" class="screen-reader-text">
                                <option value="carousel" selected>Carousel Slider</option>
                                <option value="grid">Masonry Grid</option>
                                <option value="list">Vertical Feed</option>
                                <option value="badge">Compact Badge</option>
                                <option value="floating">Floating Badge</option>
                            </select>
                        </div>

                        <!-- Theme & Filter Two-Column Controls -->
                        <div class="gr-form-row-2col">
                            <div class="gr-form-group">
                                <label><?php esc_html_e( 'Theme Style:', 'gr-review-reviews-widget-for-google' ); ?></label>
                                <div class="gr-theme-toggle-group" id="grThemePills">
                                    <button type="button" class="gr-theme-pill active" data-val="light">
                                        <span>☀️</span> Light
                                    </button>
                                    <button type="button" class="gr-theme-pill" data-val="dark">
                                        <span>🌙</span> Dark
                                    </button>
                                </div>
                                <select id="cfgTheme" class="screen-reader-text">
                                    <option value="light" selected>Light</option>
                                    <option value="dark">Dark</option>
                                </select>
                            </div>

                            <div class="gr-form-group">
                                <label for="cfgMinRating"><?php esc_html_e( 'Filter Min Rating:', 'gr-review-reviews-widget-for-google' ); ?></label>
                                <select id="cfgMinRating" class="widefat gr-select-styled">
                                    <option value="4" selected>⭐ 4★ & 5★ reviews only</option>
                                    <option value="5">⭐⭐⭐⭐⭐ 5★ reviews exclusively</option>
                                    <option value="1">🌟 Show all reviews</option>
                                </select>
                            </div>
                        </div>



                        <!-- Business Review Source Selector -->
                        <div class="gr-form-group">
                            <label><?php esc_html_e( '2. Google Reviews Source:', 'gr-review-reviews-widget-for-google' ); ?></label>

                            <!-- Source Tabs: 3 Options -->
                            <?php
                            $is_manual = ( 'manual' === $active_source );
                            $is_custom = ( 'custom' === $active_source );
                            $is_preset = ( ! $is_manual && ! $is_custom );
                            ?>
                            <div style="display:flex; gap:8px; margin-bottom:12px;">
                                <button type="button" class="gr-source-tab <?php echo $is_manual ? 'active' : ''; ?>" id="tabSourceManual" data-target="manual" style="flex:1; padding:10px 8px; border:2px solid <?php echo $is_manual ? '#2563eb' : '#e2e8f0'; ?>; border-radius:8px; background:<?php echo $is_manual ? '#eff6ff' : '#fff'; ?>; cursor:pointer; text-align:left;">
                                    <div style="font-weight:700; font-size:12px; color:#1e293b;">✍️ <?php esc_html_e( 'Enter Manually', 'gr-review-reviews-widget-for-google' ); ?></div>
                                    <div style="font-size:10px; color:#64748b;"><?php esc_html_e( 'Type Reviews', 'gr-review-reviews-widget-for-google' ); ?></div>
                                </button>
                                <button type="button" class="gr-source-tab <?php echo $is_custom ? 'active' : ''; ?>" id="tabSourceCustom" data-target="custom" style="flex:1; padding:10px 8px; border:2px solid <?php echo $is_custom ? '#2563eb' : '#e2e8f0'; ?>; border-radius:8px; background:<?php echo $is_custom ? '#eff6ff' : '#fff'; ?>; cursor:pointer; text-align:left;">
                                    <div style="font-weight:700; font-size:12px; color:#1e293b;">📍 <?php esc_html_e( 'Place ID', 'gr-review-reviews-widget-for-google' ); ?></div>
                                    <div style="font-size:10px; color:#64748b;"><?php esc_html_e( 'Google Maps ID', 'gr-review-reviews-widget-for-google' ); ?></div>
                                </button>
                                <button type="button" class="gr-source-tab <?php echo $is_preset ? 'active' : ''; ?>" id="tabSourcePreset" data-target="preset" style="flex:1; padding:10px 8px; border:2px solid <?php echo $is_preset ? '#2563eb' : '#e2e8f0'; ?>; border-radius:8px; background:<?php echo $is_preset ? '#eff6ff' : '#fff'; ?>; cursor:pointer; text-align:left;">
                                    <div style="font-weight:700; font-size:12px; color:#1e293b;">🎭 <?php esc_html_e( 'Presets', 'gr-review-reviews-widget-for-google' ); ?></div>
                                    <div style="font-size:10px; color:#64748b;"><?php esc_html_e( 'Sample Reviews', 'gr-review-reviews-widget-for-google' ); ?></div>
                                </button>
                            </div>

                            <!-- 1. Custom Place ID / Google Sync Box -->
                            <div id="grCustomBusinessBox" style="<?php echo $is_custom ? '' : 'display:none;'; ?> background:#f8fafc; padding:14px; border-radius:8px; border:1px solid #cbd5e1; margin-bottom:12px;">
                                <label for="cfgCustomPlaceId" style="display:block; font-weight:600; font-size:13px; margin-bottom:6px; color:#0f172a;">
                                    <?php esc_html_e( 'Connect Google Business (Name, Place ID, or Maps Link):', 'gr-review-reviews-widget-for-google' ); ?>
                                </label>
                                <div style="display:flex; gap:8px;">
                                    <input type="text" id="cfgCustomPlaceId" class="widefat" placeholder="<?php esc_attr_e( 'e.g. Charming Smiles, dombivli or Google Place ID', 'gr-review-reviews-widget-for-google' ); ?>" value="<?php echo esc_attr( get_option( 'grreview_connected_business_name', $saved_place_id ) ); ?>" style="padding:8px 12px; border-radius:6px; border:1px solid #cbd5e1; font-size:13px;">
                                    <button type="button" id="btnApplyPlaceId" class="button button-primary" style="white-space:nowrap; padding:0 16px; font-weight:600;">
                                        <?php esc_html_e( 'Fetch & Sync ⚡', 'gr-review-reviews-widget-for-google' ); ?>
                                    </button>
                                </div>
                                <div id="grPlaceIdNotice" style="display:none; margin-top:8px; font-size:12px; font-weight:600; padding:8px 12px; border-radius:6px;"></div>
                                
                                <!-- Connected Business Status Card -->
                                <div id="grConnectedBusinessCard" style="<?php echo ( ! empty( $connected_biz ) && ! empty( $connected_name ) ) ? '' : 'display:none;'; ?> margin-top:12px; background:#f0fdf4; border:1px solid #86efac; border-radius:8px; padding:12px 14px;">
                                    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
                                        <div style="display:flex; align-items:center; gap:10px;">
                                            <span style="font-size:24px;">🏢</span>
                                            <div>
                                                <div style="font-weight:700; color:#14532d; font-size:13px;" id="grConnectedBizName">
                                                    <?php echo esc_html( $connected_name ? $connected_name : ( $connected_biz['business_name'] ?? 'Connected Business' ) ); ?>
                                                </div>
                                                <div style="font-size:12px; color:#166534; margin-top:2px;" id="grConnectedBizDetails">
                                                    ⭐ <?php echo esc_html( $connected_biz['rating'] ?? '5.0' ); ?> Rating • <?php echo esc_html( $connected_biz['total_reviews'] ?? '0' ); ?> Reviews on Google • <?php echo count( $connected_biz['reviews'] ?? array() ); ?> Live Reviews Synced
                                                </div>
                                            </div>
                                        </div>
                                        <span style="background:#22c55e; color:#fff; font-size:11px; font-weight:700; padding:3px 9px; border-radius:12px; text-transform:uppercase; letter-spacing:0.5px;">✓ Live &amp; Active</span>
                                    </div>
                                </div>
                                <p style="margin:8px 0 0; font-size:11px; color:#64748b; line-height:1.4;">
                                    💡 <?php esc_html_e( 'Type your business name & city (e.g. "Charming Smiles, dombivli") or paste your Google Place ID. We automatically sync your real 5-star Google ratings & verified reviews!', 'gr-review-reviews-widget-for-google' ); ?>
                                </p>
                            </div>

                            <!-- 2. Manual Reviews Creator Box -->
                            <div id="grManualReviewsBox" style="<?php echo $is_manual ? '' : 'display:none;'; ?> background:#f8fafc; padding:14px; border-radius:8px; border:1px solid #cbd5e1; margin-bottom:12px;">
                                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                                    <div>
                                        <strong style="font-size:13px; color:#0f172a; display:block;">✍️ <?php esc_html_e( 'Manually Entered Reviews', 'gr-review-reviews-widget-for-google' ); ?></strong>
                                        <span style="font-size:11px; color:#64748b;"><?php esc_html_e( 'Type and showcase your customer testimonials.', 'gr-review-reviews-widget-for-google' ); ?></span>
                                    </div>
                                    <button type="button" id="btnToggleAddReview" class="button button-primary" style="font-size:12px; font-weight:600;">
                                        ➕ <?php esc_html_e( 'Add Review', 'gr-review-reviews-widget-for-google' ); ?>
                                    </button>
                                </div>

                                <!-- Collapsible Add Form -->
                                <div id="grAddReviewForm" style="display:none; background:#ffffff; border:1px solid #e2e8f0; border-radius:8px; padding:14px; margin-bottom:12px; box-shadow:0 1px 3px rgba(0,0,0,0.06);">
                                    <div style="font-weight:700; font-size:12px; color:#1e293b; margin-bottom:8px; text-transform:uppercase; letter-spacing:0.5px;">
                                        <?php esc_html_e( 'New Customer Review Details', 'gr-review-reviews-widget-for-google' ); ?>
                                    </div>
                                    <div style="margin-bottom:8px;">
                                        <label style="display:block; font-size:11px; font-weight:600; color:#475569; margin-bottom:4px;"><?php esc_html_e( 'Customer Name:', 'gr-review-reviews-widget-for-google' ); ?></label>
                                        <input type="text" id="manualAuthor" class="widefat" placeholder="e.g. David Miller" style="padding:6px 10px; border-radius:6px; font-size:13px;">
                                    </div>
                                    <div style="display:flex; gap:8px; margin-bottom:8px;">
                                        <div style="flex:1;">
                                            <label style="display:block; font-size:11px; font-weight:600; color:#475569; margin-bottom:4px;"><?php esc_html_e( 'Rating:', 'gr-review-reviews-widget-for-google' ); ?></label>
                                            <select id="manualRating" class="widefat" style="padding:6px 10px; border-radius:6px; font-size:13px;">
                                                <option value="5" selected>⭐⭐⭐⭐⭐ (5 Stars)</option>
                                                <option value="4">⭐⭐⭐⭐ (4 Stars)</option>
                                                <option value="3">⭐⭐⭐ (3 Stars)</option>
                                                <option value="2">⭐⭐ (2 Stars)</option>
                                                <option value="1">⭐ (1 Star)</option>
                                            </select>
                                        </div>
                                        <div style="flex:1;">
                                            <label style="display:block; font-size:11px; font-weight:600; color:#475569; margin-bottom:4px;"><?php esc_html_e( 'Date:', 'gr-review-reviews-widget-for-google' ); ?></label>
                                            <input type="text" id="manualDate" class="widefat" placeholder="e.g. 2 days ago" value="Recently" style="padding:6px 10px; border-radius:6px; font-size:13px;">
                                        </div>
                                    </div>
                                    <div style="margin-bottom:8px;">
                                        <label style="display:block; font-size:11px; font-weight:600; color:#475569; margin-bottom:4px;"><?php esc_html_e( 'Review Content:', 'gr-review-reviews-widget-for-google' ); ?></label>
                                        <textarea id="manualText" class="widefat" rows="3" placeholder="<?php esc_attr_e( 'e.g. Absolutely fantastic service! Exceeded all our expectations.', 'gr-review-reviews-widget-for-google' ); ?>" style="padding:6px 10px; border-radius:6px; font-size:13px;"></textarea>
                                    </div>
                                    <div style="margin-bottom:10px;">
                                        <label style="font-size:12px; color:#475569; cursor:pointer;">
                                            <input type="checkbox" id="manualVerified" checked> <?php esc_html_e( 'Verified Google Customer Badge', 'gr-review-reviews-widget-for-google' ); ?>
                                        </label>
                                    </div>
                                    <div style="display:flex; justify-content:flex-end; gap:8px;">
                                        <button type="button" id="btnCancelManualReview" class="button"><?php esc_html_e( 'Cancel', 'gr-review-reviews-widget-for-google' ); ?></button>
                                        <button type="button" id="btnSaveManualReview" class="button button-primary" style="font-weight:600;"><?php esc_html_e( '✓ Save Review', 'gr-review-reviews-widget-for-google' ); ?></button>
                                    </div>
                                </div>

                                <!-- Current Reviews List -->
                                <div id="grManualReviewsList" style="display:flex; flex-direction:column; gap:8px;"></div>
                            </div>

                            <!-- 3. Business Preset Selector Pills -->
                            <div class="gr-presets-stack" id="grPresetPills" style="<?php echo $is_preset ? '' : 'display:none;'; ?>">
                                <button type="button" class="gr-preset-pill active" data-val="preset_dental">
                                    <span class="gr-preset-avatar">🦷</span>
                                    <div class="gr-preset-meta">
                                        <strong>BrightSmile Dental Studio</strong>
                                        <span>4.9★ (184 verified reviews) &bull; Healthcare & Dental</span>
                                    </div>
                                    <span class="gr-preset-check">✓</span>
                                </button>
                                <button type="button" class="gr-preset-pill" data-val="preset_bakery">
                                    <span class="gr-preset-avatar">🥐</span>
                                    <div class="gr-preset-meta">
                                        <strong>Artisan Bakery & Cafe</strong>
                                        <span>4.9★ (312 verified reviews) &bull; Restaurant & Food</span>
                                    </div>
                                    <span class="gr-preset-check">✓</span>
                                </button>
                                <button type="button" class="gr-preset-pill" data-val="preset_law">
                                    <span class="gr-preset-avatar">⚖️</span>
                                    <div class="gr-preset-meta">
                                        <strong>Summit Legal Partners</strong>
                                        <span>5.0★ (96 verified reviews) &bull; Corporate Law & Legal</span>
                                    </div>
                                    <span class="gr-preset-check">✓</span>
                                </button>
                            </div>
                            <select id="cfgBusinessPreset" class="screen-reader-text">
                                <option value="preset_dental" selected>BrightSmile Dental Studio</option>
                                <option value="preset_bakery">Artisan Bakery & Cafe</option>
                                <option value="preset_law">Summit Legal Partners</option>
                            </select>
                        </div>

                    </div>


                    <!-- Shortcode Quick-Copy Terminal Box -->
                    <div class="gr-card gr-card-shortcode">
                        <div class="gr-card-header-flex">
                            <div>
                                <h3>📋 <?php esc_html_e( 'Your Live WordPress Shortcode', 'gr-review-reviews-widget-for-google' ); ?></h3>
                                <p class="gr-card-desc"><?php esc_html_e( 'Copy and paste anywhere on your site (posts, pages, Gutenberg, Elementor, widgets):', 'gr-review-reviews-widget-for-google' ); ?></p>
                            </div>
                        </div>
                        
                        <div class="gr-terminal-box">
                            <div class="gr-terminal-header">
                                <div class="gr-terminal-dots">
                                    <span class="gr-dot-red"></span>
                                    <span class="gr-dot-yellow"></span>
                                    <span class="gr-dot-green"></span>
                                </div>
                                <span class="gr-terminal-tag">Shortcode</span>
                            </div>
                            <div class="gr-terminal-input-wrap">
                                <input type="text" id="grShortcodeOutput" readonly value='[grreview_google_reviews id="<?php echo esc_attr( $default_widget_id ); ?>" layout="carousel"]' class="gr-terminal-input">
                                <button type="button" id="btnCopyShortcode" class="gr-btn-copy" title="Copy to clipboard">
                                    <span class="gr-copy-icon">📋</span>
                                    <span class="gr-copy-label"><?php esc_html_e( 'Copy Shortcode', 'gr-review-reviews-widget-for-google' ); ?></span>
                                </button>
                            </div>
                        </div>
                        <div class="gr-shortcode-hints">
                            <span>🧩 Gutenberg Block</span> &bull; 
                            <span>🎨 Elementor &amp; Divi</span> &bull; 
                            <span>🧱 Bricks &amp; Oxygen</span> &bull; 
                            <span>⚡ High-Speed PHP</span>
                        </div>
                    </div>


                </div>

                <!-- Right Column: Mock Device Live Interactive Preview Stage -->
                <div class="gr-admin-col-right">
                    <div class="gr-card gr-preview-card">
                        
                        <!-- Mock Browser Window Titlebar -->
                        <div class="gr-preview-header">
                            <div class="gr-browser-controls">
                                <span class="gr-dot-window red"></span>
                                <span class="gr-dot-window yellow"></span>
                                <span class="gr-dot-window green"></span>
                            </div>

                            <div class="gr-preview-status">
                                <span class="gr-live-indicator">
                                    <span class="gr-dot-ping"></span>
                                    <span class="gr-dot-solid"></span>
                                </span>
                                <strong>⚡ <?php esc_html_e( 'Live Interactive Preview', 'gr-review-reviews-widget-for-google' ); ?></strong>
                            </div>

                            <!-- Responsive Viewport Switcher -->
                            <div class="gr-viewport-controls">
                                <button type="button" id="btnViewDesktop" class="gr-viewport-btn active" title="Desktop View (Full Width)">
                                    🖥️ <span class="gr-btn-text">Desktop</span>
                                </button>
                                <button type="button" id="btnViewMobile" class="gr-viewport-btn" title="Mobile iPhone View (375px)">
                                    📱 <span class="gr-btn-text">Mobile</span>
                                </button>
                            </div>
                        </div>

                        <!-- Stage Outer Wrapper -->
                        <div class="gr-preview-stage-container">
                            <div id="grAdminPreviewStage" class="gr-preview-stage">
                                <!-- Injected by widget.js -->
                                <div id="gr-review-widget" data-widget-id="<?php echo esc_attr( $default_widget_id ); ?>"<?php echo $extra_stage_attrs; ?>></div>
                            </div>
                        </div>

                        <div class="gr-preview-footer">
                            <div class="gr-footer-left">
                                <span>✨ <?php esc_html_e( 'Live Sandbox Preview &bull; Click cards or swipe carousel to interact.', 'gr-review-reviews-widget-for-google' ); ?></span>
                            </div>
                            <div class="gr-footer-right">
                                <span class="gr-tag-green">100% Core Web Vitals Ready</span>
                            </div>
                        </div>

                    </div>

                    <!-- High-Converting Google Business Sync Banner Card -->
                    <div class="gr-card gr-card-sync">
                        <div class="gr-sync-top">
                            <span class="gr-sync-icon-badge">📍</span>
                            <div>
                                <h3><?php esc_html_e( 'Display Your Real Google Business Reviews', 'gr-review-reviews-widget-for-google' ); ?></h3>
                                <p><?php esc_html_e( 'Connect your real Google Maps listing in 30 seconds. Zero Google Cloud credentials or billing required.', 'gr-review-reviews-widget-for-google' ); ?></p>
                            </div>
                        </div>
                        
                        <a href="<?php echo esc_url( $cloud_studio_url ); ?>" target="_blank" rel="noopener noreferrer" class="gr-btn-sync">
                            <span>✨</span> <?php esc_html_e( 'Generate Custom Widget on BestHelpTool.com ↗', 'gr-review-reviews-widget-for-google' ); ?>
                        </a>

                        <div class="gr-sync-guides-links">
                            <span class="gr-guides-label">Guides & Docs:</span>
                            <a href="https://besthelptool.com/blog/google-reviews-schema-recipe-wordpress/" target="_blank" rel="noopener noreferrer">📖 Review Schema Recipe Guide</a> &bull; 
                            <a href="https://besthelptool.com/blog/best-google-reviews-plugins-wordpress-comparison/" target="_blank" rel="noopener noreferrer">⚖️ Plugin Comparison</a> &bull; 
                            <a href="https://besthelptool.com/blog/gr-review-developer-docs-code-snippets/" target="_blank" rel="noopener noreferrer">🛠️ Developer Docs & Code Snippets</a>
                        </div>
                    </div>

                    <!-- More Free Tools 3-Card Grid -->
                    <div class="gr-card gr-card-tools">
                        <h3>🎁 <?php esc_html_e( 'More Free Business & Growth Tools', 'gr-review-reviews-widget-for-google' ); ?></h3>
                        <p class="gr-card-desc"><?php esc_html_e( 'Explore our suite of 100% free web utilities and calculators:', 'gr-review-reviews-widget-for-google' ); ?></p>
                        
                        <div class="gr-tools-mini-grid">
                            <a href="https://besthelptool.com/blog/google-reviews-schema-recipe-wordpress/" target="_blank" rel="noopener noreferrer" class="gr-mini-tool-card">
                                <span class="gr-tool-icon">🏷️</span>
                                <strong>Review Schema Recipe Guide</strong>
                                <span>JSON-LD rich star snippets</span>
                            </a>
                            <a href="https://besthelptool.com/seo-audit-tool/" target="_blank" rel="noopener noreferrer" class="gr-mini-tool-card">
                                <span class="gr-tool-icon">⚡</span>
                                <strong>PageSpeed Audit Tool</strong>
                                <span>Core Web Vitals testing</span>
                            </a>
                            <a href="https://besthelptool.com/protools/" target="_blank" rel="noopener noreferrer" class="gr-mini-tool-card">
                                <span class="gr-tool-icon">🛠️</span>
                                <strong>More Pro Tools</strong>
                                <span>Calculators & generators</span>
                            </a>
                        </div>
                    </div>

                </div>

            </div>
            <!-- 2-Plan Transparent Pricing Section -->
            <div id="grPricingSection" class="gr-pricing-section">
                <div class="gr-pricing-header">
                    <span class="gr-pricing-pill-badge">👑 Simple 2-Plan Pricing &bull; Free or Pro ($2.99/month)</span>
                    <h2 class="gr-pricing-title"><?php esc_html_e( 'Free Forever or 100% White–Label', 'gr-review-reviews-widget-for-google' ); ?></h2>
                    <p class="gr-pricing-sub">
                        <?php esc_html_e( 'No login, signup, or account registration required. Choose Free to embed immediately, or upgrade via Gumroad to remove all watermarks and get your clean widget without restrictions.', 'gr-review-reviews-widget-for-google' ); ?>
                    </p>
                </div>

                <!-- 2 Pricing Cards Grid -->
                <div class="gr-pricing-grid">
                    
                    <!-- Card 1: Free Plan -->
                    <div class="gr-pricing-card gr-pricing-card-free">
                        <div class="gr-pricing-card-content">
                            <span class="gr-plan-badge-free">Free Plan</span>
                            <div class="gr-plan-price-row">
                                <span class="gr-plan-price-num">$0</span>
                                <span class="gr-plan-price-sub">/ forever</span>
                            </div>
                            <p class="gr-plan-desc"><?php esc_html_e( 'Essential review embedding with zero registration. Perfect for testing and small websites.', 'gr-review-reviews-widget-for-google' ); ?></p>

                            <ul class="gr-pricing-features">
                                <li>
                                    <span class="gr-feature-icon-check">✓</span>
                                    <span><?php esc_html_e( '1 Website Embed', 'gr-review-reviews-widget-for-google' ); ?></span>
                                </li>
                                <li>
                                    <span class="gr-feature-icon-check">✓</span>
                                    <span><?php esc_html_e( 'Up to 5 Google Reviews Displayed', 'gr-review-reviews-widget-for-google' ); ?></span>
                                </li>
                                <li>
                                    <span class="gr-feature-icon-check">✓</span>
                                    <span><?php esc_html_e( 'Interactive Carousel & Grid Layouts', 'gr-review-reviews-widget-for-google' ); ?></span>
                                </li>
                                <li>
                                    <span class="gr-feature-icon-check">✓</span>
                                    <span><?php esc_html_e( 'Instant 1-Line Embed Code & iFrame', 'gr-review-reviews-widget-for-google' ); ?></span>
                                </li>
                                <li class="gr-feature-highlight">
                                    <span class="gr-feature-icon-check">✓</span>
                                    <strong><?php esc_html_e( 'Zero Login &bull; Zero Signup &bull; No Account', 'gr-review-reviews-widget-for-google' ); ?></strong>
                                </li>
                                <li class="gr-feature-muted">
                                    <span class="gr-feature-icon-dot">&bull;</span>
                                    <span><?php esc_html_e( 'Includes subtle "Powered by GR Review" badge', 'gr-review-reviews-widget-for-google' ); ?></span>
                                </li>
                            </ul>
                        </div>

                        <a href="#grLayoutPills" class="gr-btn-plan-free">
                            <?php esc_html_e( 'Build Free Widget →', 'gr-review-reviews-widget-for-google' ); ?>
                        </a>
                    </div>

                    <!-- Card 2: Pro Lifetime (Featured) -->
                    <div class="gr-pricing-card gr-pricing-card-pro">
                        <span class="gr-pricing-featured-badge"><?php esc_html_e( '★ FEATURED PAID PLAN', 'gr-review-reviews-widget-for-google' ); ?></span>
                        
                        <div class="gr-pricing-card-content">
                            <span class="gr-plan-badge-pro">Pro Plan</span>
                            <div class="gr-plan-price-row">
                                <span class="gr-plan-price-num">$2.99</span>
                                <span class="gr-plan-price-sub">/ month</span>
                                <span class="gr-plan-price-tag-onetime"><?php esc_html_e( 'Monthly', 'gr-review-reviews-widget-for-google' ); ?></span>
                            </div>
                            <p class="gr-plan-desc"><?php esc_html_e( 'Cancel anytime. Subscribe for $2.99/month on Gumroad, get your widget immediately with zero branding.', 'gr-review-reviews-widget-for-google' ); ?></p>

                            <ul class="gr-pricing-features">
                                <li class="gr-feature-highlight-amber">
                                    <span class="gr-feature-icon-check gr-feature-icon-pro">✓</span>
                                    <strong><?php esc_html_e( '100% White–Label (Remove All Watermarks)', 'gr-review-reviews-widget-for-google' ); ?></strong>
                                </li>
                                <li class="gr-feature-highlight-amber">
                                    <span class="gr-feature-icon-check gr-feature-icon-pro">✓</span>
                                    <strong><?php esc_html_e( '10 Live Google Reviews Displayed', 'gr-review-reviews-widget-for-google' ); ?></strong>
                                </li>
                                <li class="gr-feature-highlight-amber">
                                    <span class="gr-feature-icon-check gr-feature-icon-pro">✓</span>
                                    <strong><?php esc_html_e( '1 Live Widget Embed (Single Website / Location)', 'gr-review-reviews-widget-for-google' ); ?></strong>
                                </li>
                                <li>
                                    <span class="gr-feature-icon-check gr-feature-icon-pro">✓</span>
                                    <span><?php esc_html_e( 'All 5 Layouts (Carousel, Grid, Feed, Floating Badge, Pill)', 'gr-review-reviews-widget-for-google' ); ?></span>
                                </li>
                                <li>
                                    <span class="gr-feature-icon-check gr-feature-icon-pro">✓</span>
                                    <span><?php esc_html_e( 'Custom Colors, Themes & Dark Mode', 'gr-review-reviews-widget-for-google' ); ?></span>
                                </li>
                                <li>
                                    <span class="gr-feature-icon-check gr-feature-icon-pro">✓</span>
                                    <span><?php esc_html_e( 'WordPress, Shopify, Wix, Squarespace, HTML', 'gr-review-reviews-widget-for-google' ); ?></span>
                                </li>
                                <li class="gr-feature-highlight-amber">
                                    <span class="gr-feature-icon-check gr-feature-icon-pro">✓</span>
                                    <strong><?php esc_html_e( 'Only Gumroad Checkout &bull; No Login Required', 'gr-review-reviews-widget-for-google' ); ?></strong>
                                </li>
                                <li class="gr-feature-highlight-slate">
                                    <span class="gr-feature-icon-check gr-feature-icon-pro">✓</span>
                                    <strong><?php esc_html_e( 'Instant Activation &bull; Zero License Keys', 'gr-review-reviews-widget-for-google' ); ?></strong>
                                </li>
                            </ul>
                        </div>

                        <a href="https://3784150980641.gumroad.com/l/kqzon" target="_blank" rel="noopener noreferrer" class="gr-btn-plan-pro">
                            <?php esc_html_e( 'Upgrade on Gumroad ($2.99/month) →', 'gr-review-reviews-widget-for-google' ); ?>
                        </a>
                    </div>

                </div>

                <!-- Accepted Payment Methods Banner -->
                <div class="gr-pricing-payment-bar">
                    <span class="gr-payment-label"><?php esc_html_e( 'Accepted Payment Methods (100% Secure via Gumroad)', 'gr-review-reviews-widget-for-google' ); ?></span>
                    <div class="gr-payment-chips">
                        <span>💳 Visa &bull; Mastercard &bull; Amex</span>
                        <span class="gr-payment-divider">|</span>
                        <span>🅿️ PayPal</span>
                        <span class="gr-payment-divider">|</span>
                        <span>🍎 Apple Pay &bull; Google Pay</span>
                        <span class="gr-payment-divider">|</span>
                        <span>🇮🇳 UPI (GPay, PhonePe, Paytm)</span>
                    </div>
                </div>

                <!-- Zero-Hassle Instant Activation Guarantee Banner -->
                <div class="gr-pricing-guarantee-box">
                    <div class="gr-guarantee-pill">
                        <span>⚡ <?php esc_html_e( '100% Frictionless &bull; No Login &bull; No License Keys', 'gr-review-reviews-widget-for-google' ); ?></span>
                    </div>
                    <h4 class="gr-guarantee-title">
                        <?php esc_html_e( 'Get Your Widget Instantly After Gumroad Payment', 'gr-review-reviews-widget-for-google' ); ?>
                    </h4>
                    <p class="gr-guarantee-desc">
                        <?php esc_html_e( 'Zero signup, passwords, or license keys required. Simply complete your $2.99/month subscription on Gumroad, and you are instantly returned to your 100% white-label widget with all watermarks permanently removed.', 'gr-review-reviews-widget-for-google' ); ?>
                    </p>
                </div>

            </div>

        </div>
        <?php
    }
}
