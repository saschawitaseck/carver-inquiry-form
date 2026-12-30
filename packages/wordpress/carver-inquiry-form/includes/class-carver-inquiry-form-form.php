<?php
/**
 * Public inquiry form.
 *
 * @package Carver_Inquiry_Form
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Renders the form and accepts no-JavaScript submissions.
 */
class Carver_Inquiry_Form_Form {

	/**
	 * Register the block, shortcode, and assets.
	 */
	public static function register() {
		register_block_type( CARVER_INQUIRY_FORM_DIR . 'blocks/inquiry-form' );
		add_shortcode( 'carver_inquiry_form', array( __CLASS__, 'shortcode' ) );
		add_action( 'wp_enqueue_scripts', array( __CLASS__, 'register_assets' ) );
	}

	/**
	 * Register front-end assets. They load only when the form is on the page.
	 */
	public static function register_assets() {
		wp_register_style(
			'carver-inquiry-form-form',
			CARVER_INQUIRY_FORM_URL . 'assets/css/form.css',
			array(),
			CARVER_INQUIRY_FORM_VERSION
		);

		wp_register_script(
			'carver-inquiry-form-form',
			CARVER_INQUIRY_FORM_URL . 'assets/js/form.js',
			array(),
			CARVER_INQUIRY_FORM_VERSION,
			true
		);
	}

	/**
	 * Shortcode callback.
	 *
	 * @return string
	 */
	public static function shortcode() {
		return self::render();
	}

	/**
	 * Render the inquiry form.
	 *
	 * @return string
	 */
	public static function render() {
		wp_enqueue_style( 'carver-inquiry-form-form' );
		wp_enqueue_script( 'carver-inquiry-form-form' );

		$settings   = Carver_Inquiry_Form_Plugin::settings();
		$date_label = Carver_Inquiry_Form_Plugin::date_label( $settings );
		$success    = $settings['success_message'];
		if ( '' === $success ) {
			$success = __( 'Thank you. Your inquiry has been received and the business will reply by email.', 'carver-inquiry-form' );
		}

		$config = array(
			'restUrl'          => esc_url_raw( wp_make_link_relative( rest_url( 'carver-inquiry-form/v1' ) ) ),
			'nonce'            => wp_create_nonce( 'carver_inquiry_form_submit' ),
			'successMessage'   => $success,
			'availableLabel'   => __( 'This date is available.', 'carver-inquiry-form' ),
			'unavailableLabel' => __( 'This date is unavailable. You can still send the inquiry and the business will reply.', 'carver-inquiry-form' ),
			'invalidDate'      => __( 'Enter a valid date.', 'carver-inquiry-form' ),
			'genericError'     => __( 'The inquiry could not be sent. Check the highlighted fields and try again.', 'carver-inquiry-form' ),
		);

		$notice = self::redirect_notice();

		ob_start();
		?>
		<div class="carver-inquiry-form" data-carver-inquiry-form data-carver-config="<?php echo esc_attr( wp_json_encode( $config ) ); ?>">
			<?php echo $notice; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Notice HTML is built with escaped strings in redirect_notice(). ?>
			<form class="carver-inquiry-form__form" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" novalidate>
				<input type="hidden" name="action" value="carver_inquiry_form_submit" />
				<?php wp_nonce_field( 'carver_inquiry_form_submit', 'carver_inquiry_form_nonce' ); ?>
				<input type="hidden" name="_carver_redirect" value="<?php echo esc_url( self::current_url() ); ?>" />

				<p class="carver-inquiry-form__hp" aria-hidden="true">
					<label for="carver-inquiry-form-website"><?php esc_html_e( 'Website', 'carver-inquiry-form' ); ?></label>
					<input type="text" name="website" id="carver-inquiry-form-website" value="" tabindex="-1" autocomplete="off" />
				</p>

				<p class="carver-inquiry-form__field">
					<label for="carver-inquiry-form-name"><?php esc_html_e( 'Your name', 'carver-inquiry-form' ); ?></label>
					<input type="text" name="name" id="carver-inquiry-form-name" required maxlength="80" autocomplete="name" />
				</p>

				<p class="carver-inquiry-form__field">
					<label for="carver-inquiry-form-email"><?php esc_html_e( 'Email', 'carver-inquiry-form' ); ?></label>
					<input type="email" name="email" id="carver-inquiry-form-email" required maxlength="120" autocomplete="email" />
				</p>

				<?php if ( ! empty( $settings['show_phone'] ) ) : ?>
				<p class="carver-inquiry-form__field">
					<label for="carver-inquiry-form-phone"><?php esc_html_e( 'Phone (optional)', 'carver-inquiry-form' ); ?></label>
					<input type="tel" name="phone" id="carver-inquiry-form-phone" maxlength="30" autocomplete="tel" />
				</p>
				<?php endif; ?>

				<p class="carver-inquiry-form__field">
					<label for="carver-inquiry-form-service"><?php esc_html_e( 'Service wanted', 'carver-inquiry-form' ); ?></label>
					<input type="text" name="service" id="carver-inquiry-form-service" required maxlength="120" />
				</p>

				<p class="carver-inquiry-form__field">
					<label for="carver-inquiry-form-date"><?php echo esc_html( $date_label ); ?></label>
					<input type="date" name="preferred_date" id="carver-inquiry-form-date" required />
					<span class="carver-inquiry-form__availability" data-carver-availability role="status"></span>
				</p>

				<?php if ( ! empty( $settings['show_party_size'] ) ) : ?>
				<p class="carver-inquiry-form__field">
					<label for="carver-inquiry-form-party"><?php esc_html_e( 'Party size or quantity (optional)', 'carver-inquiry-form' ); ?></label>
					<input type="number" name="party_size" id="carver-inquiry-form-party" min="1" max="2000" inputmode="numeric" />
				</p>
				<?php endif; ?>

				<?php if ( ! empty( $settings['show_budget'] ) ) : ?>
				<p class="carver-inquiry-form__field">
					<label for="carver-inquiry-form-budget"><?php esc_html_e( 'Budget (optional)', 'carver-inquiry-form' ); ?></label>
					<input type="text" name="budget" id="carver-inquiry-form-budget" maxlength="40" />
				</p>
				<?php endif; ?>

				<?php if ( ! empty( $settings['show_message'] ) ) : ?>
				<p class="carver-inquiry-form__field">
					<label for="carver-inquiry-form-message"><?php esc_html_e( 'Message (optional)', 'carver-inquiry-form' ); ?></label>
					<textarea name="message" id="carver-inquiry-form-message" rows="4" maxlength="2000"></textarea>
				</p>
				<?php endif; ?>

				<p class="carver-inquiry-form__field carver-inquiry-form__consent">
					<label>
						<input type="checkbox" name="consent" value="1" required />
						<?php esc_html_e( 'I agree that this business may use these details to reply to this inquiry.', 'carver-inquiry-form' ); ?>
					</label>
				</p>

				<p class="carver-inquiry-form__actions">
					<button type="submit"><?php esc_html_e( 'Send inquiry', 'carver-inquiry-form' ); ?></button>
				</p>

				<p class="carver-inquiry-form__status" data-carver-status role="status" aria-live="polite"></p>
			</form>
		</div>
		<?php
		return (string) ob_get_clean();
	}

