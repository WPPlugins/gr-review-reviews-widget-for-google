<?php
/**
 * Fired when the plugin is uninstalled.
 *
 * @package GR_Review_Reviews_Widget_For_Google
 */

if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

// Clear scheduled background sync cron hook.
wp_clear_scheduled_hook( 'grreview_daily_sync' );

// Remove plugin options created by current and legacy versions.
$grreview_options = array(
	'grreview_settings',
	'grreview_connected_place_id',
	'grreview_connected_business_data',
	'grreview_connected_business_name',
	'grreview_active_source',
	'grreview_manual_reviews',
	'grreview_default_layout',
	'grreview_default_theme',
	'grreview_default_lang',
	'grreview_default_limit',
	'grreview_default_sort',
	'grreview_default_min_rating',
	'grreview_default_accent',
	'grreview_default_star_color',
	'grreview_default_radius',
	'grreview_default_position',
	'grreview_schema_enabled',
	'grreview_schema_type',
	'grreview_consent_granted',
	'grreview_last_sync_at',
	'grreview_last_sync_status',
	'grreview_review_prompt',
	'grreview_review_gap_dismissed',
	'grreview_pro_plan',
	'grreview_plugin_version',
	'gr_reviews_settings',
	'gr_reviews_license_key',
	'gr_reviews_license_plan',
);

foreach ( $grreview_options as $grreview_opt ) {
	delete_option( $grreview_opt );
}

// Clean up transients.
delete_transient( 'grreview_wporg_stats' );
delete_transient( 'grreview_sync_lock' );
