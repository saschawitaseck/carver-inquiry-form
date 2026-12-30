<?php
/**
 * Plugin Name:       Carver Inquiry Form
 * Description:       Inquiry form for local businesses, with a date availability check, local storage, email notice, and optional forwarding to Carver.
 * Version:           1.0.0
 * Requires at least: 6.4
 * Requires PHP:      7.4
 * Author:            Sascha Witaseck
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       carver-inquiry-form
 * Domain Path:       /languages
 *
 * @package Carver_Inquiry_Form
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'CARVER_INQUIRY_FORM_VERSION', '1.0.0' );
define( 'CARVER_INQUIRY_FORM_FILE', __FILE__ );
define( 'CARVER_INQUIRY_FORM_DIR', plugin_dir_path( __FILE__ ) );
define( 'CARVER_INQUIRY_FORM_URL', plugin_dir_url( __FILE__ ) );

require_once CARVER_INQUIRY_FORM_DIR . 'includes/validation.php';
require_once CARVER_INQUIRY_FORM_DIR . 'includes/class-carver-inquiry-form-store.php';
require_once CARVER_INQUIRY_FORM_DIR . 'includes/class-carver-inquiry-form-delivery.php';
require_once CARVER_INQUIRY_FORM_DIR . 'includes/class-carver-inquiry-form-form.php';
require_once CARVER_INQUIRY_FORM_DIR . 'includes/class-carver-inquiry-form-rest.php';
require_once CARVER_INQUIRY_FORM_DIR . 'includes/class-carver-inquiry-form-admin.php';
require_once CARVER_INQUIRY_FORM_DIR . 'includes/class-carver-inquiry-form-privacy.php';
require_once CARVER_INQUIRY_FORM_DIR . 'includes/class-carver-inquiry-form-plugin.php';

register_activation_hook( __FILE__, array( 'Carver_Inquiry_Form_Plugin', 'activate' ) );

Carver_Inquiry_Form_Plugin::instance()->boot();
