<?php
/**
 * Plugin Name: GR Review – Google Reviews Widget
 * Plugin URI: https://besthelptool.com/
 * Description: Google reviews widget for WordPress — 12 layouts, 18 languages (incl. RTL), Gutenberg block & shortcode, local caching, manual reviews & schema. No API keys.
 * Version: 1.2.1
 * Requires at least: 5.8
 * Tested up to: 7.2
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

define( 'GRREVIEW_VERSION', '1.2.1' );
define( 'GRREVIEW_PLUGIN_FILE', __FILE__ );
define( 'GRREVIEW_PLUGIN_DIR', plugin_dir_path( __FILE__ ) );
define( 'GRREVIEW_PLUGIN_URL', plugin_dir_url( __FILE__ ) );
define( 'GRREVIEW_PLUGIN_BASENAME', plugin_basename( __FILE__ ) );
define( 'GRREVIEW_API_BASE', 'https://besthelptool.com' );
define( 'GRREVIEW_PRO_URL', 'https://3784150980641.gumroad.com/l/kqzon' );

/**
 * Main Plugin Class
 */
final class GRREVIEW_Google_Reviews_Plugin {

	/**
	 * Singleton instance.
	 *
	 * @var GRREVIEW_Google_Reviews_Plugin|null
	 */
	private static $instance = null;

	/**
	 * Get singleton instance.
	 *
	 * @return GRREVIEW_Google_Reviews_Plugin
	 */
	public static function get_instance() {
		if ( null === self::$instance ) {
			self::$instance = new self();
		}
		return self::$instance;
	}

	/**
	 * Constructor.
	 */
	private function __construct() {
		$this->includes();
		$this->init_hooks();
	}

	/**
	 * Load plugin classes.
	 */
	private function includes() {
		require_once GRREVIEW_PLUGIN_DIR . 'includes/class-gr-schema.php';
		require_once GRREVIEW_PLUGIN_DIR . 'includes/class-gr-shortcode.php';
		require_once GRREVIEW_PLUGIN_DIR . 'includes/class-gr-widget.php';

		if ( is_admin() ) {
			require_once GRREVIEW_PLUGIN_DIR . 'includes/class-gr-install-check.php';
			require_once GRREVIEW_PLUGIN_DIR . 'includes/class-gr-admin.php';
		}
	}

	/**
	 * Register WordPress hooks.
	 */
	private function init_hooks() {
		register_deactivation_hook( GRREVIEW_PLUGIN_FILE, array( __CLASS__, 'deactivate' ) );

		add_action( 'init', array( $this, 'register_gutenberg_block' ) );
		add_action( 'init', array( $this, 'maybe_schedule_sync' ) );
		add_action( 'wp_enqueue_scripts', array( $this, 'register_frontend_assets' ) );
		add_action( 'widgets_init', array( $this, 'register_sidebar_widget' ) );
		add_action( 'grreview_daily_sync', array( __CLASS__, 'run_background_sync' ) );
		add_action( 'wp_footer', array( 'GRREVIEW_Schema', 'maybe_output_schema' ), 30 );
		add_filter( 'plugin_action_links_' . GRREVIEW_PLUGIN_BASENAME, array( $this, 'add_action_links' ) );

		GRREVIEW_Shortcode::init();

		if ( is_admin() ) {
			GRREVIEW_Admin::init();
		}
	}

	/**
	 * Clear scheduled cron hooks on deactivation.
	 */
	public static function deactivate() {
		wp_clear_scheduled_hook( 'grreview_daily_sync' );
	}

