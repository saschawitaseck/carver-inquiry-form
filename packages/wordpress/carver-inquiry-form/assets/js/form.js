( function () {
	'use strict';

	function ready( fn ) {
		if ( document.readyState === 'loading' ) {
			document.addEventListener( 'DOMContentLoaded', fn );
		} else {
			fn();
		}
	}

	function fieldValue( form, name ) {
		var field = form.elements.namedItem( name );
		if ( ! field ) {
			return '';
		}
		if ( field.type === 'checkbox' ) {
			return field.checked ? '1' : '';
		}
		return field.value;
	}

	ready( function () {
		var roots = document.querySelectorAll( '[data-carver-inquiry-form]' );

		Array.prototype.forEach.call( roots, function ( root ) {
			var config;
			try {
				config = JSON.parse( root.getAttribute( 'data-carver-config' ) || '' );
			} catch ( error ) {
				return;
			}
			if ( ! config || ! config.restUrl || ! config.nonce ) {
				return;
			}

			var form = root.querySelector( 'form' );
			var dateInput = form.querySelector( '[name="preferred_date"]' );
			var availability = root.querySelector( '[data-carver-availability]' );
			var status = root.querySelector( '[data-carver-status]' );

			if ( dateInput && availability ) {
				dateInput.addEventListener( 'change', function () {
					var date = dateInput.value;
					availability.textContent = '';
					if ( ! date ) {
						return;
					}
					fetch( config.restUrl + '/availability?date=' + encodeURIComponent( date ), {
						credentials: 'same-origin',
					} )
						.then( function ( response ) {
							return response.json().then( function ( body ) {
								return { ok: response.ok, body: body };
							} );
						} )
						.then( function ( result ) {
							if ( ! result.ok || result.body.status === 'invalid' ) {
								availability.textContent = config.invalidDate;
								return;
							}
							availability.textContent = result.body.status === 'unavailable' ? config.unavailableLabel : config.availableLabel;
						} )
						.catch( function () {
							availability.textContent = '';
						} );
				} );
			}

			form.addEventListener( 'submit', function ( event ) {
				event.preventDefault();
				status.textContent = '';
				status.classList.remove( 'is-error' );

				var payload = {
					name: fieldValue( form, 'name' ),
					email: fieldValue( form, 'email' ),
					phone: fieldValue( form, 'phone' ),
					service: fieldValue( form, 'service' ),
					preferred_date: fieldValue( form, 'preferred_date' ),
					party_size: fieldValue( form, 'party_size' ),
					budget: fieldValue( form, 'budget' ),
					message: fieldValue( form, 'message' ),
					consent: fieldValue( form, 'consent' ),
					website: fieldValue( form, 'website' ),
				};

				fetch( config.restUrl + '/inquiries', {
					method: 'POST',
					credentials: 'same-origin',
					headers: {
						'Content-Type': 'application/json',
						'X-Carver-Nonce': config.nonce,
					},
					body: JSON.stringify( payload ),
				} )
					.then( function ( response ) {
						return response.json().then( function ( body ) {
							return { ok: response.ok, body: body };
						} );
					} )
					.then( function ( result ) {
						if ( result.ok && result.body.ok ) {
							form.reset();
							if ( availability ) {
								availability.textContent = '';
							}
							status.textContent = config.successMessage;
							return;
						}
						status.classList.add( 'is-error' );
						status.textContent = ( result.body && result.body.message ) || config.genericError;
					} )
					.catch( function () {
						status.classList.add( 'is-error' );
						status.textContent = config.genericError;
					} );
			} );
		} );
	} );
} )();
