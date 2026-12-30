<?php
/**
 * Plugin bootstrap.
 *
 * @package Carver_Inquiry_Form
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Wires hooks for the inquiry form, storage, and settings.
 */
class Carver_Inquiry_Form_Plugin {

	/**
	 * Singleton.
	 *
	 * @var Carver_Inquiry_Form_Plugin|null
	 */
	private static $instance = null;

	/**
	 * Get the plugin instance.
	 *
	 * @return Carver_Inquiry_Form_Plugin
	 */
	public static function instance() {
		if ( null === self::$instance ) {
			self::$instance = new self();
		}

		return self::$instance;
	}

	/**
	 * Default settings. Optional fields are shown until the owner turns one off.
	 * Carver stays off until the owner opts in.
	 *
	 * @return array<string,mixed>
	 */
	public static function default_settings() {
		return array(
			'notify_email'          => '',
			'unavailable_dates'     => array(),
			'date_label'            => '',
			'show_phone'            => true,
			'show_party_size'       => true,
			'show_budget'           => true,
			'show_message'          => true,
			'carver_enabled'        => false,
			'carver_webhook_url'    => '',
			'carver_webhook_secret' => '',
			'success_message'       => '',
		);
	}

	/**
	 * Read settings merged with defaults.
	 *
	 * @return array<string,mixed>
	 */
	public static function settings() {
		$saved = get_option( 'carver_inquiry_form_settings', array() );
		if ( ! is_array( $saved ) ) {
			$saved = array();
		}

		$settings = array_merge( self::default_settings(), $saved );
		if ( ! is_array( $settings['unavailable_dates'] ) ) {
			$settings['unavailable_dates'] = carver_inquiry_form_parse_unavailable_dates( (string) $settings['unavailable_dates'] );
		}

		$settings['date_label']      = carver_inquiry_form_date_label( (string) $settings['date_label'] );
		$settings['show_phone']      = ! empty( $settings['show_phone'] );
		$settings['show_party_size'] = ! empty( $settings['show_party_size'] );
		$settings['show_budget']     = ! empty( $settings['show_budget'] );
		$settings['show_message']    = ! empty( $settings['show_message'] );

		return $settings;
	}

	/**
	 * Date field label shown on the form.
	 *
	 * @param array<string,mixed> $settings Plugin settings.
	 * @return string
	 */
	public static function date_label( array $settings ) {
		if ( ! empty( $settings['date_label'] ) ) {
			return (string) $settings['date_label'];
		}

		return __( 'Preferred date', 'carver-inquiry-form' );
	}

	/**
	 * Activation: store defaults and register the post type so rewrite rules stay unused.
	 */
	public static function activate() {
		if ( false === get_option( 'carver_inquiry_form_settings', false ) ) {
			add_option( 'carver_inquiry_form_settings', self::default_settings() );
		}

		update_option( 'carver_inquiry_form_version', CARVER_INQUIRY_FORM_VERSION );
		Carver_Inquiry_Form_Store::register_post_type();
	}

	/**
	 * Register hooks.
	 */
	public function boot() {
		add_action( 'init', array( 'Carver_Inquiry_Form_Store', 'register_post_type' ) );
		add_action( 'init', array( 'Carver_Inquiry_Form_Form', 'register' ) );
		add_action( 'rest_api_init', array( 'Carver_Inquiry_Form_Rest', 'register' ) );
		add_action( 'admin_post_nopriv_carver_inquiry_form_submit', array( 'Carver_Inquiry_Form_Form', 'handle_post' ) );
		add_action( 'admin_post_carver_inquiry_form_submit', array( 'Carver_Inquiry_Form_Form', 'handle_post' ) );

		if ( is_admin() ) {
			Carver_Inquiry_Form_Admin::boot();
		}

		Carver_Inquiry_Form_Privacy::boot();
	}
}