	/**
	 * Handle a classic form post and redirect back to the page.
	 */
	public static function handle_post() {
		$redirect = isset( $_POST['_carver_redirect'] ) ? esc_url_raw( wp_unslash( $_POST['_carver_redirect'] ) ) : home_url( '/' );
		$redirect = wp_validate_redirect( $redirect, home_url( '/' ) );

		$nonce = isset( $_POST['carver_inquiry_form_nonce'] ) ? sanitize_text_field( wp_unslash( $_POST['carver_inquiry_form_nonce'] ) ) : '';
		if ( ! wp_verify_nonce( $nonce, 'carver_inquiry_form_submit' ) ) {
			wp_safe_redirect( add_query_arg( 'carver_inquiry', 'error', $redirect ) );
			exit;
		}

		$result = self::process( self::posted_fields() );

		if ( ! empty( $result['spam'] ) ) {
			wp_safe_redirect( add_query_arg( 'carver_inquiry', 'sent', $redirect ) );
			exit;
		}

		$flag = ! empty( $result['ok'] ) ? 'sent' : 'error';
		wp_safe_redirect( add_query_arg( 'carver_inquiry', $flag, $redirect ) );
		exit;
	}

	/**
	 * Validate, store, email, and optionally forward one inquiry.
	 *
	 * @param array $input Raw fields.
	 * @return array{ok:bool,spam:bool,errors:array<string,string>,id:int}
	 */
	public static function process( array $input ) {
		if ( self::is_rate_limited() ) {
			return array(
				'ok'     => false,
				'spam'   => false,
				'errors' => array( 'form' => 'rate' ),
				'id'     => 0,
			);
		}

		$settings = Carver_Inquiry_Form_Plugin::settings();
		$input    = self::drop_hidden_fields( $input, $settings );
		$today    = wp_date( 'Y-m-d' );
		$result   = carver_inquiry_form_validate_submission( $input, $today );

		if ( ! empty( $result['spam'] ) ) {
			return array(
				'ok'     => false,
				'spam'   => true,
				'errors' => array(),
				'id'     => 0,
			);
		}

		if ( empty( $result['ok'] ) ) {
			return array(
				'ok'     => false,
				'spam'   => false,
				'errors' => $result['errors'],
				'id'     => 0,
			);
		}

		$status  = carver_inquiry_form_date_status( $result['data']['preferred_date'], $settings['unavailable_dates'] );
		$post_id = Carver_Inquiry_Form_Store::save( $result['data'], $status );

		if ( is_wp_error( $post_id ) ) {
			return array(
				'ok'     => false,
				'spam'   => false,
				'errors' => array( 'form' => 'save' ),
				'id'     => 0,
			);
		}

		$inquiry = Carver_Inquiry_Form_Store::get( $post_id );
		if ( is_array( $inquiry ) ) {
			Carver_Inquiry_Form_Delivery::email_owner( $inquiry );
			Carver_Inquiry_Form_Delivery::forward_to_carver( $post_id, $inquiry );
		}

		self::record_attempt();

		return array(
			'ok'     => true,
			'spam'   => false,
			'errors' => array(),
			'id'     => (int) $post_id,
		);
	}

