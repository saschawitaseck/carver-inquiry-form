<?php
/**
 * Validation tests.
 *
 * @package Carver_Inquiry_Form
 */

use PHPUnit\Framework\TestCase;

/**
 * Covers inquiry validation, unavailable dates, and webhook URLs.
 */
class ValidationTest extends TestCase {

	/**
	 * A complete valid submission.
	 *
	 * @return array<string,string>
	 */
	private function valid_input() {
		return array(
			'name'           => 'Lena Ortiz',
			'email'          => 'lena.ortiz@example.com',
			'phone'          => '503-555-0148',
			'service'        => 'Haircut and color',
			'preferred_date' => '2027-04-18',
			'party_size'     => '',
			'budget'         => '180',
			'message'        => 'I would like an afternoon appointment at Willow and Comb in Maplewood.',
			'consent'        => '1',
			'website'        => '',
		);
	}

	/**
	 * Accepts a complete inquiry, including a blank optional party size.
	 */
	public function test_accepts_a_complete_inquiry() {
		$result = carver_inquiry_form_validate_submission( $this->valid_input(), '2026-12-30' );

		$this->assertTrue( $result['ok'] );
		$this->assertSame( 'Lena Ortiz', $result['data']['name'] );
		$this->assertSame( 'Haircut and color', $result['data']['service'] );
		$this->assertSame( '', $result['data']['party_size'] );
		$this->assertSame( 'lena.ortiz@example.com', $result['data']['email'] );
	}

	/**
	 * Accepts a party size when the visitor enters one.
	 */
	public function test_accepts_an_optional_party_size() {
		$input               = $this->valid_input();
		$input['name']       = 'Maya Chen';
		$input['service']    = 'Hall rental';
		$input['party_size'] = '110';

		$result = carver_inquiry_form_validate_submission( $input, '2026-12-30' );

		$this->assertTrue( $result['ok'] );
		$this->assertSame( '110', $result['data']['party_size'] );
	}

	/**
	 * Rejects a past date, a bad email, a missing service, and a missing consent box.
	 */
	public function test_rejects_invalid_fields() {
		$input                   = $this->valid_input();
		$input['email']          = 'not-an-email';
		$input['preferred_date'] = '2026-01-01';
		$input['service']        = '';
		$input['consent']        = '';
		$input['party_size']     = '0';

		$result = carver_inquiry_form_validate_submission( $input, '2026-12-30' );

		$this->assertFalse( $result['ok'] );
		$this->assertArrayHasKey( 'email', $result['errors'] );
		$this->assertSame( 'preferred_date_past', $result['errors']['preferred_date'] );
		$this->assertArrayHasKey( 'service', $result['errors'] );
		$this->assertArrayHasKey( 'consent', $result['errors'] );
		$this->assertArrayHasKey( 'party_size', $result['errors'] );
	}

	/**
	 * Treats a filled honeypot as spam without field errors.
	 */
	public function test_honeypot_is_spam() {
		$input            = $this->valid_input();
		$input['website'] = 'https://spam.example';

		$result = carver_inquiry_form_validate_submission( $input, '2026-12-30' );

		$this->assertFalse( $result['ok'] );
		$this->assertTrue( $result['spam'] );
	}

	/**
	 * Unavailable-date lookup ignores malformed lines.
	 */
	public function test_unavailable_date_status() {
		$unavailable = carver_inquiry_form_parse_unavailable_dates( "2027-04-20\nnot-a-date\n2027-04-20\n2027-06-12\n" );

		$this->assertSame( array( '2027-04-20', '2027-06-12' ), $unavailable );
		$this->assertSame( 'unavailable', carver_inquiry_form_date_status( '2027-04-20', $unavailable ) );
		$this->assertSame( 'available', carver_inquiry_form_date_status( '2027-04-21', $unavailable ) );
		$this->assertSame( 'invalid', carver_inquiry_form_date_status( 'April 20', $unavailable ) );
	}

	/**
	 * A date label is kept only when it is a short plain string.
	 */
	public function test_date_label() {
		$this->assertSame( 'Appointment date', carver_inquiry_form_date_label( ' Appointment date ' ) );
		$this->assertSame( '', carver_inquiry_form_date_label( 'A' ) );
		$this->assertSame( '', carver_inquiry_form_date_label( str_repeat( 'Date ', 12 ) ) );
	}

	/**
	 * Webhook URLs must be public HTTPS hosts.
	 */
	public function test_https_webhook_rules() {
		$this->assertTrue( carver_inquiry_form_is_https_url( '' ) );
		$this->assertTrue( carver_inquiry_form_is_https_url( 'https://hooks.example.com/carver/inquiries' ) );
		$this->assertFalse( carver_inquiry_form_is_https_url( 'http://hooks.example.com/carver' ) );
		$this->assertFalse( carver_inquiry_form_is_https_url( 'https://localhost/inquiries' ) );
		$this->assertFalse( carver_inquiry_form_is_https_url( 'https://127.0.0.1/inquiries' ) );
		$this->assertFalse( carver_inquiry_form_is_https_url( 'https://user:pass@hooks.example.com/inquiries' ) );
	}
}
