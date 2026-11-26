<?php
/**
 * Shortcode Handler for Google Reviews Widget
 *
 * @package GR_Review_Reviews_Widget_For_Google
 */

defined( 'ABSPATH' ) || exit;

class GRREVIEW_Shortcode {

    /**
     * Initialize shortcode
     */
    public static function init() {
        add_shortcode( 'grreview_google_reviews', array( __CLASS__, 'render_shortcode' ) );
        add_shortcode( 'grreview_reviews', array( __CLASS__, 'render_shortcode' ) ); // Alias
        add_shortcode( 'gr_google_reviews', array( __CLASS__, 'render_shortcode' ) ); // Backwards compatibility alias
    }

    /**
     * Render the reviews widget shortcode
     *
     * @param array $atts Shortcode attributes.
     * @return string HTML output.
     */
    public static function render_shortcode( $atts ) {
        $saved_id = get_option( 'grreview_connected_place_id', 'preset_dental' );
        if ( empty( $saved_id ) ) {
            $saved_id = 'preset_dental';
        }

        $atts = shortcode_atts(
            array(
                'id'         => $saved_id,
                'layout'     => 'carousel',
                'theme'      => 'light',
                'min_rating' => '4',
                'class'      => '',
            ),
            $atts,
            'grreview_google_reviews'
        );

        // Sanitize attributes
        $widget_id   = sanitize_text_field( $atts['id'] );
        $layout      = sanitize_text_field( $atts['layout'] );
        $theme       = sanitize_text_field( $atts['theme'] );
        $min_rating  = sanitize_text_field( $atts['min_rating'] );
        $extra_class = sanitize_html_class( $atts['class'] );

        // Enqueue frontend scripts and styles
        wp_enqueue_style( 'grreview-widget-style' );
        wp_enqueue_script( 'grreview-widget-script' );

        $extra_data = '';
        if ( 'manual' === $widget_id ) {
            $manual_reviews = get_option( 'grreview_manual_reviews', array() );
            if ( ! empty( $manual_reviews ) ) {
                $total = count( $manual_reviews );
                $ratings = array_column( $manual_reviews, 'rating' );
                $avg = $total > 0 ? round( array_sum( $ratings ) / $total, 1 ) : 5.0;
                $config = array(
                    'business_name' => get_bloginfo( 'name' ) ? get_bloginfo( 'name' ) : 'Verified Customer Reviews',
                    'rating'        => $avg,
                    'total_reviews' => $total,
                    'google_url'    => 'https://maps.google.com',
                    'layout'        => $layout,
                    'theme'         => $theme,
                    'min_rating'    => $min_rating,
                    'reviews'       => $manual_reviews,
                );
                $extra_data = ' data-config="' . esc_attr( wp_json_encode( $config ) ) . '"';
            }
        } else {
            $connected_biz = get_option( 'grreview_connected_business_data', null );
            if ( ! empty( $connected_biz ) && ( empty( $widget_id ) || 'preset_dental' === $widget_id || $widget_id === ( $connected_biz['id'] ?? '' ) || false !== stripos( $widget_id, $connected_biz['business_name'] ?? '' ) ) ) {
                $connected_biz['layout']     = $layout;
                $connected_biz['theme']      = $theme;
                $connected_biz['min_rating'] = $min_rating;
                $extra_data = ' data-config="' . esc_attr( wp_json_encode( $connected_biz ) ) . '"';
            }
        }

        $output  = '<div class="gr-reviews-wp-wrapper ' . esc_attr( $extra_class ) . '">';
        $output .= '<div id="gr-review-widget" data-widget-id="' . esc_attr( $widget_id ) . '"' . $extra_data . ' data-layout="' . esc_attr( $layout ) . '" data-theme="' . esc_attr( $theme ) . '" data-min-rating="' . esc_attr( $min_rating ) . '"></div>';
        $output .= '</div>';

        return $output;
    }
}
