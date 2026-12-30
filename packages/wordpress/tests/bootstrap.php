<?php
/**
 * Load validation helpers without bootstrapping WordPress.
 *
 * @package Carver_Inquiry_Form
 */

if ( ! defined( 'ABSPATH' ) ) {
	define( 'ABSPATH', __DIR__ . '/' );
}

require_once dirname( __DIR__ ) . '/carver-inquiry-form/includes/validation.php';
