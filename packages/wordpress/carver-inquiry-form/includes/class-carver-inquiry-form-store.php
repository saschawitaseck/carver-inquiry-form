<?php
/**
 * Inquiry storage.
 *
 * @package Carver_Inquiry_Form
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Saves inquiries as a private post type.
 */
class Carver_Inquiry_Form_Store {

	const POST_TYPE = 'carver_inquiry';

	/**
	 * Register the inquiry post type.
	 */
	public static function register_post_type() {
		register_post_type(
			self::POST_TYPE,
			array(
				'labels'              => array(
					'name'          => __( 'Inquiries', 'carver-inquiry-form' ),
					'singular_name' => __( 'Inquiry', 'carver-inquiry-form' ),
				),
				'public'              => false,
				'show_ui'             => true,
				'show_in_menu'        => true,
				'menu_icon'           => 'dashicons-email-alt',
				'capability_type'     => 'post',
				'map_meta_cap'        => true,
				'supports'            => array( 'title' ),
				'exclude_from_search' => true,
				'publicly_queryable'  => false,
				'has_archive'         => false,
				'rewrite'             => false,
			)
		);
	}

	/**
	 * Persist a validated inquiry.
	 *
	 * @param array  $data   Validated inquiry.
	 * @param string $status Date status at submission time.
	 * @return int|WP_Error Post ID or error.
	 */
	public static function save( array $data, $status ) {
		$post_id = wp_insert_post(
			array(
				'post_type'   => self::POST_TYPE,
				'post_status' => 'publish',
				'post_title'  => sprintf(
					/* translators: 1: visitor name, 2: preferred date */
					__( '%1$s — %2$s', 'carver-inquiry-form' ),
					$data['name'],
					$data['preferred_date']
				),
			),
			true
		);

		if ( is_wp_error( $post_id ) ) {
			return $post_id;
		}

		$fields = array(
			'name'           => $data['name'],
			'email'          => $data['email'],
			'phone'          => $data['phone'],
			'service'        => $data['service'],
			'preferred_date' => $data['preferred_date'],
			'party_size'     => (string) $data['party_size'],
			'budget'         => $data['budget'],
			'message'        => $data['message'],
			'date_status'    => $status,
			'carver_state'   => 'not_sent',
		);

		foreach ( $fields as $key => $value ) {
			update_post_meta( $post_id, '_carver_inquiry_form_' . $key, $value );
		}

		return (int) $post_id;
	}

	/**
	 * Read one inquiry as an associative array.
	 *
	 * @param int $post_id Inquiry ID.
	 * @return array<string,string>|null
	 */
	public static function get( $post_id ) {
		$post = get_post( $post_id );
		if ( ! $post || self::POST_TYPE !== $post->post_type ) {
			return null;
		}

		$keys = array( 'name', 'email', 'phone', 'service', 'preferred_date', 'party_size', 'budget', 'message', 'date_status', 'carver_state' );
		$row  = array( 'id' => (string) $post_id );

		foreach ( $keys as $key ) {
			$row[ $key ] = (string) get_post_meta( $post_id, '_carver_inquiry_form_' . $key, true );
		}

		return $row;
	}

	/**
	 * Record the outcome of a Carver forward.
	 *
	 * @param int    $post_id Inquiry ID.
	 * @param string $state   sent|failed|not_sent.
	 */
	public static function set_carver_state( $post_id, $state ) {
		update_post_meta( $post_id, '_carver_inquiry_form_carver_state', $state );
	}
}
