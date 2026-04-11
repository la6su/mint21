<?php
/**
 * functions.php
 * QR Menu Orders System
 */

// cleanup
remove_action('wp_head', 'rest_output_link_wp_head');
remove_action('wp_head', 'wp_oembed_add_discovery_links');
remove_action('wp_head', 'wp_generator');

// ================================
// ORDERS
// ================================
require_once get_stylesheet_directory() . '/inc/orders/post-type.php';
require_once get_stylesheet_directory() . '/inc/orders/ajax-create-order.php';
require_once get_stylesheet_directory() . '/inc/orders/ajax-get-orders.php';
require_once get_stylesheet_directory() . '/inc/orders/ajax-update-order-status.php';
require_once get_stylesheet_directory() . '/inc/orders/meta-boxes.php';
require_once get_stylesheet_directory() . '/inc/orders/admin-columns.php';

// ================================
// FRONTEND KITCHEN (PWA READY)
// ================================
add_action('init', function () {
    add_rewrite_rule('^kitchen/?$', 'index.php?kitchen=1', 'top');
});

add_filter('query_vars', function ($vars) {
    $vars[] = 'kitchen';
    return $vars;
});

add_action('template_redirect', function () {
    if (get_query_var('kitchen')) {

        if (!is_user_logged_in()) {
            auth_redirect();
        }

        if (!current_user_can('access_kitchen')) {
            wp_die('Нет доступа');
        }

        include get_stylesheet_directory() . '/kitchen-template.php';
        exit;
    }
});

// ================================
// CART (frontend)
// ================================
require_once get_stylesheet_directory() . '/inc/cart/enqueue.php';

// ================================
// AUTH
// ================================
require_once get_stylesheet_directory() . '/inc/auth/roles.php';
require_once get_stylesheet_directory() . '/inc/auth/access.php';

// ================================
// kitchen-thumb
// ================================
add_action('after_setup_theme', function () {
    add_image_size('kitchen-thumb', 160, 160, true); // crop
});