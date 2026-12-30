( function ( blocks, element, blockEditor, i18n ) {
	var el = element.createElement;

	blocks.registerBlockType( 'carver-inquiry-form/inquiry-form', {
		edit: function () {
			return el(
				'div',
				blockEditor.useBlockProps( { className: 'carver-inquiry-form-editor' } ),
				el( 'p', null, i18n.__( 'Inquiry form', 'carver-inquiry-form' ) ),
				el(
					'p',
					null,
					i18n.__( 'Visitors enter a service, a preferred date, and contact details. Unavailable dates, optional fields, and the optional Carver connection are set under Settings → Inquiry Form.', 'carver-inquiry-form' )
				)
			);
		},
		save: function () {
			return null;
		},
	} );
} )( window.wp.blocks, window.wp.element, window.wp.blockEditor, window.wp.i18n );
