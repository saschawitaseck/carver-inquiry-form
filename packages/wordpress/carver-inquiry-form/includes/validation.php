<?php
/**
 * Pure validation helpers. These functions do not call WordPress APIs.
 *
 * @package Carver_Inquiry_Form
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Normalize and validate a public inquiry submission.
 *
 * Optional fields may be left blank. A party size or quantity is checked only when the visitor enters one.
 *
 * @param array  $input Raw field values.
 * @param string $today Current date in Y-m-d, in the site timezone.
 * @return array{ok:bool,errors:array<string,string>,data:array<string,mixed>,spam:bool}
 */
function carver_inquiry_form_validate_submission( array $input, $today ) {
	$errors = array();
	$data   = array();

	$honeypot = isset( $input['website'] ) ? trim( (string) $input['website'] ) : '';
	if ( '' !== $honeypot ) {
		return array(
			'ok'     => false,
			'errors' => array( 'form' => 'spam' ),
			'data'   => array(),
			'spam'   => true,
		);
	}

	$name = isset( $input['name'] ) ? carver_inquiry_form_clean_text( $input['name'] ) : '';
	if ( strlen( $name ) < 2 || strlen( $name ) > 80 ) {
		$errors['name'] = 'name';
	}
	$data['name'] = $name;

	$email = isset( $input['email'] ) ? strtolower( trim( (string) $input['email'] ) ) : '';
	if ( ! carver_inquiry_form_is_email( $email ) ) {
		$errors['email'] = 'email';
	}
	$data['email'] = $email;

	$phone = isset( $input['phone'] ) ? carver_inquiry_form_clean_text( $input['phone'] ) : '';
	if ( '' !== $phone && ! preg_match( '/^[0-9+().\\-\\s]{7,30}$/', $phone ) ) {
		$errors['phone'] = 'phone';
	}
	$data['phone'] = $phone;

	$service = isset( $input['service'] ) ? carver_inquiry_form_clean_text( $input['service'] ) : '';
	if ( strlen( $service ) < 2 || strlen( $service ) > 120 ) {
		$errors['service'] = 'service';
	}
	$data['service'] = $service;

	$date = isset( $input['preferred_date'] ) ? trim( (string) $input['preferred_date'] ) : '';
	if ( ! carver_inquiry_form_is_date( $date ) ) {
		$errors['preferred_date'] = 'preferred_date';
	} elseif ( $date < $today ) {
		$errors['preferred_date'] = 'preferred_date_past';
	}
	$data['preferred_date'] = $date;

	$party_raw = isset( $input['party_size'] ) ? trim( (string) $input['party_size'] ) : '';
	if ( '' === $party_raw ) {
		$data['party_size'] = '';
	} elseif ( ! preg_match( '/^[0-9]{1,4}$/', $party_raw ) ) {
		$errors['party_size'] = 'party_size';
		$data['party_size']   = '';
	} else {
		$party = (int) $party_raw;
		if ( $party < 1 || $party > 2000 ) {
			$errors['party_size'] = 'party_size';
		}
		$data['party_size'] = (string) $party;
	}

	$budget = isset( $input['budget'] ) ? carver_inquiry_form_clean_text( $input['budget'] ) : '';
	if ( strlen( $budget ) > 40 ) {
		$errors['budget'] = 'budget';
	}
	$data['budget'] = $budget;

	$message = isset( $input['message'] ) ? carver_inquiry_form_clean_textarea( $input['message'] ) : '';
	if ( strlen( $message ) > 2000 ) {
		$errors['message'] = 'message';
	}
	$data['message'] = $message;

	$consent = ! empty( $input['consent'] );
	if ( ! $consent ) {
		$errors['consent'] = 'consent';
	}
	$data['consent'] = $consent;

	return array(
		'ok'     => empty( $errors ),
		'errors' => $errors,
		'data'   => $data,
		'spam'   => false,
	);
}

/**
 * Return whether a date is marked unavailable.
 *
 * @param string   $date        Date in Y-m-d.
 * @param string[] $unavailable Unavailable dates in Y-m-d.
 * @return string available|unavailable|invalid
 */
function carver_inquiry_form_date_status( $date, array $unavailable ) {
	if ( ! carver_inquiry_form_is_date( $date ) ) {
		return 'invalid';
	}

	$normalized = array();
	foreach ( $unavailable as $unavailable_date ) {
		$unavailable_date = trim( (string) $unavailable_date );
		if ( carver_inquiry_form_is_date( $unavailable_date ) ) {
			$normalized[] = $unavailable_date;
		}
	}

	return in_array( $date, $normalized, true ) ? 'unavailable' : 'available';
}

