<?php
/**
 * Classic WordPress Sidebar Widget for Google Reviews
 *
 * @package GR_Review_Reviews_Widget_For_Google
 */

defined( 'ABSPATH' ) || exit;

class GRREVIEW_Google_Reviews_Widget extends WP_Widget {

    /**
     * Constructor
     */
    public function __construct() {
        parent::__construct(
            'grreview_google_reviews_widget',
            __( 'Google Reviews (GR Review)', 'gr-review-reviews-widget-for-google' ),
            array(
                'description'                 => __( 'Display customer ratings and Google reviews in sidebars or footer columns.', 'gr-review-reviews-widget-for-google' ),
                'customize_selective_refresh' => true,
            )
        );
    }

    /**
     * Front-end display of widget
     *
     * @param array $args     Widget display arguments.
     * @param array $instance Saved values from database.
     */
    public function widget( $args, $instance ) {
        echo $args['before_widget']; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped

        $title     = ! empty( $instance['title'] ) ? $instance['title'] : '';
        $widget_id = ! empty( $instance['widget_id'] ) ? $instance['widget_id'] : 'preset_dental';
        $layout    = ! empty( $instance['layout'] ) ? $instance['layout'] : 'badge';

        if ( ! empty( $title ) ) {
            echo $args['before_title'] . apply_filters( 'widget_title', $title ) . $args['after_title']; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
        }

        echo do_shortcode( '[grreview_google_reviews id="' . esc_attr( $widget_id ) . '" layout="' . esc_attr( $layout ) . '"]' );

        echo $args['after_widget']; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
    }

    /**
     * Back-end widget form
     *
     * @param array $instance Saved values from database.
     */
    public function form( $instance ) {
        $title     = ! empty( $instance['title'] ) ? $instance['title'] : __( 'Customer Reviews', 'gr-review-reviews-widget-for-google' );
        $widget_id = ! empty( $instance['widget_id'] ) ? $instance['widget_id'] : 'preset_dental';
        $layout    = ! empty( $instance['layout'] ) ? $instance['layout'] : 'badge';
        ?>
        <p>
            <label for="<?php echo esc_attr( $this->get_field_id( 'title' ) ); ?>"><?php esc_html_e( 'Title:', 'gr-review-reviews-widget-for-google' ); ?></label>
            <input class="widefat" id="<?php echo esc_attr( $this->get_field_id( 'title' ) ); ?>" name="<?php echo esc_attr( $this->get_field_name( 'title' ) ); ?>" type="text" value="<?php echo esc_attr( $title ); ?>">
        </p>

        <p>
            <label for="<?php echo esc_attr( $this->get_field_id( 'widget_id' ) ); ?>"><?php esc_html_e( 'Widget ID / Preset:', 'gr-review-reviews-widget-for-google' ); ?></label>
            <input class="widefat" id="<?php echo esc_attr( $this->get_field_id( 'widget_id' ) ); ?>" name="<?php echo esc_attr( $this->get_field_name( 'widget_id' ) ); ?>" type="text" value="<?php echo esc_attr( $widget_id ); ?>">
            <small class="description"><?php printf( esc_html__( 'e.g. preset_dental or generate your custom widget ID at %sBestHelpTool.com ↗%s', 'gr-review-reviews-widget-for-google' ), '<a href="https://besthelptool.com/" target="_blank" rel="noopener noreferrer">', '</a>' ); ?></small>
        </p>

        <p>
            <label for="<?php echo esc_attr( $this->get_field_id( 'layout' ) ); ?>"><?php esc_html_e( 'Layout:', 'gr-review-reviews-widget-for-google' ); ?></label>
            <select class="widefat" id="<?php echo esc_attr( $this->get_field_id( 'layout' ) ); ?>" name="<?php echo esc_attr( $this->get_field_name( 'layout' ) ); ?>">
                <option value="badge" <?php selected( $layout, 'badge' ); ?>><?php esc_html_e( 'Compact Header/Sidebar Badge', 'gr-review-reviews-widget-for-google' ); ?></option>
                <option value="carousel" <?php selected( $layout, 'carousel' ); ?>><?php esc_html_e( 'Interactive Carousel Slider', 'gr-review-reviews-widget-for-google' ); ?></option>
                <option value="grid" <?php selected( $layout, 'grid' ); ?>><?php esc_html_e( 'Responsive Grid Wall', 'gr-review-reviews-widget-for-google' ); ?></option>
                <option value="list" <?php selected( $layout, 'list' ); ?>><?php esc_html_e( 'Vertical Testimonial Feed', 'gr-review-reviews-widget-for-google' ); ?></option>
                <option value="floating" <?php selected( $layout, 'floating' ); ?>><?php esc_html_e( 'Sticky Corner Floating Badge', 'gr-review-reviews-widget-for-google' ); ?></option>
            </select>
        </p>
        <?php
    }

    /**
     * Sanitize widget form values as they are saved
     *
     * @param array $new_instance New values.
     * @param array $old_instance Old values.
     * @return array
     */
    public function update( $new_instance, $old_instance ) {
        $instance              = array();
        $instance['title']     = ( ! empty( $new_instance['title'] ) ) ? sanitize_text_field( $new_instance['title'] ) : '';
        $instance['widget_id'] = ( ! empty( $new_instance['widget_id'] ) ) ? sanitize_text_field( $new_instance['widget_id'] ) : 'preset_dental';
        $instance['layout']    = ( ! empty( $new_instance['layout'] ) ) ? sanitize_text_field( $new_instance['layout'] ) : 'badge';
        return $instance;
    }
}
