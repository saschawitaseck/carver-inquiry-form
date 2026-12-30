<?php
/**
 * Removes plugin data when the plugin is deleted.
 *
 * @package Carver_Inquiry_Form
 */

if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

$carver_inquiry_form_posts = get_posts(
	array(
		'post_type'      => 'carver_inquiry',
		'post_status'    => 'any',
		'posts_per_page' => -1,
		'fields'         => 'ids',
	)
);

foreach ( $carver_inquiry_form_posts as $carver_inquiry_form_post_id ) {
	wp_delete_post( (int) $carver_inquiry_form_post_id, true );
}

delete_option( 'carver_inquiry_form_settings' );
delete_option( 'carver_inquiry_form_version' );