	/**
	 * Return supported layouts list.
	 *
	 * @return array<int, array<string, string>>
	 */
	public static function get_layouts() {
		return array(
			array( 'value' => 'carousel',   'label' => __( 'Carousel Slider', 'gr-review-reviews-widget-for-google' ),     'sub' => __( 'Touch Multi-Card', 'gr-review-reviews-widget-for-google' ) ),
			array( 'value' => 'slider',     'label' => __( 'Spotlight Slider', 'gr-review-reviews-widget-for-google' ),    'sub' => __( 'Single Featured', 'gr-review-reviews-widget-for-google' ) ),
			array( 'value' => 'grid',       'label' => __( 'Masonry Grid', 'gr-review-reviews-widget-for-google' ),        'sub' => __( 'Responsive Wall', 'gr-review-reviews-widget-for-google' ) ),
			array( 'value' => 'list',       'label' => __( 'Vertical Feed', 'gr-review-reviews-widget-for-google' ),       'sub' => __( 'Story List', 'gr-review-reviews-widget-for-google' ) ),
			array( 'value' => 'quote',      'label' => __( 'Quote Wall', 'gr-review-reviews-widget-for-google' ),          'sub' => __( 'Editorial Cards', 'gr-review-reviews-widget-for-google' ) ),
			array( 'value' => 'badge',      'label' => __( 'Rating Badge Pill', 'gr-review-reviews-widget-for-google' ),   'sub' => __( 'Avatar Stack', 'gr-review-reviews-widget-for-google' ) ),
			array( 'value' => 'badge_card', 'label' => __( 'Stacked Rating Card', 'gr-review-reviews-widget-for-google' ), 'sub' => __( 'Summary Block', 'gr-review-reviews-widget-for-google' ) ),
			array( 'value' => 'mini_badge', 'label' => __( 'Mini Rating Strip', 'gr-review-reviews-widget-for-google' ),   'sub' => __( 'Inline Hero Pill', 'gr-review-reviews-widget-for-google' ) ),
			array( 'value' => 'ribbon',     'label' => __( 'Summary Ribbon', 'gr-review-reviews-widget-for-google' ),      'sub' => __( 'Full-Width Bar', 'gr-review-reviews-widget-for-google' ) ),
			array( 'value' => 'sticker',    'label' => __( 'Excellent Sticker', 'gr-review-reviews-widget-for-google' ),   'sub' => __( 'Bold Trust Seal', 'gr-review-reviews-widget-for-google' ) ),
			array( 'value' => 'floating',   'label' => __( 'Floating Corner Badge', 'gr-review-reviews-widget-for-google' ), 'sub' => __( 'Expandable Drawer', 'gr-review-reviews-widget-for-google' ) ),
			array( 'value' => 'cta',        'label' => __( 'Review Collector Card', 'gr-review-reviews-widget-for-google' ), 'sub' => __( 'Ask for Reviews', 'gr-review-reviews-widget-for-google' ) ),
		);
	}

	/**
	 * Return supported interface languages.
	 *
	 * @return array<int, array<string, string>>
	 */
	public static function get_languages() {
		return array(
			array( 'value' => 'auto', 'label' => __( 'Auto (Match Page Language)', 'gr-review-reviews-widget-for-google' ) ),
			array( 'value' => 'en',   'label' => 'English' ),
			array( 'value' => 'es',   'label' => 'Español' ),
			array( 'value' => 'fr',   'label' => 'Français' ),
			array( 'value' => 'de',   'label' => 'Deutsch' ),
			array( 'value' => 'it',   'label' => 'Italiano' ),
			array( 'value' => 'pt',   'label' => 'Português' ),
			array( 'value' => 'nl',   'label' => 'Nederlands' ),
			array( 'value' => 'pl',   'label' => 'Polski' ),
			array( 'value' => 'uk',   'label' => 'Українська' ),
			array( 'value' => 'ar',   'label' => 'العربية (RTL)' ),
			array( 'value' => 'tr',   'label' => 'Türkçe' ),
			array( 'value' => 'hi',   'label' => 'हिन्दी' ),
			array( 'value' => 'ja',   'label' => '日本語' ),
			array( 'value' => 'zh',   'label' => '中文 (简体)' ),
			array( 'value' => 'ko',   'label' => '한국어' ),
			array( 'value' => 'sv',   'label' => 'Svenska' ),
			array( 'value' => 'da',   'label' => 'Dansk' ),
			array( 'value' => 'ro',   'label' => 'Română' ),
		);
	}

	/**
	 * Register frontend CSS and JavaScript (only enqueued when a widget renders).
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
	 * Register classic sidebar widget.
	 */
	public function register_sidebar_widget() {
		register_widget( 'GRREVIEW_Google_Reviews_Widget' );
	}

