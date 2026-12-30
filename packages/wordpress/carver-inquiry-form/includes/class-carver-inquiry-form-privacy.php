<?php
/**
 * Privacy tools for stored inquiries.
 *
 * @package Carver_Inquiry_Form
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Export, erase, and suggested privacy text.
 */
class Carver_Inquiry_Form_Privacy {

	/**
	 * Register privacy hooks.
	 */
	public static function boot() {
		add_action( 'admin_init', array( __CLASS__, 'policy' ) );
		add_filter( 'wp_privacy_personal_data_exporters', array( __CLASS__, 'register_exporter' ) );
		add_filter( 'wp_privacy_personal_data_erasers', array( __CLASS__, 'register_eraser' ) );
	}

	/**
	 * Suggested privacy policy paragraph.
	 */
	public static function policy() {
		if ( ! function_exists( 'wp_add_privacy_policy_content' ) ) {
			return;
		}

		$content = '<p>' . esc_html__( 'When a visitor sends the inquiry form, the site stores the name, email address, phone number, service wanted, preferred date, party size or quantity, budget, and message. The site owner receives the same details by email. If the site owner has turned on the optional Carver connection, those details are also sent to the Carver webhook URL saved in the plugin settings. Inquiries stay in WordPress until an administrator deletes them.', 'carver-inquiry-form' ) . '</p>';

		wp_add_privacy_policy_content( 'Carver Inquiry Form', wp_kses_post( $content ) );
	}

	/**
	 * Register the exporter.
	 *
	 * @param array $exporters Exporters.
	 * @return array
	 */
	public static function register_exporter( $exporters ) {
		$exporters['carver-inquiry-form'] = array(
			'exporter_friendly_name' => __( 'Inquiries', 'carver-inquiry-form' ),
			'callback'               => array( __CLASS__, 'export' ),
		);
		return $exporters;
	}

	/**
	 * Register the eraser.
	 *
	 * @param array $erasers Erasers.
	 * @return array
	 */
	public static function register_eraser( $erasers ) {
		$erasers['carver-inquiry-form'] = array(
			'eraser_friendly_name' => __( 'Inquiries', 'carver-inquiry-form' ),
			'callback'             => array( __CLASS__, 'erase' ),
		);
		return $erasers;
	}

	/**
	 * Export inquiries for an email address.
	 *
	 * @param string $email Email address.
	 * @param int    $page  Page number.
	 * @return array
	 */
	public static function export( $email, $page = 1 ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter.FoundAfterLastUsed -- Core passes the page number.
		unset( $page );
		$posts = self::find( $email );
		$items = array();

		foreach ( $posts as $post_id ) {
			$inquiry = Carver_Inquiry_Form_Store::get( $post_id );
			if ( ! is_array( $inquiry ) ) {
				continue;
			}

			$data = array();
			foreach ( array( 'name', 'email', 'phone', 'service', 'preferred_date', 'party_size', 'budget', 'message' ) as $key ) {
				$data[] = array(
					'name'  => $key,
					'value' => $inquiry[ $key ],
				);
			}

			$items[] = array(
				'group_id'    => 'carver-inquiry-form',
				'group_label' => __( 'Inquiries', 'carver-inquiry-form' ),
				'item_id'     => 'carver-inquiry-' . $post_id,
				'data'        => $data,
			);
		}

		return array(
			'data' => $items,
			'done' => true,
		);
	}

	/**
	 * Delete inquiries for an email address.
	 *
	 * @param string $email Email address.
	 * @param int    $page  Page number.
	 * @return array
	 */
	public static function erase( $email, $page = 1 ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter.FoundAfterLastUsed -- Core passes the page number.
		unset( $page );
		$posts   = self::find( $email );
		$removed = 0;

		foreach ( $posts as $post_id ) {
			if ( wp_delete_post( $post_id, true ) ) {
				++$removed;
			}
		}

		return array(
			'items_removed'  => $removed > 0,
			'items_retained' => false,
			'messages'       => array(),
			'done'           => true,
		);
	}

	/**
	 * Find inquiry IDs for an email address.
	 *
	 * @param string $email Email address.
	 * @return int[]
	 */
	private static function find( $email ) {
		$email = sanitize_email( $email );
		if ( ! is_email( $email ) ) {
			return array();
		}

		$query = new WP_Query(
			array(
				'post_type'      => Carver_Inquiry_Form_Store::POST_TYPE,
				'post_status'    => 'any',
				'posts_per_page' => 100,
				'fields'         => 'ids',
				'meta_key'       => '_carver_inquiry_form_email', // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key -- Privacy export looks up inquiries by the stored email.
				'meta_value'     => $email, // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_value -- Privacy export looks up inquiries by the stored email.
			)
		);

		return array_map( 'intval', $query->posts );
	}
}
