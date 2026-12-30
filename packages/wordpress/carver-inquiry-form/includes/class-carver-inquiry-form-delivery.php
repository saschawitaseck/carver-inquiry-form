<?php
/**
 * Email notice and optional Carver forward.
 *
 * @package Carver_Inquiry_Form
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Delivers a stored inquiry to the owner inbox and, when configured, to Carver.
 */
class Carver_Inquiry_Form_Delivery {

	/**
	 * Email the site owner. Failure does not undo the stored inquiry.
	 *
	 * @param array $inquiry Stored inquiry.
	 * @return bool
	 */
	public static function email_owner( array $inquiry ) {
		$settings = Carver_Inquiry_Form_Plugin::settings();
		$to       = $settings['notify_email'];

		if ( ! is_email( $to ) ) {
			$to = get_option( 'admin_email' );
		}

		$subject = sprintf(
			/* translators: 1: visitor name, 2: preferred date */
			__( 'Inquiry from %1$s for %2$s', 'carver-inquiry-form' ),
			$inquiry['name'],
			$inquiry['preferred_date']
		);

		$body = self::plain_summary( $inquiry );

		return wp_mail( $to, $subject, $body );
	}

	/**
	 * Forward the inquiry when the owner has saved a Carver webhook.
	 *
	 * The inquiry stays in WordPress if the request fails.
	 *
	 * @param int   $post_id Inquiry ID.
	 * @param array $inquiry Stored inquiry.
	 * @return string sent|failed|skipped
	 */
	public static function forward_to_carver( $post_id, array $inquiry ) {
		$settings = Carver_Inquiry_Form_Plugin::settings();
		$url      = $settings['carver_webhook_url'];

		if ( '' === $url || empty( $settings['carver_enabled'] ) ) {
			return 'skipped';
		}

		$payload = array(
			'source'        => 'wordpress',
			'name'          => $inquiry['name'],
			'email'         => $inquiry['email'],
			'phone'         => $inquiry['phone'],
			'service'       => $inquiry['service'],
			'preferredDate' => $inquiry['preferred_date'],
			'partySize'     => '' === $inquiry['party_size'] ? null : (int) $inquiry['party_size'],
			'budget'        => $inquiry['budget'],
			'message'       => $inquiry['message'],
			'dateStatus'    => $inquiry['date_status'],
			'siteUrl'       => home_url( '/' ),
		);

		$headers = array(
			'Content-Type' => 'application/json; charset=utf-8',
		);

		if ( '' !== $settings['carver_webhook_secret'] ) {
			$headers['Authorization'] = 'Bearer ' . $settings['carver_webhook_secret'];
		}

		$response = wp_remote_post(
			$url,
			array(
				'timeout' => 8,
				'headers' => $headers,
				'body'    => wp_json_encode( $payload ),
			)
		);

		$ok = ! is_wp_error( $response ) && (int) wp_remote_retrieve_response_code( $response ) >= 200 && (int) wp_remote_retrieve_response_code( $response ) < 300;

		Carver_Inquiry_Form_Store::set_carver_state( $post_id, $ok ? 'sent' : 'failed' );

		return $ok ? 'sent' : 'failed';
	}

	/**
	 * Plain-text summary used in the owner email.
	 *
	 * @param array $inquiry Stored inquiry.
	 * @return string
	 */
	public static function plain_summary( array $inquiry ) {
		$lines = array(
			sprintf( /* translators: %s: visitor name */ __( 'Name: %s', 'carver-inquiry-form' ), $inquiry['name'] ),
			sprintf( /* translators: %s: email address */ __( 'Email: %s', 'carver-inquiry-form' ), $inquiry['email'] ),
			sprintf( /* translators: %s: field value, or Not given */ __( 'Phone: %s', 'carver-inquiry-form' ), $inquiry['phone'] ? $inquiry['phone'] : __( 'Not given', 'carver-inquiry-form' ) ),
			sprintf( /* translators: %s: service wanted */ __( 'Service: %s', 'carver-inquiry-form' ), $inquiry['service'] ),
			sprintf( /* translators: %s: preferred date */ __( 'Date: %s', 'carver-inquiry-form' ), $inquiry['preferred_date'] ),
			sprintf( /* translators: %s: availability label */ __( 'Date status: %s', 'carver-inquiry-form' ), $inquiry['date_status'] ),
			sprintf( /* translators: %s: field value, or Not given */ __( 'Party size or quantity: %s', 'carver-inquiry-form' ), $inquiry['party_size'] ? $inquiry['party_size'] : __( 'Not given', 'carver-inquiry-form' ) ),
			sprintf( /* translators: %s: field value, or Not given */ __( 'Budget: %s', 'carver-inquiry-form' ), $inquiry['budget'] ? $inquiry['budget'] : __( 'Not given', 'carver-inquiry-form' ) ),
			'',
			$inquiry['message'] ? $inquiry['message'] : __( 'No message.', 'carver-inquiry-form' ),
		);

		return implode( "\n", $lines );
	}
}
