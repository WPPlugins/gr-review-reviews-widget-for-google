<?php
/**
 * Admin Settings & Studio Builder for GR Review – Google Reviews Widget
 *
 * @package GR_Review_Reviews_Widget_For_Google
 */

defined( 'ABSPATH' ) || exit;

class GRREVIEW_Admin {

	/**
	 * Register admin hooks.
	 */
	public static function init() {
		add_action( 'admin_menu', array( __CLASS__, 'add_admin_menu' ) );
		add_action( 'admin_enqueue_scripts', array( __CLASS__, 'enqueue_admin_assets' ) );
		add_action( 'wp_ajax_grreview_connect_google', array( __CLASS__, 'ajax_connect_google' ) );
		add_action( 'wp_ajax_grreview_sync_now', array( __CLASS__, 'ajax_sync_now' ) );
		add_action( 'wp_ajax_grreview_save_manual_reviews', array( __CLASS__, 'ajax_save_manual_reviews' ) );
		add_action( 'wp_ajax_grreview_save_defaults', array( __CLASS__, 'ajax_save_defaults' ) );
		add_action( 'wp_ajax_grreview_save_schema', array( __CLASS__, 'ajax_save_schema' ) );
		add_action( 'wp_ajax_grreview_save_consent', array( __CLASS__, 'ajax_save_consent' ) );
		add_action( 'wp_ajax_grreview_install_check', array( __CLASS__, 'ajax_install_check' ) );
		add_action( 'wp_ajax_grreview_review_prompt', array( __CLASS__, 'ajax_review_prompt' ) );
		add_action( 'wp_ajax_grreview_dismiss_gap', array( __CLASS__, 'ajax_dismiss_gap' ) );
		add_action( 'wp_ajax_grreview_disconnect_google', array( __CLASS__, 'ajax_disconnect_google' ) );
	}

	/**
	 * Strict nonce + capability guard for every AJAX endpoint.
	 */
	private static function verify_ajax_request() {
		if ( ! check_ajax_referer( 'grreview_admin_nonce', 'nonce', false ) ) {
			wp_send_json_error( array( 'message' => __( 'Security check failed. Please reload the page and try again.', 'gr-review-reviews-widget-for-google' ) ), 403 );
		}
		if ( ! current_user_can( 'manage_options' ) ) {
			wp_send_json_error( array( 'message' => __( 'You do not have permission to perform this action.', 'gr-review-reviews-widget-for-google' ) ), 403 );
		}
	}

	/**
	 * Save explicit user consent for contacting besthelptool.com API.
	 */
	public static function ajax_save_consent() {
		self::verify_ajax_request();
		$granted = ! empty( $_POST['granted'] ) && '1' === (string) wp_unslash( $_POST['granted'] ); // phpcs:ignore WordPress.Security.NonceVerification.Missing
		update_option( 'grreview_consent_granted', $granted ? 1 : 0, false );
		if ( ! $granted ) {
			wp_clear_scheduled_hook( 'grreview_daily_sync' );
		}
		wp_send_json_success( array( 'granted' => $granted ) );
	}

