<?php
/**
 * Shortcode Handler for GR Review – Google Reviews Widget
 *
 * @package GR_Review_Reviews_Widget_For_Google
 */

defined( 'ABSPATH' ) || exit;

class GRREVIEW_Shortcode {

	/**
	 * Incremental instance counter (prevents duplicate DOM IDs).
	 *
	 * @var int
	 */
	private static $instance_count = 0;

	/**
	 * Tracks last rendered widget config for optional JSON-LD schema output.
	 *
	 * @var array<string, mixed>|null
	 */
	private static $last_rendered_config = null;

	/**
	 * Initialize shortcode aliases.
	 */
	public static function init() {
		add_shortcode( 'grreview_google_reviews', array( __CLASS__, 'render_shortcode' ) );
		add_shortcode( 'grreview_reviews', array( __CLASS__, 'render_shortcode' ) );
		add_shortcode( 'gr_google_reviews', array( __CLASS__, 'render_shortcode' ) );
	}

	/**
	 * Return last rendered widget configuration on current request.
	 *
	 * @return array<string, mixed>|null
	 */
	public static function get_last_rendered_config() {
		return self::$last_rendered_config;
	}

	/**
	 * Render the reviews widget shortcode or Gutenberg block.
	 *
	 * @param array<string, mixed> $atts Shortcode/block attributes.
	 * @return string HTML output.
	 */
	public static function render_shortcode( $atts ) {
		if ( ! is_array( $atts ) ) {
			$atts = array();
		}

		$active_source = (string) get_option( 'grreview_active_source', 'preset' );
		$saved_id      = (string) get_option( 'grreview_connected_place_id', '' );
		$default_id    = 'manual' === $active_source ? 'manual' : ( ( 'custom' === $active_source && ! empty( $saved_id ) ) ? $saved_id : 'preset_dental' );

		$defaults = array(
			'id'         => $default_id,
			'layout'     => (string) get_option( 'grreview_default_layout', 'carousel' ),
			'theme'      => (string) get_option( 'grreview_default_theme', 'light' ),
			'min_rating' => (string) get_option( 'grreview_default_min_rating', '4' ),
			'limit'      => (string) get_option( 'grreview_default_limit', '6' ),
			'sort'       => (string) get_option( 'grreview_default_sort', 'default' ),
			'lang'       => (string) get_option( 'grreview_default_lang', 'auto' ),
			'position'   => (string) get_option( 'grreview_default_position', 'right' ),
			'accent'     => (string) get_option( 'grreview_default_accent', '' ),
			'star_color' => (string) get_option( 'grreview_default_star_color', '' ),
			'radius'     => (string) get_option( 'grreview_default_radius', '' ),
			'autoplay'   => 'false',
			'hide_empty' => 'false',
			'class'      => '',
		);

		$atts = shortcode_atts( $defaults, $atts, 'grreview_google_reviews' );

		$widget_id   = sanitize_text_field( (string) $atts['id'] );
		if ( '' === $widget_id ) {
			$widget_id = $default_id;
		}
		$allowed_layouts = array( 'carousel', 'slider', 'grid', 'list', 'quote', 'badge', 'badge_card', 'mini_badge', 'ribbon', 'sticker', 'floating', 'cta' );
		$layout          = in_array( $atts['layout'], $allowed_layouts, true ) ? $atts['layout'] : 'carousel';
		$allowed_themes  = array( 'light', 'dark', 'transparent', 'auto' );
		$theme           = in_array( $atts['theme'], $allowed_themes, true ) ? $atts['theme'] : 'light';
		$min_rating      = max( 1, min( 5, intval( $atts['min_rating'] ) ) );
		$limit           = max( 1, min( 30, intval( $atts['limit'] ) ) );
		$allowed_sorts   = array( 'default', 'highest', 'lowest' );
		$sort            = in_array( $atts['sort'], $allowed_sorts, true ) ? $atts['sort'] : 'default';
		$lang            = sanitize_key( (string) $atts['lang'] );
		if ( empty( $lang ) || 'auto' === $lang ) {
			$lang = GRREVIEW_Google_Reviews_Plugin::detect_frontend_lang();
		}
		$position    = 'left' === $atts['position'] ? 'left' : 'right';
		$accent      = preg_match( '/^#[0-9a-fA-F]{3,8}$/', (string) $atts['accent'] ) ? (string) $atts['accent'] : '';
		$star_color  = preg_match( '/^#[0-9a-fA-F]{3,8}$/', (string) $atts['star_color'] ) ? (string) $atts['star_color'] : '';
		$radius      = preg_match( '/^[0-9]+(px|rem|em|%)$/', (string) $atts['radius'] ) ? (string) $atts['radius'] : '';
		$autoplay    = filter_var( $atts['autoplay'], FILTER_VALIDATE_BOOLEAN ) ? 'true' : 'false';
		$hide_empty  = filter_var( $atts['hide_empty'], FILTER_VALIDATE_BOOLEAN ) ? 'true' : 'false';
		$extra_class = sanitize_html_class( (string) $atts['class'] );

		// Enqueue assets strictly on pages where the widget renders.
		wp_enqueue_style( 'grreview-widget-style' );
		wp_enqueue_script( 'grreview-widget-script' );

		$config_payload = null;
		if ( 'manual' === $widget_id ) {
			$manual_reviews = get_option( 'grreview_manual_reviews', array() );
			if ( ! is_array( $manual_reviews ) ) {
				$manual_reviews = array();
			}
			$tagged = array();
			$sum    = 0.0;
			foreach ( $manual_reviews as $mr ) {
				if ( ! is_array( $mr ) ) {
					continue;
				}
				$rating   = max( 1, min( 5, floatval( $mr['rating'] ?? 5 ) ) );
				$sum     += $rating;
				$tagged[] = array(
					'author'   => sanitize_text_field( $mr['author'] ?? 'Customer' ),
					'rating'   => $rating,
					'date'     => sanitize_text_field( $mr['date'] ?? '' ),
					'verified' => false,
					'source'   => 'manual',
					'text'     => sanitize_textarea_field( $mr['text'] ?? '' ),
				);
			}
			$total          = count( $tagged );
			$config_payload = array(
				'source'        => 'manual',
				'business_name' => get_bloginfo( 'name' ) ? get_bloginfo( 'name' ) : __( 'Customer Reviews', 'gr-review-reviews-widget-for-google' ),
				'rating'        => $total > 0 ? round( $sum / $total, 1 ) : 5.0,
				'total_reviews' => $total,
				'google_url'    => home_url( '/' ),
				'reviews'       => $tagged,
			);
		} elseif ( 0 !== strpos( $widget_id, 'preset_' ) ) {
			$connected_biz = get_option( 'grreview_connected_business_data', null );
			if ( is_array( $connected_biz ) && ! empty( $connected_biz['reviews'] ) ) {
				$matches_id   = ( $widget_id === ( $connected_biz['id'] ?? '' ) || $widget_id === ( $connected_biz['place_id'] ?? '' ) );
				$matches_name = ( ! empty( $connected_biz['business_name'] ) && false !== stripos( $widget_id, $connected_biz['business_name'] ) );
				if ( $matches_id || $matches_name || $widget_id === $saved_id ) {
					$config_payload = $connected_biz;
				}
			}
		}

		// Save last rendered config for optional JSON-LD schema output.
		if ( is_array( $config_payload ) ) {
			self::$last_rendered_config = $config_payload;
		}

		self::$instance_count++;
		$dom_id = 'grreview-instance-' . self::$instance_count;

		$attrs = array(
			'id'                => $dom_id,
			'class'             => 'grr-widget-mount',
			'data-widget-id'    => $widget_id,
			'data-layout'       => $layout,
			'data-theme'        => $theme,
			'data-min-rating'   => (string) $min_rating,
			'data-limit'        => (string) $limit,
			'data-sort'         => $sort,
			'data-lang'         => $lang,
			'data-position'     => $position,
			'data-autoplay'     => $autoplay,
			'data-hide-empty'   => $hide_empty,
			// Default to zero external browser calls when local cache or presets exist.
			'data-allow-remote' => ( is_array( $config_payload ) || 0 === strpos( $widget_id, 'preset_' ) || 'manual' === $widget_id ) ? 'false' : 'true',
			'data-api-base'     => GRREVIEW_API_BASE,
		);

		if ( '' !== $accent ) {
			$attrs['data-accent'] = $accent;
		}
		if ( '' !== $star_color ) {
			$attrs['data-star-color'] = $star_color;
		}
		if ( '' !== $radius ) {
			$attrs['data-radius'] = $radius;
		}
		if ( is_array( $config_payload ) ) {
			$attrs['data-config'] = wp_json_encode( $config_payload );
		}

		$attr_str = '';
		foreach ( $attrs as $k => $v ) {
			$attr_str .= ' ' . $k . '="' . esc_attr( $v ) . '"';
		}

		$wrapper_class = trim( 'gr-reviews-wp-wrapper ' . $extra_class );
		return '<div class="' . esc_attr( $wrapper_class ) . '"><div' . $attr_str . '></div></div>';
	}
}