	/**
	 * Collect posted fields without iterating the whole request.
	 *
	 * @return array<string,string>
	 */
	public static function posted_fields() {
		$nonce = isset( $_POST['carver_inquiry_form_nonce'] ) ? sanitize_text_field( wp_unslash( $_POST['carver_inquiry_form_nonce'] ) ) : '';
		if ( ! wp_verify_nonce( $nonce, 'carver_inquiry_form_submit' ) ) {
			return array();
		}

		$keys   = array( 'name', 'email', 'phone', 'service', 'preferred_date', 'party_size', 'budget', 'message', 'consent', 'website' );
		$fields = array();

		foreach ( $keys as $key ) {
			if ( ! isset( $_POST[ $key ] ) ) {
				$fields[ $key ] = '';
				continue;
			}
			$fields[ $key ] = sanitize_text_field( wp_unslash( $_POST[ $key ] ) );
		}

		if ( isset( $_POST['message'] ) ) {
			$fields['message'] = sanitize_textarea_field( wp_unslash( $_POST['message'] ) );
		}

		return $fields;
	}

	/**
	 * Ignore optional fields the owner has hidden.
	 *
	 * @param array               $input    Raw fields.
	 * @param array<string,mixed> $settings Plugin settings.
	 * @return array
	 */
	private static function drop_hidden_fields( array $input, array $settings ) {
		if ( empty( $settings['show_phone'] ) ) {
			$input['phone'] = '';
		}
		if ( empty( $settings['show_party_size'] ) ) {
			$input['party_size'] = '';
		}
		if ( empty( $settings['show_budget'] ) ) {
			$input['budget'] = '';
		}
		if ( empty( $settings['show_message'] ) ) {
			$input['message'] = '';
		}

		return $input;
	}

	/**
	 * Notice shown after a no-JavaScript redirect.
	 *
	 * @return string
	 */
	private static function redirect_notice() {
		if ( ! isset( $_GET['carver_inquiry'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- Public status flag, not a privileged action.
			return '';
		}

		$flag = sanitize_key( wp_unslash( $_GET['carver_inquiry'] ) ); // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- Public status flag, not a privileged action.

		if ( 'sent' === $flag ) {
			$settings = Carver_Inquiry_Form_Plugin::settings();
			$message  = $settings['success_message'] ? $settings['success_message'] : __( 'Thank you. Your inquiry has been received and the business will reply by email.', 'carver-inquiry-form' );
			return '<p class="carver-inquiry-form__notice" role="status">' . esc_html( $message ) . '</p>';
		}

		if ( 'error' === $flag ) {
			return '<p class="carver-inquiry-form__notice carver-inquiry-form__notice--error" role="alert">' . esc_html__( 'The inquiry could not be sent. Check the fields and try again.', 'carver-inquiry-form' ) . '</p>';
		}

		return '';
	}

	/**
	 * Current page URL for the no-JavaScript redirect.
	 *
	 * @return string
	 */
	private static function current_url() {
		$uri = isset( $_SERVER['REQUEST_URI'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REQUEST_URI'] ) ) : '/';
		return home_url( $uri );
	}

	/**
	 * Limit submissions from one visitor. The address is stored only as a hash.
	 *
	 * @return bool
	 */
	private static function is_rate_limited() {
		$key   = self::rate_key();
		$count = (int) get_transient( $key );
		return $count >= 5;
	}

	/**
	 * Count a successful submission toward the rate limit.
	 */
	private static function record_attempt() {
		$key   = self::rate_key();
		$count = (int) get_transient( $key );
		set_transient( $key, $count + 1, 10 * MINUTE_IN_SECONDS );
	}

	/**
	 * Transient key derived from a hashed visitor address.
	 *
	 * @return string
	 */
	private static function rate_key() {
		$ip = isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : '';
		return 'carver_if_' . wp_hash( $ip );
	}
}
