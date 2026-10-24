<?php
/**
 * Fired when the plugin is uninstalled.
 *
 * @package GR_Review_Reviews_Widget_For_Google
 */

// If uninstall not called from WordPress, exit.
if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
    exit;
}

// Delete options created by the plugin
delete_option( 'grreview_settings' );
delete_option( 'gr_reviews_settings' );
delete_option( 'gr_reviews_license_key' );
delete_option( 'gr_reviews_license_plan' );
