<?php
/**
 * Server render for the inquiry form block.
 *
 * @package Carver_Inquiry_Form
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Block content.
 * @var WP_Block $block      Block instance.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

echo Carver_Inquiry_Form_Form::render(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Form markup is escaped inside render().
