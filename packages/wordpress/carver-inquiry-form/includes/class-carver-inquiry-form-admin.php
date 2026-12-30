<?php
/**
 * Settings and inquiry list columns.
 *
 * @package Carver_Inquiry_Form
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Admin screens for the site owner.
 */
class Carver_Inquiry_Form_Admin {

	/**
	 * Register admin hooks.
	 */
	public static function boot() {
		add_action( 'admin_menu', array( __CLASS__, 'menu' ) );
		add_action( 'admin_init', array( __CLASS__, 'register_settings' ) );
		add_filter( 'manage_carver_inquiry_posts_columns', array( __CLASS__, 'columns' ) );
		add_action( 'manage_carver_inquiry_posts_custom_column', array( __CLASS__, 'column' ), 10, 2 );
		add_action( 'add_meta_boxes', array( __CLASS__, 'meta_box' ) );
	}

	/**
	 * Add the settings page.
	 */
	public static function menu() {
		add_options_page(
			__( 'Inquiry Form', 'carver-inquiry-form' ),
			__( 'Inquiry Form', 'carver-inquiry-form' ),
			'manage_options',
			'carver-inquiry-form',
			array( __CLASS__, 'render_settings' )
		);
	}

	/**
	 * Register the settings array.
	 */
	public static function register_settings() {
		register_setting(
			'carver_inquiry_form',
			'carver_inquiry_form_settings',
			array(
				'type'              => 'array',
				'sanitize_callback' => array( __CLASS__, 'sanitize' ),
				'default'           => Carver_Inquiry_Form_Plugin::default_settings(),
			)
		);
	}

	/**
	 * Sanitize settings on save.
	 *
	 * @param mixed $input Raw settings.
	 * @return array<string,mixed>
	 */
	public static function sanitize( $input ) {
		$current = Carver_Inquiry_Form_Plugin::settings();
		$input   = is_array( $input ) ? $input : array();
		$clean   = Carver_Inquiry_Form_Plugin::default_settings();

		$email                 = isset( $input['notify_email'] ) ? sanitize_email( $input['notify_email'] ) : '';
		$clean['notify_email'] = is_email( $email ) ? $email : '';

		$dates                      = isset( $input['unavailable_dates_text'] ) ? sanitize_textarea_field( $input['unavailable_dates_text'] ) : '';
		$clean['unavailable_dates'] = carver_inquiry_form_parse_unavailable_dates( $dates );
		$clean['date_label']        = isset( $input['date_label'] ) ? carver_inquiry_form_date_label( sanitize_text_field( $input['date_label'] ) ) : '';
		$clean['show_phone']        = ! empty( $input['show_phone'] );
		$clean['show_party_size']   = ! empty( $input['show_party_size'] );
		$clean['show_budget']       = ! empty( $input['show_budget'] );
		$clean['show_message']      = ! empty( $input['show_message'] );
		$clean['success_message']   = isset( $input['success_message'] ) ? sanitize_text_field( $input['success_message'] ) : '';

		$url = isset( $input['carver_webhook_url'] ) ? esc_url_raw( trim( $input['carver_webhook_url'] ) ) : '';
		if ( '' !== $url && ! carver_inquiry_form_is_https_url( $url ) ) {
			add_settings_error(
				'carver_inquiry_form_settings',
				'carver_webhook_url',
				__( 'The Carver webhook must be a public HTTPS URL. The previous value was kept.', 'carver-inquiry-form' )
			);
			$url = $current['carver_webhook_url'];
		}
		$clean['carver_webhook_url'] = $url;

		$clean['carver_enabled'] = ! empty( $input['carver_enabled'] ) && '' !== $clean['carver_webhook_url'];

		$secret = isset( $input['carver_webhook_secret'] ) ? sanitize_text_field( $input['carver_webhook_secret'] ) : '';
		if ( '' === $secret && ! empty( $input['carver_secret_unchanged'] ) ) {
			$secret = $current['carver_webhook_secret'];
		}
		if ( ! empty( $input['carver_clear_secret'] ) ) {
			$secret = '';
		}
		$clean['carver_webhook_secret'] = $secret;

		return $clean;
	}

