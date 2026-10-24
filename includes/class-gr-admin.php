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
        if ( 'toplevel_page_grreview-google-reviews' !== $hook ) {
            return;
        }

        wp_enqueue_style( 'grreview-admin-css', GRREVIEW_PLUGIN_URL . 'assets/css/admin.css', array(), GRREVIEW_VERSION );
        wp_enqueue_script( 'grreview-widget-engine', GRREVIEW_PLUGIN_URL . 'assets/js/widget.js', array(), GRREVIEW_VERSION, true );
        wp_enqueue_script( 'grreview-admin-js', GRREVIEW_PLUGIN_URL . 'assets/js/admin.js', array( 'jquery', 'grreview-widget-engine' ), GRREVIEW_VERSION, true );

        wp_localize_script( 'grreview-admin-js', 'grreviewAdminData', array(
            'ajax_url' => admin_url( 'admin-ajax.php' ),
            'nonce'    => wp_create_nonce( 'grreview_admin_nonce' ),
        ) );
    }

    /**
     * Render the Admin Dashboard & Studio Page
     */
    public static function render_admin_page() {
        ?>
        <div class="wrap gr-admin-wrap">
            <div class="gr-admin-header">
                <div class="gr-admin-title-row">
                    <div class="gr-admin-brand">
                        <span class="gr-admin-logo">★</span>
                        <div>
                            <h1><?php esc_html_e( 'Google Reviews Widget', 'gr-review-reviews-widget-for-google' ); ?></h1>
                            <p class="gr-admin-subtitle"><?php esc_html_e( 'Showcase verified customer testimonials & Google star ratings with zero page speed penalty.', 'gr-review-reviews-widget-for-google' ); ?></p>
                        </div>
                    </div>
                    <div class="gr-admin-top-links">
                        <a href="https://besthelptool.com/" target="_blank" rel="noopener noreferrer" class="button button-secondary"><?php esc_html_e( 'Cloud Studio & Generator ↗', 'gr-review-reviews-widget-for-google' ); ?></a>
                        <a href="https://besthelptool.com/" target="_blank" rel="noopener noreferrer" class="button button-primary"><?php esc_html_e( 'Explore All Tools ↗', 'gr-review-reviews-widget-for-google' ); ?></a>
                    </div>
                </div>
            </div>

            <!-- Main Layout Grid -->
            <div class="gr-admin-grid">
                
                <!-- Left Column: Controls & Shortcode Generator -->
                <div class="gr-admin-col-left">
                    
                    <!-- Shortcode Quick-Copy Box -->
                    <div class="gr-card">
                        <h3><?php esc_html_e( 'Your WordPress Shortcode', 'gr-review-reviews-widget-for-google' ); ?></h3>
                        <p class="gr-card-desc"><?php esc_html_e( 'Paste this shortcode anywhere in your posts, pages, widgets, or Elementor templates:', 'gr-review-reviews-widget-for-google' ); ?></p>
                        
                        <div class="gr-shortcode-box">
                            <input type="text" id="grShortcodeOutput" readonly value='[grreview_google_reviews id="preset_dental" layout="carousel"]' class="widefat code">
                            <button type="button" id="btnCopyShortcode" class="button button-secondary"><?php esc_html_e( 'Copy Shortcode', 'gr-review-reviews-widget-for-google' ); ?></button>
                        </div>
                    </div>

                    <!-- Widget Customizer Form -->
                    <div class="gr-card">
                        <h3><?php esc_html_e( 'Configure Display & Layout', 'gr-review-reviews-widget-for-google' ); ?></h3>

                        <div class="gr-form-group">
                            <label for="cfgLayout"><?php esc_html_e( 'Layout Format:', 'gr-review-reviews-widget-for-google' ); ?></label>
                            <select id="cfgLayout" class="widefat">
                                <option value="carousel" selected><?php esc_html_e( 'Carousel Slider (Horizontal)', 'gr-review-reviews-widget-for-google' ); ?></option>
                                <option value="grid"><?php esc_html_e( 'Masonry Grid (Multi-Column Wall)', 'gr-review-reviews-widget-for-google' ); ?></option>
                                <option value="list"><?php esc_html_e( 'Vertical Testimonial Feed', 'gr-review-reviews-widget-for-google' ); ?></option>
                                <option value="badge"><?php esc_html_e( 'Compact Header / Sidebar Pill', 'gr-review-reviews-widget-for-google' ); ?></option>
                                <option value="floating"><?php esc_html_e( 'Sticky Corner Floating Badge', 'gr-review-reviews-widget-for-google' ); ?></option>
                            </select>
                        </div>

                        <div class="gr-form-group">
                            <label for="cfgBusinessPreset"><?php esc_html_e( 'Business Sample Preset:', 'gr-review-reviews-widget-for-google' ); ?></label>
                            <select id="cfgBusinessPreset" class="widefat">
                                <option value="preset_dental" selected><?php esc_html_e( 'BrightSmile Dental Studio (4.9★ - 184 reviews)', 'gr-review-reviews-widget-for-google' ); ?></option>
                                <option value="preset_bakery"><?php esc_html_e( 'Artisan Bakery & Cafe (4.9★ - 312 reviews)', 'gr-review-reviews-widget-for-google' ); ?></option>
                                <option value="preset_law"><?php esc_html_e( 'Summit Legal Partners (5.0★ - 96 reviews)', 'gr-review-reviews-widget-for-google' ); ?></option>
                            </select>
                            <p class="description" style="margin-top:6px;">
                                <?php printf( esc_html__( 'Want to display your own Google Business reviews? %sCreate your custom Widget ID on BestHelpTool.com ↗%s', 'gr-review-reviews-widget-for-google' ), '<a href="https://besthelptool.com/" target="_blank" rel="noopener noreferrer"><strong>', '</strong></a>' ); ?>
                            </p>
                        </div>

                        <div class="gr-form-group">
                            <label for="cfgTheme"><?php esc_html_e( 'Theme Style:', 'gr-review-reviews-widget-for-google' ); ?></label>
                            <select id="cfgTheme" class="widefat">
                                <option value="light" selected><?php esc_html_e( 'Light Mode', 'gr-review-reviews-widget-for-google' ); ?></option>
                                <option value="dark"><?php esc_html_e( 'Dark Mode', 'gr-review-reviews-widget-for-google' ); ?></option>
                            </select>
                        </div>

                        <div class="gr-form-group">
                            <label for="cfgMinRating"><?php esc_html_e( 'Filter Min Rating:', 'gr-review-reviews-widget-for-google' ); ?></label>
                            <select id="cfgMinRating" class="widefat">
                                <option value="4" selected><?php esc_html_e( 'Show 4★ and 5★ reviews only', 'gr-review-reviews-widget-for-google' ); ?></option>
                                <option value="5"><?php esc_html_e( 'Show 5★ reviews exclusively', 'gr-review-reviews-widget-for-google' ); ?></option>
                                <option value="1"><?php esc_html_e( 'Show all reviews', 'gr-review-reviews-widget-for-google' ); ?></option>
                            </select>
                        </div>
                    </div>

                    <!-- Free Business Tools Card -->
                    <div class="gr-card">
                        <h3><?php esc_html_e( 'More Free Business Tools', 'gr-review-reviews-widget-for-google' ); ?></h3>
                        <p class="gr-card-desc"><?php esc_html_e( 'Discover our collection of free web tools, SEO page speed scanners, schema builders, and calculators to grow your online business.', 'gr-review-reviews-widget-for-google' ); ?></p>
                        <a href="https://besthelptool.com/" target="_blank" rel="noopener noreferrer" class="button button-secondary"><?php esc_html_e( 'Explore BestHelpTool.com ↗', 'gr-review-reviews-widget-for-google' ); ?></a>
                    </div>

                </div>

                <!-- Right Column: Live Interactive Preview Stage -->
                <div class="gr-admin-col-right">
                    <div class="gr-card gr-preview-card">
                        <div class="gr-preview-header">
                            <span class="gr-live-indicator">
                                <span class="gr-dot-ping"></span>
                                <span class="gr-dot-solid"></span>
                            </span>
                            <strong><?php esc_html_e( 'Live Widget Interactive Preview', 'gr-review-reviews-widget-for-google' ); ?></strong>
                        </div>

                        <div id="grAdminPreviewStage" class="gr-preview-stage">
                            <!-- Injected by widget.js -->
                            <div id="gr-review-widget" data-widget-id="preset_dental"></div>
                        </div>

                        <div class="gr-preview-footer">
                            <small><?php esc_html_e( 'This live preview accurately displays how the widget will look on your website.', 'gr-review-reviews-widget-for-google' ); ?></small>
                        </div>
                    </div>
                </div>

            </div>
        </div>
        <?php
    }
}
