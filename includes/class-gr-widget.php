<?php
/**
 * Classic WordPress Sidebar Widget for GR Review
 *
 * @package GR_Review_Reviews_Widget_For_Google
 */

defined( 'ABSPATH' ) || exit;

class GRREVIEW_Google_Reviews_Widget extends WP_Widget {

	/**
	 * Constructor.
	 */
	public function __construct() {
		parent::__construct(
			'grreview_google_reviews_widget',
			__( 'Google Reviews (GR Review)', 'gr-review-reviews-widget-for-google' ),
			array(
				'description'                 => __( 'Display Google reviews, badges, sliders, or testimonials in sidebars or footer columns.', 'gr-review-reviews-widget-for-google' ),
				'customize_selective_refresh' => true,
			)
		);
	}

	/**
	 * Front-end display.
	 *
	 * @param array<string, mixed> $args     Widget arguments.
	 * @param array<string, mixed> $instance Saved instance values.
	 */
	public function widget( $args, $instance ) {
		echo $args['before_widget']; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped

		$title     = ! empty( $instance['title'] ) ? $instance['title'] : '';
		$widget_id = ! empty( $instance['widget_id'] ) ? $instance['widget_id'] : '';
		$layout    = ! empty( $instance['layout'] ) ? $instance['layout'] : 'badge_card';
		$theme     = ! empty( $instance['theme'] ) ? $instance['theme'] : 'light';
		$limit     = ! empty( $instance['limit'] ) ? max( 1, min( 30, intval( $instance['limit'] ) ) ) : 5;

		if ( ! empty( $title ) ) {
			echo $args['before_title'] . apply_filters( 'widget_title', $title ) . $args['after_title']; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
		}

		echo GRREVIEW_Shortcode::render_shortcode( // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
			array(
				'id'     => $widget_id,
				'layout' => $layout,
				'theme'  => $theme,
				'limit'  => $limit,
			)
		);

		echo $args['after_widget']; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
	}

	/**
	 * Back-end form.
	 *
	 * @param array<string, mixed> $instance Saved values.
	 */
	public function form( $instance ) {
		$title     = isset( $instance['title'] ) ? $instance['title'] : __( 'Customer Reviews', 'gr-review-reviews-widget-for-google' );
		$widget_id = isset( $instance['widget_id'] ) ? $instance['widget_id'] : '';
		$layout    = isset( $instance['layout'] ) ? $instance['layout'] : 'badge_card';
		$theme     = isset( $instance['theme'] ) ? $instance['theme'] : 'light';
		$limit     = isset( $instance['limit'] ) ? max( 1, min( 30, intval( $instance['limit'] ) ) ) : 5;
		$layouts   = GRREVIEW_Google_Reviews_Plugin::get_layouts();
		?>
		<p>
			<label for="<?php echo esc_attr( $this->get_field_id( 'title' ) ); ?>"><?php esc_html_e( 'Title:', 'gr-review-reviews-widget-for-google' ); ?></label>
			<input class="widefat" id="<?php echo esc_attr( $this->get_field_id( 'title' ) ); ?>" name="<?php echo esc_attr( $this->get_field_name( 'title' ) ); ?>" type="text" value="<?php echo esc_attr( $title ); ?>">
		</p>
		<p>
			<label for="<?php echo esc_attr( $this->get_field_id( 'widget_id' ) ); ?>"><?php esc_html_e( 'Place / Widget ID (leave blank for default):', 'gr-review-reviews-widget-for-google' ); ?></label>
			<input class="widefat" id="<?php echo esc_attr( $this->get_field_id( 'widget_id' ) ); ?>" name="<?php echo esc_attr( $this->get_field_name( 'widget_id' ) ); ?>" type="text" value="<?php echo esc_attr( $widget_id ); ?>" placeholder="manual / preset_dental / Place ID">
		</p>
		<p>
			<label for="<?php echo esc_attr( $this->get_field_id( 'layout' ) ); ?>"><?php esc_html_e( 'Layout:', 'gr-review-reviews-widget-for-google' ); ?></label>
			<select class="widefat" id="<?php echo esc_attr( $this->get_field_id( 'layout' ) ); ?>" name="<?php echo esc_attr( $this->get_field_name( 'layout' ) ); ?>">
				<?php foreach ( $layouts as $item ) : ?>
					<option value="<?php echo esc_attr( $item['value'] ); ?>" <?php selected( $layout, $item['value'] ); ?>><?php echo esc_html( $item['label'] ); ?></option>
				<?php endforeach; ?>
			</select>
		</p>
		<p>
			<label for="<?php echo esc_attr( $this->get_field_id( 'theme' ) ); ?>"><?php esc_html_e( 'Theme:', 'gr-review-reviews-widget-for-google' ); ?></label>
			<select class="widefat" id="<?php echo esc_attr( $this->get_field_id( 'theme' ) ); ?>" name="<?php echo esc_attr( $this->get_field_name( 'theme' ) ); ?>">
				<option value="light" <?php selected( $theme, 'light' ); ?>><?php esc_html_e( 'Light', 'gr-review-reviews-widget-for-google' ); ?></option>
				<option value="dark" <?php selected( $theme, 'dark' ); ?>><?php esc_html_e( 'Dark', 'gr-review-reviews-widget-for-google' ); ?></option>
				<option value="transparent" <?php selected( $theme, 'transparent' ); ?>><?php esc_html_e( 'Transparent', 'gr-review-reviews-widget-for-google' ); ?></option>
				<option value="auto" <?php selected( $theme, 'auto' ); ?>><?php esc_html_e( 'Auto (System)', 'gr-review-reviews-widget-for-google' ); ?></option>
			</select>
		</p>
		<p>
			<label for="<?php echo esc_attr( $this->get_field_id( 'limit' ) ); ?>"><?php esc_html_e( 'Max Reviews:', 'gr-review-reviews-widget-for-google' ); ?></label>
			<input class="tiny-text" id="<?php echo esc_attr( $this->get_field_id( 'limit' ) ); ?>" name="<?php echo esc_attr( $this->get_field_name( 'limit' ) ); ?>" type="number" min="1" max="30" value="<?php echo esc_attr( (string) $limit ); ?>">
		</p>
		<?php
	}

	/**
	 * Sanitize saved values.
	 *
	 * @param array<string, mixed> $new_instance New values.
	 * @param array<string, mixed> $old_instance Old values.
	 * @return array<string, mixed>
	 */
	public function update( $new_instance, $old_instance ) {
		return array(
			'title'     => ! empty( $new_instance['title'] ) ? sanitize_text_field( $new_instance['title'] ) : '',
			'widget_id' => ! empty( $new_instance['widget_id'] ) ? sanitize_text_field( $new_instance['widget_id'] ) : '',
			'layout'    => ! empty( $new_instance['layout'] ) ? sanitize_key( $new_instance['layout'] ) : 'badge_card',
			'theme'     => ! empty( $new_instance['theme'] ) ? sanitize_key( $new_instance['theme'] ) : 'light',
			'limit'     => ! empty( $new_instance['limit'] ) ? max( 1, min( 30, intval( $new_instance['limit'] ) ) ) : 5,
		);
	}
}