	/**
	 * Connect and cache a Google business listing locally (requires explicit consent).
	 */
	public static function ajax_connect_google() {
		self::verify_ajax_request();

		if ( ! empty( $_POST['consent'] ) && '1' === (string) wp_unslash( $_POST['consent'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Missing
			update_option( 'grreview_consent_granted', 1, false );
		}
		if ( ! get_option( 'grreview_consent_granted', false ) ) {
			wp_send_json_error( array( 'message' => __( 'Please accept the external service disclosure before syncing Google reviews.', 'gr-review-reviews-widget-for-google' ) ) );
		}

		$query = sanitize_text_field( wp_unslash( $_POST['query'] ?? '' ) ); // phpcs:ignore WordPress.Security.NonceVerification.Missing
		if ( '' === $query ) {
			wp_send_json_error( array( 'message' => __( 'Please enter a business name and city, Google Place ID, or Maps URL.', 'gr-review-reviews-widget-for-google' ) ) );
		}

		$biz = GRREVIEW_Google_Reviews_Plugin::fetch_business_from_api( $query );
		if ( is_wp_error( $biz ) ) {
			wp_send_json_error( array( 'message' => $biz->get_error_message() ) );
		}

		update_option( 'grreview_connected_business_data', $biz, false );
		update_option( 'grreview_connected_place_id', $biz['id'], false );
		update_option( 'grreview_connected_business_name', $biz['business_name'], false );
		update_option( 'grreview_active_source', 'custom', false );
		update_option( 'grreview_last_sync_at', time(), false );
		update_option( 'grreview_last_sync_status', 'ok', false );

		if ( ! wp_next_scheduled( 'grreview_daily_sync' ) ) {
			wp_schedule_event( time() + DAY_IN_SECONDS, 'daily', 'grreview_daily_sync' );
		}

		wp_send_json_success(
			array(
				'data'       => $biz,
				'synced_at'  => wp_date( get_option( 'date_format' ) . ' ' . get_option( 'time_format' ) ),
				'message'    => sprintf(
					/* translators: 1: synced review count, 2: business name, 3: average rating. */
					__( 'Synced and cached %1$d Google reviews for %2$s (%3$s★).', 'gr-review-reviews-widget-for-google' ),
					count( $biz['reviews'] ),
					$biz['business_name'],
					number_format( (float) $biz['rating'], 1 )
				),
			)
		);
	}

	/**
	 * Manually refresh cached Google reviews.
	 */
	public static function ajax_sync_now() {
		self::verify_ajax_request();
		if ( ! get_option( 'grreview_consent_granted', false ) ) {
			wp_send_json_error( array( 'message' => __( 'External service consent is required before syncing.', 'gr-review-reviews-widget-for-google' ) ) );
		}
		$place_id = (string) get_option( 'grreview_connected_place_id', '' );
		if ( '' === $place_id || 0 === strpos( $place_id, 'preset_' ) || 'manual' === $place_id ) {
			wp_send_json_error( array( 'message' => __( 'No connected Google business to refresh yet.', 'gr-review-reviews-widget-for-google' ) ) );
		}
		$biz = GRREVIEW_Google_Reviews_Plugin::fetch_business_from_api( $place_id );
		if ( is_wp_error( $biz ) ) {
			update_option( 'grreview_last_sync_status', 'error', false );
			wp_send_json_error( array( 'message' => $biz->get_error_message() ) );
		}
		update_option( 'grreview_connected_business_data', $biz, false );
		update_option( 'grreview_connected_business_name', $biz['business_name'], false );
		update_option( 'grreview_last_sync_at', time(), false );
		update_option( 'grreview_last_sync_status', 'ok', false );

		wp_send_json_success(
			array(
				'data'      => $biz,
				'synced_at' => wp_date( get_option( 'date_format' ) . ' ' . get_option( 'time_format' ) ),
				'message'   => __( 'Reviews refreshed and saved locally.', 'gr-review-reviews-widget-for-google' ),
			)
		);
	}

	/**
	 * Disconnect connected Google business and clear scheduled sync.
	 */
	public static function ajax_disconnect_google() {
		self::verify_ajax_request();
		delete_option( 'grreview_connected_business_data' );
		delete_option( 'grreview_connected_place_id' );
		delete_option( 'grreview_connected_business_name' );
		delete_option( 'grreview_last_sync_at' );
		delete_option( 'grreview_last_sync_status' );
		update_option( 'grreview_active_source', 'preset', false );
		wp_clear_scheduled_hook( 'grreview_daily_sync' );
		wp_send_json_success( array( 'message' => __( 'Disconnected Google business and cleared cached reviews.', 'gr-review-reviews-widget-for-google' ) ) );
	}

	/**
	 * Save manual customer testimonials.
	 */
	public static function ajax_save_manual_reviews() {
		self::verify_ajax_request();
		$raw_reviews = wp_unslash( $_POST['reviews'] ?? '' ); // phpcs:ignore WordPress.Security.NonceVerification.Missing, WordPress.Security.ValidatedSanitizedInput.InputNotSanitized
		$decoded     = json_decode( (string) $raw_reviews, true );
		$sanitized   = array();

		if ( is_array( $decoded ) ) {
			foreach ( array_slice( $decoded, 0, 50 ) as $r ) {
				if ( ! is_array( $r ) ) {
					continue;
				}
				$author = sanitize_text_field( $r['author'] ?? '' );
				$text   = sanitize_textarea_field( $r['text'] ?? '' );
				if ( '' === $author || '' === $text ) {
					continue;
				}
				$sanitized[] = array(
					'author'   => $author,
					'rating'   => max( 1, min( 5, intval( $r['rating'] ?? 5 ) ) ),
					'date'     => sanitize_text_field( $r['date'] ?? '' ),
					'verified' => false,
					'source'   => 'manual',
					'text'     => $text,
				);
			}
		}

		update_option( 'grreview_manual_reviews', $sanitized, false );
		if ( isset( $_POST['source'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Missing
			$src = sanitize_key( wp_unslash( $_POST['source'] ) ); // phpcs:ignore WordPress.Security.NonceVerification.Missing
			if ( in_array( $src, array( 'manual', 'custom', 'preset' ), true ) ) {
				update_option( 'grreview_active_source', $src, false );
			}
		}

		wp_send_json_success(
			array(
				'reviews' => $sanitized,
				'count'   => count( $sanitized ),
			)
		);
	}

	/**
	 * Save default widget display settings.
	 */
	public static function ajax_save_defaults() {
		self::verify_ajax_request();
		$allowed_layouts = wp_list_pluck( GRREVIEW_Google_Reviews_Plugin::get_layouts(), 'value' );
		$allowed_langs   = wp_list_pluck( GRREVIEW_Google_Reviews_Plugin::get_languages(), 'value' );

		$layout = sanitize_key( wp_unslash( $_POST['layout'] ?? 'carousel' ) ); // phpcs:ignore WordPress.Security.NonceVerification.Missing
		$theme  = sanitize_key( wp_unslash( $_POST['theme'] ?? 'light' ) ); // phpcs:ignore WordPress.Security.NonceVerification.Missing
		$lang   = sanitize_key( wp_unslash( $_POST['lang'] ?? 'auto' ) ); // phpcs:ignore WordPress.Security.NonceVerification.Missing
		$sort   = sanitize_key( wp_unslash( $_POST['sort'] ?? 'default' ) ); // phpcs:ignore WordPress.Security.NonceVerification.Missing
		$pos    = sanitize_key( wp_unslash( $_POST['position'] ?? 'right' ) ); // phpcs:ignore WordPress.Security.NonceVerification.Missing
		$min_r  = max( 1, min( 5, intval( $_POST['min_rating'] ?? 4 ) ) ); // phpcs:ignore WordPress.Security.NonceVerification.Missing
		$limit  = max( 1, min( 30, intval( $_POST['limit'] ?? 6 ) ) ); // phpcs:ignore WordPress.Security.NonceVerification.Missing
		$accent = sanitize_text_field( wp_unslash( $_POST['accent'] ?? '#2563eb' ) ); // phpcs:ignore WordPress.Security.NonceVerification.Missing
		$star   = sanitize_text_field( wp_unslash( $_POST['star_color'] ?? '#fbbc04' ) ); // phpcs:ignore WordPress.Security.NonceVerification.Missing
		$radius = sanitize_text_field( wp_unslash( $_POST['radius'] ?? '16px' ) ); // phpcs:ignore WordPress.Security.NonceVerification.Missing

		if ( in_array( $layout, $allowed_layouts, true ) ) {
			update_option( 'grreview_default_layout', $layout, false );
		}
		if ( in_array( $theme, array( 'light', 'dark', 'transparent', 'auto' ), true ) ) {
			update_option( 'grreview_default_theme', $theme, false );
		}
		if ( in_array( $lang, $allowed_langs, true ) ) {
			update_option( 'grreview_default_lang', $lang, false );
		}
		if ( in_array( $sort, array( 'default', 'highest', 'lowest' ), true ) ) {
			update_option( 'grreview_default_sort', $sort, false );
		}
		update_option( 'grreview_default_position', 'left' === $pos ? 'left' : 'right', false );
		update_option( 'grreview_default_min_rating', (string) $min_r, false );
		update_option( 'grreview_default_limit', $limit, false );
		if ( preg_match( '/^#[0-9a-fA-F]{3,8}$/', $accent ) ) {
			update_option( 'grreview_default_accent', $accent, false );
		}
		if ( preg_match( '/^#[0-9a-fA-F]{3,8}$/', $star ) ) {
			update_option( 'grreview_default_star_color', $star, false );
		}
		if ( preg_match( '/^[0-9]+(px|rem|em|%)$/', $radius ) ) {
			update_option( 'grreview_default_radius', $radius, false );
		}

		wp_send_json_success( array( 'message' => __( 'Default widget settings saved.', 'gr-review-reviews-widget-for-google' ) ) );
	}

	/**
	 * Save JSON-LD schema configuration.
	 */
	public static function ajax_save_schema() {
		self::verify_ajax_request();
		$enabled = ! empty( $_POST['enabled'] ) && '1' === (string) wp_unslash( $_POST['enabled'] ); // phpcs:ignore WordPress.Security.NonceVerification.Missing
		$type    = sanitize_text_field( wp_unslash( $_POST['schema_type'] ?? 'Product' ) ); // phpcs:ignore WordPress.Security.NonceVerification.Missing
		$allowed = array( 'Product', 'Service', 'Course', 'SoftwareApplication', 'LocalBusiness' );
		if ( ! in_array( $type, $allowed, true ) ) {
			$type = 'Product';
		}
		update_option( 'grreview_schema_enabled', $enabled ? 1 : 0, false );
		update_option( 'grreview_schema_type', $type, false );
		wp_send_json_success(
			array(
				'message' => $enabled
					? __( 'JSON-LD schema enabled. Test your published page with Google Rich Results Test.', 'gr-review-reviews-widget-for-google' )
					: __( 'JSON-LD schema disabled.', 'gr-review-reviews-widget-for-google' ),
			)
		);
	}

	/**
	 * Run same-host install check.
	 */
	public static function ajax_install_check() {
		self::verify_ajax_request();
		$url = esc_url_raw( wp_unslash( $_POST['url'] ?? '' ) ); // phpcs:ignore WordPress.Security.NonceVerification.Missing
		wp_send_json_success( GRREVIEW_Install_Check::check_url( $url ) );
	}

	/**
	 * Save WP.org review prompt dismissal/snooze choice.
	 */
	public static function ajax_review_prompt() {
		self::verify_ajax_request();
		$status = sanitize_key( wp_unslash( $_POST['status'] ?? 'dismissed' ) ); // phpcs:ignore WordPress.Security.NonceVerification.Missing
		if ( ! in_array( $status, array( 'later', 'dismissed', 'reviewed' ), true ) ) {
			$status = 'dismissed';
		}
		update_option(
			'grreview_review_prompt',
			array(
				'status' => $status,
				'until'  => 'later' === $status ? time() + 14 * DAY_IN_SECONDS : 0,
			),
			false
		);
		wp_send_json_success( array( 'status' => $status ) );
	}

	/**
	 * Dismiss review-gap card.
	 */
	public static function ajax_dismiss_gap() {
		self::verify_ajax_request();
		update_option( 'grreview_review_gap_dismissed', 1, false );
		wp_send_json_success();
	}

	/**
	 * Starter manual testimonials (clearly labeled manual).
	 *
	 * @return array<int, array<string, mixed>>
	 */
	public static function get_default_manual_reviews() {
		return array(
			array(
				'author'   => 'Sarah Jenkins',
				'rating'   => 5,
				'date'     => '2 days ago',
				'verified' => false,
				'source'   => 'manual',
				'text'     => 'Friendly team, fast turnaround, and clear communication from start to finish.',
			),
			array(
				'author'   => 'Michael Chang',
				'rating'   => 5,
				'date'     => '1 week ago',
				'verified' => false,
				'source'   => 'manual',
				'text'     => 'Smooth experience and great attention to detail. Happy to recommend.',
			),
		);
	}

	/**
	 * Fetch cached WordPress.org review count (only after user grants consent or connects a business).
	 *
	 * @return int|null
	 */
	private static function get_wporg_review_count() {
		$cached = get_transient( 'grreview_wporg_stats' );
		if ( is_array( $cached ) && isset( $cached['num_ratings'] ) ) {
			return (int) $cached['num_ratings'];
		}
		if ( ! get_option( 'grreview_consent_granted', false ) ) {
			return null;
		}
		$resp = wp_safe_remote_get(
			'https://api.wordpress.org/plugins/info/1.2/?action=plugin_information&request[slug]=gr-review-reviews-widget-for-google&request[fields][num_ratings]=1',
			array( 'timeout' => 5 )
		);
		if ( is_wp_error( $resp ) || 200 !== wp_remote_retrieve_response_code( $resp ) ) {
			set_transient( 'grreview_wporg_stats', array( 'num_ratings' => -1 ), 6 * HOUR_IN_SECONDS );
			return null;
		}
		$data  = json_decode( wp_remote_retrieve_body( $resp ), true );
		$count = isset( $data['num_ratings'] ) ? (int) $data['num_ratings'] : -1;
		set_transient( 'grreview_wporg_stats', array( 'num_ratings' => $count ), DAY_IN_SECONDS );
		return $count >= 0 ? $count : null;
	}

	/**
	 * Register top-level admin menu with custom monochrome SVG icon.
	 */
	public static function add_admin_menu() {
		$svg_path = GRREVIEW_PLUGIN_DIR . 'assets/grreview-menu.svg';
		$icon     = 'dashicons-star-filled';
		if ( file_exists( $svg_path ) ) {
			$svg_raw = file_get_contents( $svg_path ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents
			if ( false !== $svg_raw ) {
				$icon = 'data:image/svg+xml;base64,' . base64_encode( $svg_raw ); // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions.obfuscation_base64_encode
			}
		}

		add_menu_page(
			__( 'GR Review – Google Reviews Widget', 'gr-review-reviews-widget-for-google' ),
			__( 'GR Review', 'gr-review-reviews-widget-for-google' ),
			'manage_options',
			'grreview-google-reviews',
			array( __CLASS__, 'render_admin_page' ),
			$icon,
			26
		);
	}

	/**
	 * Enqueue admin scripts & styles only on plugin screen.
	 *
	 * @param string $hook Current admin hook suffix.
	 */
	public static function enqueue_admin_assets( $hook ) {
		$is_page = ( false !== strpos( (string) $hook, 'grreview-google-reviews' ) );
		if ( ! $is_page ) {
			return;
		}

		wp_enqueue_style( 'grreview-widget-style', GRREVIEW_PLUGIN_URL . 'assets/css/widget.css', array(), GRREVIEW_VERSION );
		wp_enqueue_style( 'grreview-admin-css', GRREVIEW_PLUGIN_URL . 'assets/css/admin.css', array( 'grreview-widget-style' ), GRREVIEW_VERSION );
		wp_enqueue_script( 'grreview-widget-engine', GRREVIEW_PLUGIN_URL . 'assets/js/widget.js', array(), GRREVIEW_VERSION, true );
		wp_enqueue_script( 'grreview-admin-js', GRREVIEW_PLUGIN_URL . 'assets/js/admin.js', array( 'jquery', 'grreview-widget-engine' ), GRREVIEW_VERSION, true );

		$manual_reviews = get_option( 'grreview_manual_reviews', self::get_default_manual_reviews() );
		if ( ! is_array( $manual_reviews ) ) {
			$manual_reviews = self::get_default_manual_reviews();
		}

		wp_localize_script(
			'grreview-admin-js',
			'grreviewAdminData',
			array(
				'ajax_url'                => admin_url( 'admin-ajax.php' ),
				'nonce'                   => wp_create_nonce( 'grreview_admin_nonce' ),
				'site_name'               => get_bloginfo( 'name' ) ? get_bloginfo( 'name' ) : __( 'Customer Reviews', 'gr-review-reviews-widget-for-google' ),
				'home_url'                => home_url( '/' ),
				'active_source'           => (string) get_option( 'grreview_active_source', 'preset' ),
				'consent_granted'         => (bool) get_option( 'grreview_consent_granted', false ),
				'saved_place_id'          => (string) get_option( 'grreview_connected_place_id', '' ),
				'connected_business_data' => get_option( 'grreview_connected_business_data', null ),
				'connected_business_name' => (string) get_option( 'grreview_connected_business_name', '' ),
				'manual_reviews'          => $manual_reviews,
				'defaults'                => array(
					'layout'     => (string) get_option( 'grreview_default_layout', 'carousel' ),
					'theme'      => (string) get_option( 'grreview_default_theme', 'light' ),
					'lang'       => (string) get_option( 'grreview_default_lang', 'auto' ),
					'sort'       => (string) get_option( 'grreview_default_sort', 'default' ),
					'position'   => (string) get_option( 'grreview_default_position', 'right' ),
					'min_rating' => (string) get_option( 'grreview_default_min_rating', '4' ),
					'limit'      => (int) get_option( 'grreview_default_limit', 6 ),
					'accent'     => (string) get_option( 'grreview_default_accent', '#2563eb' ),
					'star_color' => (string) get_option( 'grreview_default_star_color', '#fbbc04' ),
					'radius'     => (string) get_option( 'grreview_default_radius', '16px' ),
				),
				'i18n'                    => array(
					'syncing'      => __( 'Searching & syncing...', 'gr-review-reviews-widget-for-google' ),
					'fetchBtn'     => __( 'Fetch & Cache', 'gr-review-reviews-widget-for-google' ),
					'refreshBtn'   => __( 'Sync Now', 'gr-review-reviews-widget-for-google' ),
					'copied'       => __( 'Copied!', 'gr-review-reviews-widget-for-google' ),
					'copy'         => __( 'Copy Shortcode', 'gr-review-reviews-widget-for-google' ),
					'confirmDel'   => __( 'Delete this review?', 'gr-review-reviews-widget-for-google' ),
					'confirmDisc'  => __( 'Disconnect this Google business and remove cached reviews?', 'gr-review-reviews-widget-for-google' ),
					'checking'     => __( 'Checking page...', 'gr-review-reviews-widget-for-google' ),
					'checkBtn'     => __( 'Check This Page', 'gr-review-reviews-widget-for-google' ),
				),
			)
		);
	}

	/**
	 * Render Admin Studio Page.
	 */
	public static function render_admin_page() {
		$active_source   = (string) get_option( 'grreview_active_source', 'preset' );
		$consent_granted = (bool) get_option( 'grreview_consent_granted', false );
		$saved_place_id  = (string) get_option( 'grreview_connected_place_id', '' );
		$connected_biz   = get_option( 'grreview_connected_business_data', null );
		$connected_name  = (string) get_option( 'grreview_connected_business_name', '' );
		$last_sync_at    = (int) get_option( 'grreview_last_sync_at', 0 );
		$layouts         = GRREVIEW_Google_Reviews_Plugin::get_layouts();
		$languages       = GRREVIEW_Google_Reviews_Plugin::get_languages();

		$def_layout  = (string) get_option( 'grreview_default_layout', 'carousel' );
		$def_theme   = (string) get_option( 'grreview_default_theme', 'light' );
		$def_lang    = (string) get_option( 'grreview_default_lang', 'auto' );
		$def_sort    = (string) get_option( 'grreview_default_sort', 'default' );
		$def_pos     = (string) get_option( 'grreview_default_position', 'right' );
		$def_min_r   = (string) get_option( 'grreview_default_min_rating', '4' );
		$def_limit   = (int) get_option( 'grreview_default_limit', 6 );
		$def_accent  = (string) get_option( 'grreview_default_accent', '#2563eb' );
		$def_star    = (string) get_option( 'grreview_default_star_color', '#fbbc04' );
		$def_radius  = (string) get_option( 'grreview_default_radius', '16px' );

		$schema_on   = (bool) get_option( 'grreview_schema_enabled', false );
		$schema_type = (string) get_option( 'grreview_schema_type', 'Product' );

		$gap_dismissed = (bool) get_option( 'grreview_review_gap_dismissed', false );
		$biz_total     = is_array( $connected_biz ) ? intval( $connected_biz['total_reviews'] ?? 0 ) : 0;
		$biz_shown     = is_array( $connected_biz ) ? count( $connected_biz['reviews'] ?? array() ) : 0;
		$show_gap      = ( ! $gap_dismissed && is_array( $connected_biz ) && $biz_total > max( 5, $biz_shown ) );

		$prompt_opt    = get_option( 'grreview_review_prompt', array() );
		$prompt_status = is_array( $prompt_opt ) ? (string) ( $prompt_opt['status'] ?? '' ) : '';
		$prompt_until  = is_array( $prompt_opt ) ? (int) ( $prompt_opt['until'] ?? 0 ) : 0;
		$has_setup     = ( ! empty( $connected_biz ) || 'manual' === $active_source );
		$show_ask      = ( $has_setup && 'dismissed' !== $prompt_status && 'reviewed' !== $prompt_status && ! ( 'later' === $prompt_status && $prompt_until > time() ) );
		$wporg_reviews = $show_ask ? self::get_wporg_review_count() : null;

		$default_widget_id = 'manual' === $active_source ? 'manual' : ( ( 'custom' === $active_source && ! empty( $saved_place_id ) ) ? $saved_place_id : 'preset_dental' );
		$home_host         = (string) wp_parse_url( home_url( '/' ), PHP_URL_HOST );
		?>
		<div class="wrap gr-admin-wrap">
			<div class="gr-admin-header">
				<div class="gr-admin-brand">
					<div class="gr-admin-logo" aria-hidden="true">GR</div>
					<div>
						<div class="gr-title-row">
							<h1><?php esc_html_e( 'GR Review – Google Reviews Widget', 'gr-review-reviews-widget-for-google' ); ?></h1>
							<span class="gr-pill-tag gr-pill-tag--green"><?php echo esc_html( 'v' . GRREVIEW_VERSION ); ?></span>
							<span class="gr-pill-tag"><?php esc_html_e( '12 Layouts · 18 Languages', 'gr-review-reviews-widget-for-google' ); ?></span>
						</div>
						<p class="gr-admin-subtitle"><?php esc_html_e( 'Local-cached Google reviews & manual testimonials. No Google API key required. Zero jQuery.', 'gr-review-reviews-widget-for-google' ); ?></p>
					</div>
				</div>
				<div class="gr-header-actions">
					<a href="https://besthelptool.com/gr-review-developer-docs-code-snippets/" target="_blank" rel="noopener noreferrer" class="gr-btn-secondary"><?php esc_html_e( 'Docs', 'gr-review-reviews-widget-for-google' ); ?></a>
					<a href="https://besthelptool.com/?ref=wp" target="_blank" rel="noopener noreferrer" class="gr-btn-secondary"><?php esc_html_e( 'Cloud Studio ↗', 'gr-review-reviews-widget-for-google' ); ?></a>
					<a href="<?php echo esc_url( GRREVIEW_PRO_URL ); ?>" target="_blank" rel="noopener noreferrer" class="gr-btn-primary"><?php esc_html_e( 'Upgrade to Pro ($2.99/mo)', 'gr-review-reviews-widget-for-google' ); ?></a>
				</div>
			</div>

			<?php if ( $show_gap ) : ?>
				<div class="gr-gap-card" id="grGapCard" role="region" aria-label="<?php esc_attr_e( 'Review limit notice', 'gr-review-reviews-widget-for-google' ); ?>">
					<div>
						<h3>
							<?php
							printf(
								/* translators: 1: business name, 2: total Google reviews. */
								esc_html__( '%1$s has %2$s Google reviews', 'gr-review-reviews-widget-for-google' ),
								esc_html( $connected_name ? $connected_name : __( 'Your business', 'gr-review-reviews-widget-for-google' ) ),
								esc_html( number_format_i18n( $biz_total ) )
							);
							?>
						</h3>
						<p>
							<?php
							printf(
								/* translators: %d: currently cached review count. */
								esc_html__( 'Your current widget caches %d reviews locally. Pro ($2.99/mo) unlocks extended review sets, custom cloud embeds across Shopify/Wix/HTML, and priority support.', 'gr-review-reviews-widget-for-google' ),
								(int) $biz_shown
							);
							?>
						</p>
					</div>
					<div class="gr-gap-actions">
						<a href="<?php echo esc_url( GRREVIEW_PRO_URL ); ?>" target="_blank" rel="noopener noreferrer" class="gr-btn-primary"><?php esc_html_e( 'Unlock More Reviews', 'gr-review-reviews-widget-for-google' ); ?></a>
						<button type="button" class="gr-dismiss-x" id="btnDismissGap" aria-label="<?php esc_attr_e( 'Dismiss notice', 'gr-review-reviews-widget-for-google' ); ?>">&times;</button>
					</div>
				</div>
			<?php endif; ?>

			<nav class="gr-tabs" role="tablist" aria-label="<?php esc_attr_e( 'GR Review Sections', 'gr-review-reviews-widget-for-google' ); ?>">
				<button type="button" class="gr-tab-btn active" data-tab="builder" role="tab" aria-selected="true"><?php esc_html_e( 'Studio Builder', 'gr-review-reviews-widget-for-google' ); ?></button>
				<button type="button" class="gr-tab-btn" data-tab="schema" role="tab" aria-selected="false"><?php esc_html_e( 'Schema & SEO', 'gr-review-reviews-widget-for-google' ); ?></button>
				<button type="button" class="gr-tab-btn" data-tab="check" role="tab" aria-selected="false"><?php esc_html_e( 'Install Check', 'gr-review-reviews-widget-for-google' ); ?></button>
				<button type="button" class="gr-tab-btn" data-tab="plans" role="tab" aria-selected="false"><?php esc_html_e( 'Plans & Support', 'gr-review-reviews-widget-for-google' ); ?></button>
			</nav>

			<!-- TAB 1: STUDIO BUILDER -->
			<div class="gr-tab-panel active" id="gr-tab-builder">
				<div class="gr-admin-grid">
					<div>
						<div class="gr-card">
							<h2><?php esc_html_e( '1. Review Source', 'gr-review-reviews-widget-for-google' ); ?></h2>
							<div class="gr-source-tabs">
								<button type="button" class="gr-source-tab <?php echo 'custom' === $active_source ? 'active' : ''; ?>" data-source="custom">
									<strong><?php esc_html_e( 'Google Live', 'gr-review-reviews-widget-for-google' ); ?></strong>
									<span><?php esc_html_e( 'Search & cache', 'gr-review-reviews-widget-for-google' ); ?></span>
								</button>
								<button type="button" class="gr-source-tab <?php echo 'manual' === $active_source ? 'active' : ''; ?>" data-source="manual">
									<strong><?php esc_html_e( 'Manual', 'gr-review-reviews-widget-for-google' ); ?></strong>
									<span><?php esc_html_e( 'Offline testimonials', 'gr-review-reviews-widget-for-google' ); ?></span>
								</button>
								<button type="button" class="gr-source-tab <?php echo ( 'custom' !== $active_source && 'manual' !== $active_source ) ? 'active' : ''; ?>" data-source="preset">
									<strong><?php esc_html_e( 'Demo Presets', 'gr-review-reviews-widget-for-google' ); ?></strong>
									<span><?php esc_html_e( 'Instant preview', 'gr-review-reviews-widget-for-google' ); ?></span>
								</button>
							</div>

							<!-- Google Live Sync Box -->
							<div class="gr-source-box" id="grCustomBusinessBox" style="<?php echo 'custom' === $active_source ? '' : 'display:none;'; ?>">
								<?php if ( ! $consent_granted ) : ?>
									<div class="gr-consent-box" id="grConsentBox">
										<strong><?php esc_html_e( 'External Service Disclosure', 'gr-review-reviews-widget-for-google' ); ?></strong><br>
										<?php esc_html_e( 'When you click Fetch & Cache, your search query (business name, Place ID, or Maps URL) and site URL are sent to BestHelpTool.com (HTTPS) to retrieve public Google reviews. Reviews are cached locally in WordPress so visitor browsers do not query external APIs. Manual testimonials and demos work completely offline.', 'gr-review-reviews-widget-for-google' ); ?>
										<label>
											<input type="checkbox" id="chkConsentAgree">
											<span>
												<?php
												printf(
													/* translators: 1: privacy URL, 2: terms URL. */
													wp_kses_post( __( 'I agree to connect to BestHelpTool.com (<a href="%1$s" target="_blank" rel="noopener noreferrer">Privacy</a> · <a href="%2$s" target="_blank" rel="noopener noreferrer">Terms</a>).', 'gr-review-reviews-widget-for-google' ) ),
													'https://besthelptool.site/privacy-policy-2/',
													'https://besthelptool.site/terms-and-conditions/'
												);
												?>
											</span>
										</label>
									</div>
								<?php endif; ?>

								<label for="cfgCustomPlaceId" style="display:block;font-weight:700;font-size:12px;margin-bottom:5px;"><?php esc_html_e( 'Business Name & City, Place ID, or Google Maps URL', 'gr-review-reviews-widget-for-google' ); ?></label>
								<div style="display:flex;gap:8px;">
									<input type="text" id="cfgCustomPlaceId" class="gr-input" placeholder="<?php esc_attr_e( "e.g. Joe's Coffee, Austin TX or ChIJ...", 'gr-review-reviews-widget-for-google' ); ?>" value="<?php echo esc_attr( $connected_name ? $connected_name : $saved_place_id ); ?>">
									<button type="button" id="btnApplyPlaceId" class="gr-btn-primary" style="white-space:nowrap;"><?php esc_html_e( 'Fetch & Cache', 'gr-review-reviews-widget-for-google' ); ?></button>
								</div>
								<div id="grPlaceIdNotice" style="display:none;"></div>

								<div class="gr-connected-card" id="grConnectedBusinessCard" style="<?php echo is_array( $connected_biz ) && ! empty( $connected_biz['business_name'] ) ? '' : 'display:none;'; ?>">
									<div>
										<div class="gr-connected-name" id="grConnectedBizName"><?php echo esc_html( $connected_name ? $connected_name : ( $connected_biz['business_name'] ?? '' ) ); ?></div>
										<div class="gr-connected-meta" id="grConnectedBizDetails">
											<?php
											if ( is_array( $connected_biz ) ) {
												printf(
													/* translators: 1: rating, 2: total Google reviews, 3: cached count. */
													esc_html__( '%1$s★ · %2$d reviews on Google · %3$d cached locally', 'gr-review-reviews-widget-for-google' ),
													esc_html( number_format( (float) ( $connected_biz['rating'] ?? 0 ), 1 ) ),
													(int) ( $connected_biz['total_reviews'] ?? 0 ),
													count( $connected_biz['reviews'] ?? array() )
												);
											}
											?>
										</div>
										<div class="gr-connected-meta" id="grLastSyncText">
											<?php
											if ( $last_sync_at > 0 ) {
												printf(
													/* translators: %s: formatted date/time. */
													esc_html__( 'Last synced: %s', 'gr-review-reviews-widget-for-google' ),
													esc_html( wp_date( get_option( 'date_format' ) . ' ' . get_option( 'time_format' ), $last_sync_at ) )
												);
											}
											?>
										</div>
									</div>
									<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
										<span class="gr-live-pill"><?php esc_html_e( 'Cached', 'gr-review-reviews-widget-for-google' ); ?></span>
										<button type="button" id="btnSyncNow" class="button button-small"><?php esc_html_e( 'Sync Now', 'gr-review-reviews-widget-for-google' ); ?></button>
										<button type="button" id="btnDisconnectBiz" class="button button-small"><?php esc_html_e( 'Disconnect', 'gr-review-reviews-widget-for-google' ); ?></button>
									</div>
								</div>
							</div>

							<!-- Manual Reviews Box -->
							<div class="gr-source-box" id="grManualReviewsBox" style="<?php echo 'manual' === $active_source ? '' : 'display:none;'; ?>">
								<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
									<strong style="font-size:12.5px;"><?php esc_html_e( 'Your Manual Testimonials (Stored Locally)', 'gr-review-reviews-widget-for-google' ); ?></strong>
									<button type="button" id="btnToggleAddReview" class="button button-primary button-small"><?php esc_html_e( '+ Add Review', 'gr-review-reviews-widget-for-google' ); ?></button>
								</div>
								<div id="grAddReviewForm" style="display:none;background:#fff;border:1px solid #cbd5e1;border-radius:8px;padding:12px;margin-bottom:10px;">
									<div class="gr-form-group"><label for="manualAuthor"><?php esc_html_e( 'Customer Name', 'gr-review-reviews-widget-for-google' ); ?></label><input type="text" id="manualAuthor" class="gr-input" placeholder="David Miller"></div>
									<div class="gr-form-row-2 gr-form-group">
										<div><label for="manualRating"><?php esc_html_e( 'Stars', 'gr-review-reviews-widget-for-google' ); ?></label>
											<select id="manualRating" class="gr-select">
												<option value="5">5 Stars</option>
												<option value="4">4 Stars</option>
												<option value="3">3 Stars</option>
												<option value="2">2 Stars</option>
												<option value="1">1 Star</option>
											</select>
										</div>
										<div><label for="manualDate"><?php esc_html_e( 'Date Label', 'gr-review-reviews-widget-for-google' ); ?></label><input type="text" id="manualDate" class="gr-input" value="Recently"></div>
									</div>
									<div class="gr-form-group"><label for="manualText"><?php esc_html_e( 'Review Text', 'gr-review-reviews-widget-for-google' ); ?></label><textarea id="manualText" class="gr-input" rows="3"></textarea></div>
									<div style="display:flex;justify-content:flex-end;gap:6px;">
										<button type="button" id="btnCancelManualReview" class="button"><?php esc_html_e( 'Cancel', 'gr-review-reviews-widget-for-google' ); ?></button>
										<button type="button" id="btnSaveManualReview" class="button button-primary"><?php esc_html_e( 'Save Review', 'gr-review-reviews-widget-for-google' ); ?></button>
									</div>
								</div>
								<div id="grManualReviewsList"></div>
							</div>

							<!-- Demo Presets Box -->
							<div id="grPresetPills" style="<?php echo ( 'custom' !== $active_source && 'manual' !== $active_source ) ? '' : 'display:none;'; ?>">
								<button type="button" class="gr-preset-pill active" data-val="preset_dental"><div><strong>BrightSmile Dental Studio</strong><span>4.9★ · Demo Healthcare Preset</span></div><span>✓</span></button>
								<button type="button" class="gr-preset-pill" data-val="preset_bakery"><div><strong>Artisan Bakery &amp; Cafe</strong><span>4.9★ · Demo Food &amp; Cafe Preset</span></div><span>✓</span></button>
								<button type="button" class="gr-preset-pill" data-val="preset_law"><div><strong>Summit Legal Partners</strong><span>5.0★ · Demo Professional Services Preset</span></div><span>✓</span></button>
							</div>
							<select id="cfgBusinessPreset" class="screen-reader-text">
								<option value="preset_dental">BrightSmile Dental Studio</option>
								<option value="preset_bakery">Artisan Bakery &amp; Cafe</option>
								<option value="preset_law">Summit Legal Partners</option>
							</select>
						</div>

						<div class="gr-card">
							<h2><?php esc_html_e( '2. Layout, Style & Language', 'gr-review-reviews-widget-for-google' ); ?></h2>
							<div class="gr-form-group">
								<label><?php esc_html_e( 'Choose Layout (All 12 Included Free)', 'gr-review-reviews-widget-for-google' ); ?></label>
								<div class="gr-layout-grid" id="grLayoutPills">
									<?php foreach ( $layouts as $l ) : ?>
										<button type="button" class="gr-pill-layout <?php echo $def_layout === $l['value'] ? 'active' : ''; ?>" data-val="<?php echo esc_attr( $l['value'] ); ?>">
											<span class="gr-pill-name"><?php echo esc_html( $l['label'] ); ?></span>
											<span class="gr-pill-sub"><?php echo esc_html( $l['sub'] ); ?></span>
										</button>
									<?php endforeach; ?>
								</div>
								<select id="cfgLayout" class="screen-reader-text">
									<?php foreach ( $layouts as $l ) : ?>
										<option value="<?php echo esc_attr( $l['value'] ); ?>" <?php selected( $def_layout, $l['value'] ); ?>><?php echo esc_html( $l['label'] ); ?></option>
									<?php endforeach; ?>
								</select>
							</div>

							<div class="gr-form-group">
								<label><?php esc_html_e( 'Theme', 'gr-review-reviews-widget-for-google' ); ?></label>
								<div class="gr-theme-pills" id="grThemePills">
									<?php foreach ( array( 'light' => 'Light', 'dark' => 'Dark', 'transparent' => 'Clear', 'auto' => 'Auto' ) as $tv => $tl ) : ?>
										<button type="button" class="gr-theme-pill <?php echo $def_theme === $tv ? 'active' : ''; ?>" data-val="<?php echo esc_attr( $tv ); ?>"><?php echo esc_html( $tl ); ?></button>
									<?php endforeach; ?>
								</div>
								<select id="cfgTheme" class="screen-reader-text">
									<option value="light" <?php selected( $def_theme, 'light' ); ?>>Light</option>
									<option value="dark" <?php selected( $def_theme, 'dark' ); ?>>Dark</option>
									<option value="transparent" <?php selected( $def_theme, 'transparent' ); ?>>Transparent</option>
									<option value="auto" <?php selected( $def_theme, 'auto' ); ?>>Auto</option>
								</select>
							</div>

							<div class="gr-form-row-2 gr-form-group">
								<div>
									<label for="cfgLang"><?php esc_html_e( 'Widget Language', 'gr-review-reviews-widget-for-google' ); ?></label>
									<select id="cfgLang" class="gr-select">
										<?php foreach ( $languages as $lg ) : ?>
											<option value="<?php echo esc_attr( $lg['value'] ); ?>" <?php selected( $def_lang, $lg['value'] ); ?>><?php echo esc_html( $lg['label'] ); ?></option>
										<?php endforeach; ?>
									</select>
								</div>
								<div>
									<label for="cfgMinRating"><?php esc_html_e( 'Minimum Rating', 'gr-review-reviews-widget-for-google' ); ?></label>
									<select id="cfgMinRating" class="gr-select">
										<option value="1" <?php selected( $def_min_r, '1' ); ?>><?php esc_html_e( 'All reviews (1–5★)', 'gr-review-reviews-widget-for-google' ); ?></option>
										<option value="4" <?php selected( $def_min_r, '4' ); ?>><?php esc_html_e( '4★ and 5★', 'gr-review-reviews-widget-for-google' ); ?></option>
										<option value="5" <?php selected( $def_min_r, '5' ); ?>><?php esc_html_e( '5★ only', 'gr-review-reviews-widget-for-google' ); ?></option>
									</select>
								</div>
							</div>

							<div class="gr-form-row-3 gr-form-group">
								<div>
									<label for="cfgLimit"><?php esc_html_e( 'Max Shown', 'gr-review-reviews-widget-for-google' ); ?></label>
									<input type="number" id="cfgLimit" class="gr-input" min="1" max="30" value="<?php echo esc_attr( (string) $def_limit ); ?>">
								</div>
								<div>
									<label for="cfgSort"><?php esc_html_e( 'Sort Order', 'gr-review-reviews-widget-for-google' ); ?></label>
									<select id="cfgSort" class="gr-select">
										<option value="default" <?php selected( $def_sort, 'default' ); ?>><?php esc_html_e( 'Default', 'gr-review-reviews-widget-for-google' ); ?></option>
										<option value="highest" <?php selected( $def_sort, 'highest' ); ?>><?php esc_html_e( 'Highest First', 'gr-review-reviews-widget-for-google' ); ?></option>
										<option value="lowest" <?php selected( $def_sort, 'lowest' ); ?>><?php esc_html_e( 'Lowest First', 'gr-review-reviews-widget-for-google' ); ?></option>
									</select>
								</div>
								<div>
									<label for="cfgPosition"><?php esc_html_e( 'Float Side', 'gr-review-reviews-widget-for-google' ); ?></label>
									<select id="cfgPosition" class="gr-select">
										<option value="right" <?php selected( $def_pos, 'right' ); ?>><?php esc_html_e( 'Right', 'gr-review-reviews-widget-for-google' ); ?></option>
										<option value="left" <?php selected( $def_pos, 'left' ); ?>><?php esc_html_e( 'Left', 'gr-review-reviews-widget-for-google' ); ?></option>
									</select>
								</div>
							</div>

							<div class="gr-form-row-3 gr-form-group">
								<div>
									<label for="cfgAccent"><?php esc_html_e( 'Accent Color', 'gr-review-reviews-widget-for-google' ); ?></label>
									<input type="color" id="cfgAccent" class="gr-input" style="height:36px;padding:3px;" value="<?php echo esc_attr( $def_accent ); ?>">
								</div>
								<div>
									<label for="cfgStarColor"><?php esc_html_e( 'Star Color', 'gr-review-reviews-widget-for-google' ); ?></label>
									<input type="color" id="cfgStarColor" class="gr-input" style="height:36px;padding:3px;" value="<?php echo esc_attr( $def_star ); ?>">
								</div>
								<div>
									<label for="cfgRadius"><?php esc_html_e( 'Card Radius', 'gr-review-reviews-widget-for-google' ); ?></label>
									<select id="cfgRadius" class="gr-select">
										<?php foreach ( array( '6px', '10px', '16px', '22px' ) as $rad ) : ?>
											<option value="<?php echo esc_attr( $rad ); ?>" <?php selected( $def_radius, $rad ); ?>><?php echo esc_html( $rad ); ?></option>
										<?php endforeach; ?>
									</select>
								</div>
							</div>

							<div style="display:flex;align-items:center;gap:10px;">
								<button type="button" id="btnSaveDefaults" class="gr-btn-secondary"><?php esc_html_e( 'Save as Site Default', 'gr-review-reviews-widget-for-google' ); ?></button>
								<span id="grDefaultsNotice" style="font-size:12px;font-weight:600;"></span>
							</div>
						</div>

						<div class="gr-card">
							<h2><?php esc_html_e( '3. Embed Shortcode or Gutenberg Block', 'gr-review-reviews-widget-for-google' ); ?></h2>
							<p class="gr-card-desc"><?php esc_html_e( 'Paste this shortcode into any post, page, Elementor, Divi, or Bricks layout — or search for "GR Review" in the Gutenberg block inserter.', 'gr-review-reviews-widget-for-google' ); ?></p>
							<div class="gr-terminal-box">
								<div class="gr-terminal-head">
									<div class="gr-dots"><i style="background:#ef4444;"></i><i style="background:#f59e0b;"></i><i style="background:#10b981;"></i></div>
									<span>Shortcode</span>
								</div>
								<div class="gr-terminal-body">
									<input type="text" id="grShortcodeOutput" readonly class="gr-terminal-input" value='[grreview_google_reviews id="<?php echo esc_attr( $default_widget_id ); ?>" layout="<?php echo esc_attr( $def_layout ); ?>"]'>
									<button type="button" id="btnCopyShortcode" class="gr-btn-primary"><?php esc_html_e( 'Copy Shortcode', 'gr-review-reviews-widget-for-google' ); ?></button>
								</div>
							</div>
						</div>
					</div>

					<div>
						<div class="gr-card gr-preview-card">
							<div class="gr-preview-head">
								<strong><?php esc_html_e( 'Live Interactive Preview', 'gr-review-reviews-widget-for-google' ); ?></strong>
								<div class="gr-viewport-btns">
									<button type="button" id="btnViewDesktop" class="gr-vp-btn active"><?php esc_html_e( 'Desktop', 'gr-review-reviews-widget-for-google' ); ?></button>
									<button type="button" id="btnViewMobile" class="gr-vp-btn"><?php esc_html_e( 'Mobile', 'gr-review-reviews-widget-for-google' ); ?></button>
								</div>
							</div>
							<div class="gr-preview-stage-wrap">
								<div id="grAdminPreviewStage" class="gr-preview-stage"></div>
							</div>
							<div class="gr-preview-foot">
								<span><?php esc_html_e( 'Click arrows, swipe cards, or switch languages above to test live.', 'gr-review-reviews-widget-for-google' ); ?></span>
								<span class="gr-pill-tag gr-pill-tag--green"><?php esc_html_e( 'Zero jQuery · Local Cache', 'gr-review-reviews-widget-for-google' ); ?></span>
							</div>
						</div>

						<div class="gr-card">
							<h3><?php esc_html_e( 'Quick Guides & Free Utilities', 'gr-review-reviews-widget-for-google' ); ?></h3>
							<p class="gr-card-desc">
								<a href="https://besthelptool.com/google-review-link-generator/" target="_blank" rel="noopener noreferrer"><?php esc_html_e( 'Free Review Link Generator', 'gr-review-reviews-widget-for-google' ); ?></a> &bull;
								<a href="https://besthelptool.com/google-review-qr-generator/" target="_blank" rel="noopener noreferrer"><?php esc_html_e( 'Free QR Code Generator', 'gr-review-reviews-widget-for-google' ); ?></a> &bull;
								<a href="https://besthelptool.com/google-reviews-for-elementor/" target="_blank" rel="noopener noreferrer"><?php esc_html_e( 'Elementor Guide', 'gr-review-reviews-widget-for-google' ); ?></a> &bull;
								<a href="https://besthelptool.com/google-reviews-for-woocommerce/" target="_blank" rel="noopener noreferrer"><?php esc_html_e( 'WooCommerce Guide', 'gr-review-reviews-widget-for-google' ); ?></a> &bull;
								<a href="https://besthelptool.com/google-reviews-schema-recipe-wordpress/" target="_blank" rel="noopener noreferrer"><?php esc_html_e( 'Schema Guide', 'gr-review-reviews-widget-for-google' ); ?></a> &bull;
								<a href="https://besthelptool.com/gr-review-developer-docs-code-snippets/" target="_blank" rel="noopener noreferrer"><?php esc_html_e( 'Developer Docs', 'gr-review-reviews-widget-for-google' ); ?></a> &bull;
								<a href="https://wordpress.org/support/plugin/gr-review-reviews-widget-for-google/" target="_blank" rel="noopener noreferrer"><?php esc_html_e( 'Support Forum', 'gr-review-reviews-widget-for-google' ); ?></a>
							</p>
						</div>
					</div>
				</div>
			</div>

			<!-- TAB 2: SCHEMA & SEO -->
			<div class="gr-tab-panel" id="gr-tab-schema">
				<div class="gr-card" style="max-width:780px;">
					<h2><?php esc_html_e( 'Review & Rating Structured Data (JSON-LD)', 'gr-review-reviews-widget-for-google' ); ?></h2>
					<p class="gr-card-desc"><?php esc_html_e( 'Optionally emit machine-readable AggregateRating & Review JSON-LD on pages where a connected or manual GR Review widget renders.', 'gr-review-reviews-widget-for-google' ); ?></p>

					<div class="gr-form-group">
						<label style="display:flex;align-items:center;gap:8px;cursor:pointer;">
							<input type="checkbox" id="chkSchemaEnabled" <?php checked( $schema_on ); ?>>
							<strong><?php esc_html_e( 'Enable JSON-LD Structured Data output', 'gr-review-reviews-widget-for-google' ); ?></strong>
						</label>
					</div>

					<div class="gr-form-group" style="max-width:320px;">
						<label for="cfgSchemaType"><?php esc_html_e( 'Schema.org Item Type', 'gr-review-reviews-widget-for-google' ); ?></label>
						<select id="cfgSchemaType" class="gr-select">
							<?php foreach ( array( 'Product', 'Service', 'Course', 'SoftwareApplication', 'LocalBusiness' ) as $st ) : ?>
								<option value="<?php echo esc_attr( $st ); ?>" <?php selected( $schema_type, $st ); ?>><?php echo esc_html( $st ); ?></option>
							<?php endforeach; ?>
						</select>
					</div>

					<div class="gr-notice gr-notice--info" style="margin-bottom:14px;">
						<?php esc_html_e( 'Honest eligibility note: Google does not show star rich results for self-serving LocalBusiness or Organization reviews, and rich snippets are never guaranteed. Only enable structured data when it accurately matches the visible page content, and avoid duplicating schema from another SEO plugin.', 'gr-review-reviews-widget-for-google' ); ?>
						<br>
						<a href="https://search.google.com/test/rich-results" target="_blank" rel="noopener noreferrer"><?php esc_html_e( 'Test with Google Rich Results Test ↗', 'gr-review-reviews-widget-for-google' ); ?></a> &bull;
						<a href="https://developers.google.com/search/docs/appearance/structured-data/review-snippet" target="_blank" rel="noopener noreferrer"><?php esc_html_e( 'Google Review Snippet Docs ↗', 'gr-review-reviews-widget-for-google' ); ?></a>
					</div>

					<button type="button" id="btnSaveSchema" class="gr-btn-primary"><?php esc_html_e( 'Save Schema Settings', 'gr-review-reviews-widget-for-google' ); ?></button>
					<div id="grSchemaNotice" style="display:none;"></div>

					<h3 style="margin-top:20px;"><?php esc_html_e( 'Example Search Appearance (Illustration Only)', 'gr-review-reviews-widget-for-google' ); ?></h3>
					<div class="gr-serp">
						<div class="gr-serp-url"><?php echo esc_html( home_url( '/' ) ); ?></div>
						<div class="gr-serp-title"><?php echo esc_html( $connected_name ? $connected_name : get_bloginfo( 'name' ) ); ?></div>
						<p class="gr-serp-desc"><?php esc_html_e( 'Customer ratings and reviews displayed directly on your page with structured markup.', 'gr-review-reviews-widget-for-google' ); ?></p>
						<div class="gr-serp-rating">
							<span class="gr-serp-stars" aria-hidden="true">★★★★★</span>
							<span>
								<?php
								$sr = is_array( $connected_biz ) ? number_format( (float) ( $connected_biz['rating'] ?? 4.9 ), 1 ) : '4.9';
								$sc = is_array( $connected_biz ) ? (int) ( $connected_biz['total_reviews'] ?? 120 ) : 120;
								echo esc_html( sprintf( '%s (%d)', $sr, $sc ) );
								?>
							</span>
						</div>
					</div>
				</div>
			</div>

			<!-- TAB 3: INSTALL CHECK -->
			<div class="gr-tab-panel" id="gr-tab-check">
				<div class="gr-card" style="max-width:680px;">
					<h2><?php esc_html_e( 'Check If Your Widget Is Live', 'gr-review-reviews-widget-for-google' ); ?></h2>
					<p class="gr-card-desc">
						<?php
						printf(
							/* translators: %s: current host name. */
							esc_html__( 'Enter any published page URL on %s to verify your shortcode or Gutenberg block and widget script are rendering properly.', 'gr-review-reviews-widget-for-google' ),
							esc_html( $home_host )
						);
						?>
					</p>
					<div style="display:flex;gap:8px;flex-wrap:wrap;">
						<input type="url" id="grInstallCheckUrl" class="gr-input" style="flex:1;min-width:240px;" value="<?php echo esc_attr( home_url( '/' ) ); ?>" placeholder="<?php echo esc_attr( home_url( '/reviews/' ) ); ?>">
						<button type="button" id="btnInstallCheck" class="gr-btn-primary"><?php esc_html_e( 'Check This Page', 'gr-review-reviews-widget-for-google' ); ?></button>
					</div>
					<div id="grInstallCheckResult" style="display:none;"></div>
				</div>
			</div>

			<!-- TAB 4: PLANS & SUPPORT -->
			<div class="gr-tab-panel" id="gr-tab-plans">
				<div class="gr-card">
					<h2><?php esc_html_e( 'Honest Free Plugin + Optional Cloud Pro', 'gr-review-reviews-widget-for-google' ); ?></h2>
					<p class="gr-card-desc"><?php esc_html_e( 'The WordPress plugin includes all 12 layouts, 18 languages, Gutenberg block, local caching, manual testimonials, and unlimited page views for free — with zero forced front-end branding.', 'gr-review-reviews-widget-for-google' ); ?></p>

					<div class="gr-pricing-grid" style="grid-template-columns:repeat(auto-fit,minmax(260px,1fr));">
						<div class="gr-plan">
							<h3><?php esc_html_e( 'WordPress Free', 'gr-review-reviews-widget-for-google' ); ?></h3>
							<div class="gr-plan-price">$0 <small>/ <?php esc_html_e( 'forever', 'gr-review-reviews-widget-for-google' ); ?></small></div>
							<div class="gr-plan-sub"><?php esc_html_e( 'No account required', 'gr-review-reviews-widget-for-google' ); ?></div>
							<ul>
								<li><?php esc_html_e( 'Unlimited page views', 'gr-review-reviews-widget-for-google' ); ?></li>
								<li><?php esc_html_e( 'All 12 responsive layouts', 'gr-review-reviews-widget-for-google' ); ?></li>
								<li><?php esc_html_e( '18 languages + RTL Arabic', 'gr-review-reviews-widget-for-google' ); ?></li>
								<li><?php esc_html_e( 'Native Gutenberg block & shortcode', 'gr-review-reviews-widget-for-google' ); ?></li>
								<li><?php esc_html_e( 'Local caching + daily auto-sync', 'gr-review-reviews-widget-for-google' ); ?></li>
								<li><?php esc_html_e( 'Manual testimonial builder', 'gr-review-reviews-widget-for-google' ); ?></li>
								<li><?php esc_html_e( 'Optional JSON-LD schema output', 'gr-review-reviews-widget-for-google' ); ?></li>
							</ul>
							<a href="#gr-tab-builder" class="gr-btn-secondary" data-jump-tab="builder" style="justify-content:center;"><?php esc_html_e( 'Use Free Builder', 'gr-review-reviews-widget-for-google' ); ?></a>
						</div>

						<div class="gr-plan gr-plan--featured">
							<span class="gr-plan-badge"><?php esc_html_e( 'BEST VALUE', 'gr-review-reviews-widget-for-google' ); ?></span>
							<h3><?php esc_html_e( 'GR Review Pro', 'gr-review-reviews-widget-for-google' ); ?></h3>
							<div class="gr-plan-price">$2.99 <small>/ <?php esc_html_e( 'month', 'gr-review-reviews-widget-for-google' ); ?></small></div>
							<div class="gr-plan-sub"><?php esc_html_e( '50% less than typical $5.99/mo widgets', 'gr-review-reviews-widget-for-google' ); ?></div>
							<ul>
								<li><?php esc_html_e( 'Extended 10+ live Google reviews per cloud widget', 'gr-review-reviews-widget-for-google' ); ?></li>
								<li><?php esc_html_e( '100% white-label cloud embeds (zero attribution)', 'gr-review-reviews-widget-for-google' ); ?></li>
								<li><?php esc_html_e( 'Cross-platform embeds (Shopify, Wix, Squarespace, HTML)', 'gr-review-reviews-widget-for-google' ); ?></li>
								<li><?php esc_html_e( 'Full theme, color & spacing customization', 'gr-review-reviews-widget-for-google' ); ?></li>
								<li><?php esc_html_e( 'Instant activation via Gumroad · cancel anytime', 'gr-review-reviews-widget-for-google' ); ?></li>
								<li><?php esc_html_e( 'Priority email support', 'gr-review-reviews-widget-for-google' ); ?></li>
							</ul>
							<a href="<?php echo esc_url( GRREVIEW_PRO_URL ); ?>" target="_blank" rel="noopener noreferrer" class="gr-btn-primary" style="justify-content:center;"><?php esc_html_e( 'Upgrade on Gumroad ($2.99/mo) →', 'gr-review-reviews-widget-for-google' ); ?></a>
						</div>

						<div class="gr-plan">
							<h3><?php esc_html_e( 'Agencies & Multi-Location', 'gr-review-reviews-widget-for-google' ); ?></h3>
							<div class="gr-plan-price"><?php esc_html_e( 'Custom', 'gr-review-reviews-widget-for-google' ); ?></div>
							<div class="gr-plan-sub"><?php esc_html_e( 'For web agencies & multi-site brands', 'gr-review-reviews-widget-for-google' ); ?></div>
							<ul>
								<li><?php esc_html_e( 'Bulk client site setup & licensing', 'gr-review-reviews-widget-for-google' ); ?></li>
								<li><?php esc_html_e( 'Dedicated white-label toolkit access', 'gr-review-reviews-widget-for-google' ); ?></li>
								<li><?php esc_html_e( 'Fast onboarding & schema setup help', 'gr-review-reviews-widget-for-google' ); ?></li>
							</ul>
							<a href="https://besthelptool.com/protools/" target="_blank" rel="noopener noreferrer" class="gr-btn-secondary" style="justify-content:center;"><?php esc_html_e( 'Explore Pro Tools & Agency ↗', 'gr-review-reviews-widget-for-google' ); ?></a>
						</div>
					</div>
				</div>

				<div class="gr-card">
					<h3><?php esc_html_e( 'Need Help or Have a Feature Idea?', 'gr-review-reviews-widget-for-google' ); ?></h3>
					<p class="gr-card-desc">
						<a href="https://wordpress.org/support/plugin/gr-review-reviews-widget-for-google/" target="_blank" rel="noopener noreferrer"><?php esc_html_e( 'WordPress.org Support Forum', 'gr-review-reviews-widget-for-google' ); ?></a> &bull;
						<a href="https://besthelptool.com/gr-review-developer-docs-code-snippets/" target="_blank" rel="noopener noreferrer"><?php esc_html_e( 'Developer Docs', 'gr-review-reviews-widget-for-google' ); ?></a> &bull;
						<a href="https://wordpress.org/support/plugin/gr-review-reviews-widget-for-google/reviews/#new-post" target="_blank" rel="noopener noreferrer"><?php esc_html_e( 'Leave an Honest Review', 'gr-review-reviews-widget-for-google' ); ?></a>
					</p>
				</div>
			</div>

			<?php if ( $show_ask ) : ?>
				<div class="gr-review-ask" id="grReviewAskCard">
					<div>
						<h3>
							<?php
							echo ( null !== $wporg_reviews && 0 === $wporg_reviews )
								? esc_html__( 'Could you share our first honest review?', 'gr-review-reviews-widget-for-google' )
								: esc_html__( 'How is GR Review working for your site?', 'gr-review-reviews-widget-for-google' );
							?>
						</h3>
						<p><?php esc_html_e( 'Honest feedback — positive or critical — helps us improve the plugin and helps other WordPress users decide.', 'gr-review-reviews-widget-for-google' ); ?></p>
					</div>
					<div class="gr-review-ask-actions">
						<a href="https://wordpress.org/support/plugin/gr-review-reviews-widget-for-google/reviews/#new-post" target="_blank" rel="noopener noreferrer" class="gr-btn-primary" id="btnAskWrite"><?php esc_html_e( 'Write a Review', 'gr-review-reviews-widget-for-google' ); ?></a>
						<button type="button" class="button" data-prompt-action="later"><?php esc_html_e( 'Maybe Later', 'gr-review-reviews-widget-for-google' ); ?></button>
						<button type="button" class="button-link" data-prompt-action="reviewed"><?php esc_html_e( 'Already Reviewed', 'gr-review-reviews-widget-for-google' ); ?></button>
						<button type="button" class="gr-dismiss-x" data-prompt-action="dismissed" aria-label="<?php esc_attr_e( 'Dismiss review prompt', 'gr-review-reviews-widget-for-google' ); ?>">&times;</button>
					</div>
				</div>
			<?php endif; ?>
		</div>
		<?php
	}
}