	/**
	 * Render the settings page.
	 */
	public static function render_settings() {
		if ( ! current_user_can( 'manage_options' ) ) {
			return;
		}

		$settings = Carver_Inquiry_Form_Plugin::settings();
		$dates    = implode( "\n", $settings['unavailable_dates'] );
		?>
		<div class="wrap">
			<h1><?php esc_html_e( 'Inquiry Form', 'carver-inquiry-form' ); ?></h1>
			<p><?php esc_html_e( 'Add the Inquiry Form block to a page, or paste the shortcode [carver_inquiry_form]. Inquiries are stored under Inquiries and emailed to the address below. A Carver connection is optional.', 'carver-inquiry-form' ); ?></p>
			<form method="post" action="options.php">
				<?php settings_fields( 'carver_inquiry_form' ); ?>
				<table class="form-table" role="presentation">
					<tr>
						<th scope="row"><label for="carver-notify-email"><?php esc_html_e( 'Notification email', 'carver-inquiry-form' ); ?></label></th>
						<td>
							<input class="regular-text" type="email" id="carver-notify-email" name="carver_inquiry_form_settings[notify_email]" value="<?php echo esc_attr( $settings['notify_email'] ); ?>" />
							<p class="description"><?php esc_html_e( 'Leave blank to use the site admin email.', 'carver-inquiry-form' ); ?></p>
						</td>
					</tr>
					<tr>
						<th scope="row"><label for="carver-date-label"><?php esc_html_e( 'Date field label', 'carver-inquiry-form' ); ?></label></th>
						<td>
							<input class="regular-text" type="text" id="carver-date-label" name="carver_inquiry_form_settings[date_label]" value="<?php echo esc_attr( $settings['date_label'] ); ?>" maxlength="40" />
							<p class="description"><?php esc_html_e( 'Leave blank to use Preferred date. A salon might use Appointment date, and a plumber might use Visit date.', 'carver-inquiry-form' ); ?></p>
						</td>
					</tr>
					<tr>
						<th scope="row"><?php esc_html_e( 'Optional fields', 'carver-inquiry-form' ); ?></th>
						<td>
							<fieldset>
								<label>
									<input type="checkbox" name="carver_inquiry_form_settings[show_phone]" value="1" <?php checked( ! empty( $settings['show_phone'] ) ); ?> />
									<?php esc_html_e( 'Show phone', 'carver-inquiry-form' ); ?>
								</label><br />
								<label>
									<input type="checkbox" name="carver_inquiry_form_settings[show_party_size]" value="1" <?php checked( ! empty( $settings['show_party_size'] ) ); ?> />
									<?php esc_html_e( 'Show party size or quantity', 'carver-inquiry-form' ); ?>
								</label><br />
								<label>
									<input type="checkbox" name="carver_inquiry_form_settings[show_budget]" value="1" <?php checked( ! empty( $settings['show_budget'] ) ); ?> />
									<?php esc_html_e( 'Show budget', 'carver-inquiry-form' ); ?>
								</label><br />
								<label>
									<input type="checkbox" name="carver_inquiry_form_settings[show_message]" value="1" <?php checked( ! empty( $settings['show_message'] ) ); ?> />
									<?php esc_html_e( 'Show message', 'carver-inquiry-form' ); ?>
								</label>
							</fieldset>
							<p class="description"><?php esc_html_e( 'Name, email, service wanted, and the date stay on the form. Hidden optional fields are not stored.', 'carver-inquiry-form' ); ?></p>
						</td>
					</tr>
					<tr>
						<th scope="row"><label for="carver-unavailable-dates"><?php esc_html_e( 'Unavailable dates', 'carver-inquiry-form' ); ?></label></th>
						<td>
							<textarea class="large-text" rows="6" id="carver-unavailable-dates" name="carver_inquiry_form_settings[unavailable_dates_text]"><?php echo esc_textarea( $dates ); ?></textarea>
							<p class="description"><?php esc_html_e( 'One date per line, as YYYY-MM-DD. Visitors still see the form on an unavailable date, and the inquiry is marked unavailable.', 'carver-inquiry-form' ); ?></p>
						</td>
					</tr>
					<tr>
						<th scope="row"><label for="carver-success"><?php esc_html_e( 'Thank-you message', 'carver-inquiry-form' ); ?></label></th>
						<td>
							<input class="large-text" type="text" id="carver-success" name="carver_inquiry_form_settings[success_message]" value="<?php echo esc_attr( $settings['success_message'] ); ?>" />
						</td>
					</tr>
					<tr>
						<th scope="row"><?php esc_html_e( 'Carver', 'carver-inquiry-form' ); ?></th>
						<td>
							<label>
								<input type="checkbox" name="carver_inquiry_form_settings[carver_enabled]" value="1" <?php checked( ! empty( $settings['carver_enabled'] ) ); ?> />
								<?php esc_html_e( 'Forward each new inquiry to Carver', 'carver-inquiry-form' ); ?>
							</label>
							<p class="description"><?php esc_html_e( 'Leave this off to keep inquiries only in WordPress and email. Nothing is sent to Carver until a webhook URL is saved and this box is checked.', 'carver-inquiry-form' ); ?></p>
						</td>
					</tr>
					<tr>
						<th scope="row"><label for="carver-webhook"><?php esc_html_e( 'Carver webhook URL', 'carver-inquiry-form' ); ?></label></th>
						<td>
							<input class="large-text" type="url" id="carver-webhook" name="carver_inquiry_form_settings[carver_webhook_url]" value="<?php echo esc_attr( $settings['carver_webhook_url'] ); ?>" placeholder="https://" />
							<p class="description"><?php esc_html_e( 'HTTPS only. The plugin sends the inquiry fields as JSON. It does not load scripts or images from Carver.', 'carver-inquiry-form' ); ?></p>
						</td>
					</tr>
					<tr>
						<th scope="row"><label for="carver-secret"><?php esc_html_e( 'Webhook secret', 'carver-inquiry-form' ); ?></label></th>
						<td>
							<input class="regular-text" type="password" id="carver-secret" name="carver_inquiry_form_settings[carver_webhook_secret]" value="" autocomplete="new-password" />
							<input type="hidden" name="carver_inquiry_form_settings[carver_secret_unchanged]" value="1" />
							<p class="description">
								<?php
								if ( '' !== $settings['carver_webhook_secret'] ) {
									esc_html_e( 'A secret is saved. Leave this blank to keep it.', 'carver-inquiry-form' );
								} else {
									esc_html_e( 'Optional. Sent as an Authorization Bearer header.', 'carver-inquiry-form' );
								}
								?>
							</p>
							<label>
								<input type="checkbox" name="carver_inquiry_form_settings[carver_clear_secret]" value="1" />
								<?php esc_html_e( 'Remove the saved secret', 'carver-inquiry-form' ); ?>
							</label>
						</td>
					</tr>
				</table>
				<?php submit_button(); ?>
			</form>
		</div>
		<?php
	}