/**
 * Parse a textarea of dates into a unique sorted list of Y-m-d values.
 *
 * @param string $raw Raw textarea content.
 * @return string[]
 */
function carver_inquiry_form_parse_unavailable_dates( $raw ) {
	$lines = preg_split( '/\r\n|\r|\n/', (string) $raw );
	$dates = array();
	$lines = is_array( $lines ) ? $lines : array();

	foreach ( $lines as $line ) {
		$line = trim( $line );
		if ( carver_inquiry_form_is_date( $line ) ) {
			$dates[] = $line;
		}
	}

	$dates = array_values( array_unique( $dates ) );
	sort( $dates );

	return $dates;
}

/**
 * Keep a short date-field label, or fall back to the default.
 *
 * @param string $label Raw label.
 * @return string
 */
function carver_inquiry_form_date_label( $label ) {
	$label = carver_inquiry_form_clean_text( $label );
	if ( strlen( $label ) < 2 || strlen( $label ) > 40 ) {
		return '';
	}

	return $label;
}

/**
 * Validate an optional HTTPS webhook URL.
 *
 * @param string $url URL to check. Empty is allowed.
 * @return bool
 */
function carver_inquiry_form_is_https_url( $url ) {
	$url = trim( (string) $url );
	if ( '' === $url ) {
		return true;
	}

	if ( strlen( $url ) > 300 ) {
		return false;
	}

	if ( ! preg_match( '#^https://#i', $url ) ) {
		return false;
	}

	$parts = parse_url( $url ); // phpcs:ignore WordPress.WP.AlternativeFunctions.parse_url_parse_url -- Pure helper, no WordPress dependency.
	if ( ! is_array( $parts ) || empty( $parts['host'] ) ) {
		return false;
	}

	if ( isset( $parts['user'] ) || isset( $parts['pass'] ) ) {
		return false;
	}

	$host = strtolower( $parts['host'] );
	if ( 'localhost' === $host || preg_match( '/^\d+\.\d+\.\d+\.\d+$/', $host ) ) {
		return false;
	}

	return (bool) preg_match( '/^[a-z0-9.-]+\.[a-z]{2,}$/', $host );
}

/**
 * Collapse internal whitespace and strip tags from a single-line field.
 *
 * @param mixed $value Raw value.
 * @return string
 */
function carver_inquiry_form_clean_text( $value ) {
	$value = trim( carver_inquiry_form_strip_tags( (string) $value ) );
	$value = preg_replace( '/\s+/', ' ', $value );
	return is_string( $value ) ? $value : '';
}

/**
 * Strip tags from a multi-line field and normalize newlines.
 *
 * @param mixed $value Raw value.
 * @return string
 */
function carver_inquiry_form_clean_textarea( $value ) {
	$value = str_replace( array( "\r\n", "\r" ), "\n", (string) $value );
	$value = carver_inquiry_form_strip_tags( $value );
	return trim( $value );
}

/**
 * Strip tags without requiring WordPress, so unit tests can load this file alone.
 *
 * @param string $value Raw value.
 * @return string
 */
function carver_inquiry_form_strip_tags( $value ) {
	if ( function_exists( 'wp_strip_all_tags' ) ) {
		return wp_strip_all_tags( $value );
	}

	return trim( strip_tags( $value ) ); // phpcs:ignore WordPress.WP.AlternativeFunctions.strip_tags_strip_tags -- Fallback used only outside WordPress.
}

/**
 * Check a calendar date in Y-m-d form.
 *
 * @param string $date Date string.
 * @return bool
 */
function carver_inquiry_form_is_date( $date ) {
	if ( ! preg_match( '/^(\d{4})-(\d{2})-(\d{2})$/', (string) $date, $matches ) ) {
		return false;
	}

	return checkdate( (int) $matches[2], (int) $matches[3], (int) $matches[1] );
}

/**
 * Check an email address without requiring WordPress.
 *
 * @param string $email Email address.
 * @return bool
 */
function carver_inquiry_form_is_email( $email ) {
	if ( function_exists( 'is_email' ) ) {
		return (bool) is_email( $email );
	}

	return (bool) filter_var( $email, FILTER_VALIDATE_EMAIL );
}