	/**
	 * Register native Gutenberg block with real editor script.
	 */
	public function register_gutenberg_block() {
		if ( ! function_exists( 'register_block_type' ) ) {
			return;
		}

		wp_register_script(
			'grreview-block-script',
			GRREVIEW_PLUGIN_URL . 'assets/js/block.js',
			array( 'wp-blocks', 'wp-element', 'wp-components', 'wp-block-editor', 'wp-i18n', 'wp-server-side-render' ),
			GRREVIEW_VERSION,
			true
		);

		wp_localize_script(
			'grreview-block-script',
			'grreviewBlockData',
			array(
				'layouts'          => self::get_layouts(),
				'languages'        => self::get_languages(),
				'connectedId'      => (string) get_option( 'grreview_connected_place_id', '' ),
				'connectedName'    => (string) get_option( 'grreview_connected_business_name', '' ),
				'defaultId'        => '',
				'defaultLayout'    => (string) get_option( 'grreview_default_layout', 'carousel' ),
				'defaultTheme'     => (string) get_option( 'grreview_default_theme', 'light' ),
				'defaultMinRating' => (string) get_option( 'grreview_default_min_rating', '4' ),
				'defaultLimit'     => (int) get_option( 'grreview_default_limit', 6 ),
				'defaultSort'      => (string) get_option( 'grreview_default_sort', 'default' ),
				'defaultLang'      => (string) get_option( 'grreview_default_lang', 'auto' ),
				'settingsUrl'      => admin_url( 'admin.php?page=grreview-google-reviews' ),
			)
		);

		register_block_type(
			'grreview/google-reviews',
			array(
				'api_version'     => 2,
				'editor_script'   => 'grreview-block-script',
				'render_callback' => array( 'GRREVIEW_Shortcode', 'render_shortcode' ),
				'attributes'      => array(
					'id'         => array( 'type' => 'string',  'default' => '' ),
					'layout'     => array( 'type' => 'string',  'default' => 'carousel' ),
					'theme'      => array( 'type' => 'string',  'default' => 'light' ),
					'min_rating' => array( 'type' => 'string',  'default' => '4' ),
					'limit'      => array( 'type' => 'number',  'default' => 6 ),
					'sort'       => array( 'type' => 'string',  'default' => 'default' ),
					'lang'       => array( 'type' => 'string',  'default' => 'auto' ),
					'position'   => array( 'type' => 'string',  'default' => 'right' ),
					'autoplay'   => array( 'type' => 'boolean', 'default' => false ),
					'hide_empty' => array( 'type' => 'boolean', 'default' => false ),
				),
			)
		);
	}

	/**
	 * Schedule daily background refresh only after explicit consent and connected business.
	 */
	public function maybe_schedule_sync() {
		$consent  = (bool) get_option( 'grreview_consent_granted', false );
		$place_id = (string) get_option( 'grreview_connected_place_id', '' );
		$is_valid = $consent && ! empty( $place_id ) && 0 !== strpos( $place_id, 'preset_' ) && 'manual' !== $place_id;

		if ( $is_valid && ! wp_next_scheduled( 'grreview_daily_sync' ) ) {
			wp_schedule_event( time() + DAY_IN_SECONDS, 'daily', 'grreview_daily_sync' );
		} elseif ( ! $is_valid && wp_next_scheduled( 'grreview_daily_sync' ) ) {
			wp_clear_scheduled_hook( 'grreview_daily_sync' );
		}
	}

	/**
	 * Refresh locally cached Google reviews via WP-Cron (never runs without consent).
	 */
	public static function run_background_sync() {
		if ( ! get_option( 'grreview_consent_granted', false ) ) {
			return;
		}
		$query = (string) get_option( 'grreview_connected_place_id', '' );
		if ( empty( $query ) || 0 === strpos( $query, 'preset_' ) || 'manual' === $query ) {
			return;
		}
		if ( get_transient( 'grreview_sync_lock' ) ) {
			return;
		}
		set_transient( 'grreview_sync_lock', 1, 5 * MINUTE_IN_SECONDS );

		$result = self::fetch_business_from_api( $query );
		if ( ! is_wp_error( $result ) && is_array( $result ) ) {
			$result['source'] = 'google';
			update_option( 'grreview_connected_business_data', $result, false );
			update_option( 'grreview_connected_business_name', sanitize_text_field( $result['business_name'] ?? '' ), false );
			update_option( 'grreview_last_sync_at', time(), false );
			update_option( 'grreview_last_sync_status', 'ok', false );
		} else {
			update_option( 'grreview_last_sync_status', 'error', false );
		}

		delete_transient( 'grreview_sync_lock' );
	}

	/**
	 * Shared API fetcher (uses documented besthelptool.com HTTPS endpoint only).
	 *
	 * @param string $query Business name, Place ID, or Google Maps URL.
	 * @return array<string, mixed>|WP_Error
	 */
	public static function fetch_business_from_api( $query ) {
		$api_url  = GRREVIEW_API_BASE . '/api.php?action=fetch_business&name=' . rawurlencode( $query );
		$response = wp_safe_remote_get(
			$api_url,
			array(
				'timeout'    => 20,
				'user-agent' => 'WordPress/GRReview-' . GRREVIEW_VERSION . '; ' . home_url(),
			)
		);

		if ( is_wp_error( $response ) ) {
			return $response;
		}

		$status_code = wp_remote_retrieve_response_code( $response );
		$body        = wp_remote_retrieve_body( $response );
		$data        = json_decode( $body, true );

		if ( 200 !== $status_code || ! is_array( $data ) || 'success' !== ( $data['status'] ?? '' ) || empty( $data['data'] ) ) {
			$msg = ! empty( $data['message'] ) ? sanitize_text_field( $data['message'] ) : __( 'Unable to find Google reviews for that business. Try adding the city name or full Google Maps link.', 'gr-review-reviews-widget-for-google' );
			return new WP_Error( 'grreview_not_found', $msg );
		}

		return self::sanitize_business_payload( $data['data'] );
	}

