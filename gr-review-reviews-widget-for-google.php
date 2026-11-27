<?php
/**
 * Plugin Name: Google Reviews Widget – Customer Reviews, Testimonials & Star Rating Slider (GR Review)
 * Plugin URI: https://besthelptool.com/grreview/
 * Description: Embed responsive customer testimonials and Google star ratings on your WordPress site. Includes Carousel, Masonry Grid, List, Floating Badge, and Compact Pill formats with zero page speed penalty.
 * Version: 1.0.8
 * Requires at least: 5.6
 * Requires PHP: 7.4
 * Author: BestHelpTool
 * Author URI: https://besthelptool.com/
 * License: GPLv2 or later
 * License URI: https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain: gr-review-reviews-widget-for-google
 * Domain Path: /languages
 *
 * @package GR_Review_Reviews_Widget_For_Google
 */

defined( 'ABSPATH' ) || exit;

// Define Plugin Constants with unique >=4 character prefix
define( 'GRREVIEW_VERSION', '1.0.8' );
define( 'GRREVIEW_PLUGIN_DIR', plugin_dir_path( __FILE__ ) );
define( 'GRREVIEW_PLUGIN_URL', plugin_dir_url( __FILE__ ) );
define( 'GRREVIEW_PLUGIN_BASENAME', plugin_basename( __FILE__ ) );

/**
 * Main Plugin Class
 */
final class GRREVIEW_Google_Reviews_Plugin {

    /**
     * Singleton instance
     *
     * @var GRREVIEW_Google_Reviews_Plugin
     */
    private static $instance = null;

    /**
     * Get singleton instance
     *
     * @return GRREVIEW_Google_Reviews_Plugin
     */
    public static function get_instance() {
        if ( is_null( self::$instance ) ) {
            self::$instance = new self();
        }
        return self::$instance;
    }

    /**
     * Constructor
     */
    private function __construct() {
        $this->includes();
        $this->init_hooks();
    }

    /**
     * Include required files
     */
    private function includes() {
        require_once GRREVIEW_PLUGIN_DIR . 'includes/class-gr-shortcode.php';
        require_once GRREVIEW_PLUGIN_DIR . 'includes/class-gr-widget.php';

        if ( is_admin() ) {
            require_once GRREVIEW_PLUGIN_DIR . 'includes/class-gr-admin.php';
        }
    }

    /**
     * Initialize WordPress hooks
     */
    private function init_hooks() {
        add_action( 'wp_enqueue_scripts', array( $this, 'register_frontend_assets' ) );
        add_action( 'widgets_init', array( $this, 'register_sidebar_widget' ) );
        add_action( 'init', array( $this, 'register_gutenberg_block' ) );

        // Add settings action link on plugins.php page
        add_filter( 'plugin_action_links_' . GRREVIEW_PLUGIN_BASENAME, array( $this, 'add_settings_link' ) );

        // Initialize submodules
        GRREVIEW_Shortcode::init();

        if ( is_admin() ) {
            GRREVIEW_Admin::init();
        }
    }

    /**
     * Register frontend CSS and JavaScript
     */
    public function register_frontend_assets() {
        wp_register_style(
            'grreview-widget-style',
            GRREVIEW_PLUGIN_URL . 'assets/css/widget.css',
            array(),
            GRREVIEW_VERSION
        );

        wp_register_script(
            'grreview-widget-script',
            GRREVIEW_PLUGIN_URL . 'assets/js/widget.js',
            array(),
            GRREVIEW_VERSION,
            true
        );
    }

    /**
     * Register classic sidebar widget
     */
    public function register_sidebar_widget() {
        register_widget( 'GRREVIEW_Google_Reviews_Widget' );
    }

    /**
     * Register simple Gutenberg server-rendered block
     */
    public function register_gutenberg_block() {
        if ( ! function_exists( 'register_block_type' ) ) {
            return;
        }

        register_block_type( 'grreview/google-reviews', array(
            'render_callback' => array( 'GRREVIEW_Shortcode', 'render_shortcode' ),
            'attributes'      => array(
                'id' => array(
                    'type'    => 'string',
                    'default' => 'preset_dental',
                ),
                'layout' => array(
                    'type'    => 'string',
                    'default' => 'carousel',
                ),
                'theme' => array(
                    'type'    => 'string',
                    'default' => 'light',
                ),
            ),
        ) );
    }

    /**
     * Add settings link to Plugins page
     *
     * @param array $links Plugin action links.
     * @return array
     */
    public function add_settings_link( $links ) {
        $settings_link = '<a href="' . esc_url( admin_url( 'admin.php?page=grreview-google-reviews' ) ) . '">' . esc_html__( '⚙️ Settings', 'gr-review-reviews-widget-for-google' ) . '</a>';
        $studio_link   = '<a href="https://besthelptool.com/" target="_blank" rel="noopener noreferrer">' . esc_html__( '🚀 Cloud Studio ↗', 'gr-review-reviews-widget-for-google' ) . '</a>';
        $hub_link      = '<a href="https://besthelptool.com/protools/" target="_blank" rel="noopener noreferrer">' . esc_html__( '🛠️ More Pro Tools ↗', 'gr-review-reviews-widget-for-google' ) . '</a>';
        array_unshift( $links, $hub_link );
        array_unshift( $links, $studio_link );
        array_unshift( $links, $settings_link );
        return $links;
    }
}

/**
 * Instantiate the plugin
 */
function grreview_google_reviews_widget_init() {
    return GRREVIEW_Google_Reviews_Plugin::get_instance();
}
add_action( 'plugins_loaded', 'grreview_google_reviews_widget_init', 0 );