	/**
	 * Inquiry list columns.
	 *
	 * @param array $columns Existing columns.
	 * @return array
	 */
	public static function columns( $columns ) {
		return array(
			'cb'             => isset( $columns['cb'] ) ? $columns['cb'] : '',
			'title'          => __( 'Inquiry', 'carver-inquiry-form' ),
			'service'        => __( 'Service', 'carver-inquiry-form' ),
			'preferred_date' => __( 'Date', 'carver-inquiry-form' ),
			'party_size'     => __( 'Party size or quantity', 'carver-inquiry-form' ),
			'email'          => __( 'Email', 'carver-inquiry-form' ),
			'date_status'    => __( 'Availability', 'carver-inquiry-form' ),
			'carver_state'   => __( 'Carver', 'carver-inquiry-form' ),
			'date'           => __( 'Received', 'carver-inquiry-form' ),
		);
	}

	/**
	 * Render a custom column.
	 *
	 * @param string $column  Column key.
	 * @param int    $post_id Inquiry ID.
	 */
	public static function column( $column, $post_id ) {
		$value = (string) get_post_meta( $post_id, '_carver_inquiry_form_' . $column, true );
		echo esc_html( $value );
	}

	/**
	 * Read-only details on the inquiry screen.
	 */
	public static function meta_box() {
		add_meta_box(
			'carver-inquiry-form-details',
			__( 'Inquiry details', 'carver-inquiry-form' ),
			array( __CLASS__, 'render_meta_box' ),
			'carver_inquiry',
			'normal',
			'high'
		);
	}

	/**
	 * Render inquiry details.
	 *
	 * @param WP_Post $post Inquiry post.
	 */
	public static function render_meta_box( $post ) {
		$inquiry = Carver_Inquiry_Form_Store::get( $post->ID );
		if ( ! is_array( $inquiry ) ) {
			return;
		}

		echo '<pre style="white-space:pre-wrap;">' . esc_html( Carver_Inquiry_Form_Delivery::plain_summary( $inquiry ) ) . '</pre>';
	}
}
