<?php
/**
 * Optional JSON-LD Structured Data Builder (with Google eligibility compliance notes).
 *
 * @package GR_Review_Reviews_Widget_For_Google
 */

defined( 'ABSPATH' ) || exit;

class GRREVIEW_Schema {

	/**
	 * Emit JSON-LD schema only when explicitly enabled and a widget rendered on the page.
	 */
	public static function maybe_output_schema() {
		if ( is_admin() || ! get_option( 'grreview_schema_enabled', false ) ) {
			return;
		}

		$config = GRREVIEW_Shortcode::get_last_rendered_config();
		if ( ! is_array( $config ) || empty( $config['reviews'] ) ) {
			return;
		}

		$schema_type = (string) get_option( 'grreview_schema_type', 'Product' );
		$allowed     = array( 'Product', 'Service', 'Course', 'SoftwareApplication', 'LocalBusiness' );
		if ( ! in_array( $schema_type, $allowed, true ) ) {
			$schema_type = 'Product';
		}

		$rating = floatval( $config['rating'] ?? 0 );
		$total  = intval( $config['total_reviews'] ?? 0 );
		if ( $rating <= 0 || $total <= 0 ) {
			return;
		}

		$reviews_ld = array();
		foreach ( array_slice( $config['reviews'], 0, 5 ) as $r ) {
			if ( empty( $r['text'] ) ) {
				continue;
			}
			$reviews_ld[] = array(
				'@type'        => 'Review',
				'author'       => array(
					'@type' => 'Person',
					'name'  => sanitize_text_field( $r['author'] ?? 'Customer' ),
				),
				'reviewRating' => array(
					'@type'       => 'Rating',
					'ratingValue' => (string) max( 1, min( 5, floatval( $r['rating'] ?? 5 ) ) ),
					'bestRating'  => '5',
					'worstRating' => '1',
				),
				'reviewBody'   => wp_strip_all_tags( (string) $r['text'] ),
			);
		}

		$ld = array(
			'@context'        => 'https://schema.org',
			'@type'           => $schema_type,
			'name'            => sanitize_text_field( $config['business_name'] ?? get_bloginfo( 'name' ) ),
			'url'             => esc_url_raw( is_singular() ? get_permalink() : home_url( '/' ) ),
			'aggregateRating' => array(
				'@type'       => 'AggregateRating',
				'ratingValue' => number_format( $rating, 1, '.', '' ),
				'reviewCount' => (string) $total,
				'bestRating'  => '5',
				'worstRating' => '1',
			),
		);

		if ( ! empty( $reviews_ld ) ) {
			$ld['review'] = $reviews_ld;
		}

		echo "\n" . '<script type="application/ld+json">' . wp_json_encode( $ld, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE ) . '</script>' . "\n"; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
	}
}
