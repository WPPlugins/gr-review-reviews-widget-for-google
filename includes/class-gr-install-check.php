<?php
/**
 * Same-Host Widget Live Install Checker (zero SSRF risk).
 *
 * @package GR_Review_Reviews_Widget_For_Google
 */

defined( 'ABSPATH' ) || exit;

class GRREVIEW_Install_Check {

	/**
	 * Verify whether a GR Review widget is rendered on a public page of THIS WordPress site.
	 *
	 * @param string $page_url URL on the same host.
	 * @return array<string, mixed>
	 */
	public static function check_url( $page_url ) {
		$url = esc_url_raw( trim( $page_url ) );
		if ( empty( $url ) ) {
			return array(
				'ok'      => false,
				'status'  => 'invalid_url',
				'message' => __( 'Please enter a valid page URL on this website.', 'gr-review-reviews-widget-for-google' ),
			);
		}

		$home_host   = strtolower( (string) wp_parse_url( home_url( '/' ), PHP_URL_HOST ) );
		$target_host = strtolower( (string) wp_parse_url( $url, PHP_URL_HOST ) );

		if ( empty( $target_host ) || $target_host !== $home_host ) {
			return array(
				'ok'      => false,
				'status'  => 'wrong_host',
				'message' => sprintf(
					/* translators: %s: current WordPress site hostname. */
					__( 'For security, only pages on %s can be checked.', 'gr-review-reviews-widget-for-google' ),
					$home_host
				),
			);
		}

		$response = wp_safe_remote_get(
			$url,
			array(
				'timeout'     => 15,
				'redirection' => 3,
				'user-agent'  => 'WordPress/GRReview-InstallCheck',
			)
		);

		if ( is_wp_error( $response ) ) {
			return array(
				'ok'      => false,
				'status'  => 'fetch_error',
				'message' => sprintf(
					/* translators: %s: error message. */
					__( 'Could not load that page: %s', 'gr-review-reviews-widget-for-google' ),
					$response->get_error_message()
				),
			);
		}

		$code = wp_remote_retrieve_response_code( $response );
		if ( $code < 200 || $code >= 300 ) {
			return array(
				'ok'      => false,
				'status'  => 'http_error',
				'message' => sprintf(
					/* translators: %d: HTTP status code. */
					__( 'Page returned HTTP %d. Make sure the page is published and publicly viewable.', 'gr-review-reviews-widget-for-google' ),
					$code
				),
			);
		}

		$body        = (string) wp_remote_retrieve_body( $response );
		$has_mount   = ( false !== strpos( $body, 'grr-widget-mount' ) || false !== strpos( $body, 'gr-reviews-wp-wrapper' ) );
		$has_script  = ( false !== strpos( $body, 'grreview-widget-script' ) || false !== strpos( $body, 'assets/js/widget.js' ) );
		$has_raw_sc  = ( false !== strpos( $body, '[grreview_google_reviews' ) || false !== strpos( $body, '[gr_google_reviews' ) );

		if ( $has_mount && $has_script ) {
			return array(
				'ok'      => true,
				'status'  => 'found',
				'message' => __( 'Success! Your GR Review widget and script are live on this page.', 'gr-review-reviews-widget-for-google' ),
			);
		}

		if ( $has_raw_sc ) {
			return array(
				'ok'      => false,
				'status'  => 'unparsed_shortcode',
				'message' => __( 'We found the shortcode as plain text. Use a Shortcode block (Gutenberg/Elementor) instead of a Paragraph or Code block.', 'gr-review-reviews-widget-for-google' ),
			);
		}

		if ( $has_mount && ! $has_script ) {
			return array(
				'ok'      => false,
				'status'  => 'missing_script',
				'message' => __( 'Widget container found, but widget.js was not detected. Clear any page cache or JS optimizer exclusions.', 'gr-review-reviews-widget-for-google' ),
			);
		}

		return array(
			'ok'      => false,
			'status'  => 'not_found',
			'message' => __( 'No GR Review widget detected on that page yet. Paste the shortcode or insert the "Google Reviews (GR Review)" block, publish/update, and clear your cache.', 'gr-review-reviews-widget-for-google' ),
		);
	}
}
