<?php
/**
 * functions.php
 * QR Menu Orders System
 */

// cleanup
remove_action('wp_head', 'rest_output_link_wp_head');
remove_action('wp_head', 'wp_oembed_add_discovery_links');
remove_action('wp_head', 'wp_generator');


// orders
require_once get_stylesheet_directory() . '/inc/orders/post-type.php';
require_once get_stylesheet_directory() . '/inc/orders/ajax-create-order.php';
require_once get_stylesheet_directory() . '/inc/orders/ajax-get-orders.php';
require_once get_stylesheet_directory() . '/inc/orders/meta-boxes.php';
require_once get_stylesheet_directory() . '/inc/orders/admin-columns.php';

// kitchen
require_once get_stylesheet_directory() . '/inc/kitchen/kitchen-page.php';
require_once get_stylesheet_directory() . '/inc/kitchen/enqueue.php';

// cart
require_once get_stylesheet_directory() . '/inc/cart/enqueue.php';