<?php
/**
 * Plugin Name:       KO – Vimeo Enhancements
 * Description:       Enhances Divi Vimeo overlays. Add ko-vimeo-trigger to the opener, ko-vimeo-overlay to the overlay Section, and ko-vimeo-close to its close module. Vimeo autoplays without controls, closes at the end, and resets when closed manually.
 * Version:           1.0.7
 * Requires at least: 6.0
 * Requires PHP:      7.4
 * Author:            KO
 * Author URI:        mailto:6822858@kevinoneill.us
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       ko-vimeo-enhancements
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Load the overlay controller on the front end.
 */
function ko_vimeo_enhancements_enqueue_assets() {
	if ( is_admin() ) {
		return;
	}

	wp_enqueue_script(
		'ko-vimeo-enhancements',
		plugin_dir_url( __FILE__ ) . 'assets/js/ko-vimeo-enhancements.js',
		array(),
		'1.0.7',
		true
	);
}
add_action( 'wp_enqueue_scripts', 'ko_vimeo_enhancements_enqueue_assets' );
