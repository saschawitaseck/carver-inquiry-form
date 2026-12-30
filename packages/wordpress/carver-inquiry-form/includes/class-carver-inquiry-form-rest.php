<?php
/**
 * REST routes for the inquiry form.
 *
 * @package Carver_Inquiry_Form
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Public REST endpoints used by the form script.
 */
class Carver_Inquiry_Form_Rest {

	/**
	 * Register routes.
	 */
	public static function register() {
		register_rest_route(
			'carver-inquiry-form/v1',
			'/availability',
			array(
				'methods'             => 'GET',
				'callback'            => array( __CLASS__, 'availability' ),
				'permission_callback' => '__return_true',
				'args'                => array(
					'date' => array(
						'required'          => true,
						'type'              => 'string',
						'sanitize_callback' => 'sanitize_text_field',
					),
				),
			)
		);

		register_rest_route(
			'carver-inquiry-form/v1',
			'/inquiries',
			array(
				'methods'             => 'POST',
				'callback'            => array( __CLASS__, 'create' ),
				'permission_callback' => '__return_true',
			)
		);
	}

	/**
	 * Return whether one date is unavailable. The full unavailable list is not exposed.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 */
	public static function availability( WP_REST_Request $request ) {
		$date     = (string) $request->get_param( 'date' );
		$settings = Carver_Inquiry_Form_Plugin::settings();
		$status   = carver_inquiry_form_date_status( $date, $settings['unavailable_dates'] );

		return new WP_REST_Response(
			array(
				'date'   => $date,
				'status' => $status,
			),
			'invalid' === $status ? 400 : 200
		);
	}

	/**
	 * Accept an inquiry from the form script.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 */
	public static function create( WP_REST_Request $request ) {
		$nonce = $request->get_header( 'X-Carver-Nonce' );
		if ( ! is_string( $nonce ) || ! wp_verify_nonce( $nonce, 'carver_inquiry_form_submit' ) ) {
			return new WP_REST_Response(
				array(
					'ok'      => false,
					'message' => __( 'The form expired. Reload the page and try again.', 'carver-inquiry-form' ),
				),
				403
			);
		}

		$params = $request->get_json_params();
		if ( ! is_array( $params ) ) {
			$params = array();
		}

		$input = array();
		foreach ( array( 'name', 'email', 'phone', 'service', 'preferred_date', 'party_size', 'budget', 'message', 'website' ) as $key ) {
			$input[ $key ] = isset( $params[ $key ] ) ? (string) $params[ $key ] : '';
		}
		$input['consent'] = ! empty( $params['consent'] ) ? '1' : '';
		$input['message'] = sanitize_textarea_field( $input['message'] );

		$result = Carver_Inquiry_Form_Form::process( $input );

		if ( ! empty( $result['spam'] ) ) {
			return new WP_REST_Response( array( 'ok' => true ), 200 );
		}

		if ( empty( $result['ok'] ) ) {
			return new WP_REST_Response(
				array(
					'ok'     => false,
					'errors' => $result['errors'],
				),
				400
			);
		}

		return new WP_REST_Response( array( 'ok' => true ), 201 );
	}
}