	/**
	 * Strictly sanitize remote business payload before storing in wp_options.
	 *
	 * @param array<string, mixed> $raw Raw API business object.
	 * @return array<string, mixed>
	 */
	public static function sanitize_business_payload( $raw ) {
		$reviews_in  = isset( $raw['reviews'] ) && is_array( $raw['reviews'] ) ? $raw['reviews'] : array();
		$reviews_out = array();
		foreach ( $reviews_in as $r ) {
			if ( ! is_array( $r ) ) {
				continue;
			}
			$reviews_out[] = array(
				'author'   => sanitize_text_field( $r['author'] ?? 'Google User' ),
				'avatar'   => esc_url_raw( $r['avatar'] ?? '' ),
				'rating'   => max( 1, min( 5, floatval( $r['rating'] ?? 5 ) ) ),
				'date'     => sanitize_text_field( $r['date'] ?? '' ),
				'verified' => true,
				'source'   => 'google',
				'text'     => sanitize_textarea_field( $r['text'] ?? '' ),
			);
		}

		return array(
			'id'                => sanitize_text_field( $raw['id'] ?? $raw['place_id'] ?? '' ),
			'place_id'          => sanitize_text_field( $raw['place_id'] ?? '' ),
			'business_name'     => sanitize_text_field( $raw['business_name'] ?? '' ),
			'address'           => sanitize_text_field( $raw['address'] ?? '' ),
			'rating'            => max( 0, min( 5, floatval( $raw['rating'] ?? 0 ) ) ),
			'total_reviews'     => max( 0, intval( $raw['total_reviews'] ?? count( $reviews_out ) ) ),
			'all_reviews_count' => max( count( $reviews_out ), intval( $raw['all_reviews_count'] ?? $raw['total_reviews'] ?? count( $reviews_out ) ) ),
			'google_url'        => esc_url_raw( $raw['google_url'] ?? 'https://maps.google.com' ),
			'source'            => 'google',
			'reviews'           => $reviews_out,
		);
	}

	/**
	 * Detect current frontend locale (supports Polylang & WPML).
	 *
	 * @return string Two-letter language code.
	 */
	public static function detect_frontend_lang() {
		$locale = function_exists( 'get_locale' ) ? (string) get_locale() : 'en_US';
		if ( ! is_admin() ) {
			if ( function_exists( 'pll_current_language' ) ) {
				$pll = (string) pll_current_language( 'slug' );
				if ( ! empty( $pll ) ) {
					$locale = $pll;
				}
			} elseif ( has_filter( 'wpml_current_language' ) ) {
				$wpml = (string) apply_filters( 'wpml_current_language', null );
				if ( ! empty( $wpml ) && 'all' !== $wpml ) {
					$locale = $wpml;
				}
			}
		}
		$parts = preg_split( '/[_-]/', strtolower( $locale ) );
		$code  = isset( $parts[0] ) ? $parts[0] : 'en';
		$valid = array( 'en', 'es', 'fr', 'de', 'it', 'pt', 'nl', 'pl', 'uk', 'ar', 'tr', 'hi', 'ja', 'zh', 'ko', 'sv', 'da', 'ro' );
		return in_array( $code, $valid, true ) ? $code : 'en';
	}

	/**
	 * Clean plugin action links on Plugins page.
	 *
	 * @param array<int, string> $links Existing action links.
	 * @return array<int, string>
	 */
	public function add_action_links( $links ) {
		$settings = '<a href="' . esc_url( admin_url( 'admin.php?page=grreview-google-reviews' ) ) . '">' . esc_html__( 'Settings', 'gr-review-reviews-widget-for-google' ) . '</a>';
		$docs     = '<a href="https://besthelptool.com/gr-review-developer-docs-code-snippets/" target="_blank" rel="noopener noreferrer">' . esc_html__( 'Docs', 'gr-review-reviews-widget-for-google' ) . '</a>';
		$pro      = '<a href="' . esc_url( GRREVIEW_PRO_URL ) . '" target="_blank" rel="noopener noreferrer" style="color:#1d4ed8;font-weight:600;">' . esc_html__( 'Upgrade', 'gr-review-reviews-widget-for-google' ) . '</a>';
		array_unshift( $links, $settings, $docs, $pro );
		return $links;
	}
}

/**
 * Bootstrap plugin.
 */
function grreview_google_reviews_widget_init() {
	return GRREVIEW_Google_Reviews_Plugin::get_instance();
}
add_action( 'plugins_loaded', 'grreview_google_reviews_widget_init', 0 );
