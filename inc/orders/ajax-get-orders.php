<?php

/* ================================
   AJAX: GET ORDERS
================================ */
add_action('wp_ajax_get_orders_full', function () {

    if (!current_user_can('access_kitchen')) {
        wp_send_json_error('No access');
    }

    $orders = get_posts([
        'post_type'   => 'orders',
        'post_status' => 'publish',
        'numberposts' => 50,
        'orderby'     => 'date',
        'order'       => 'ASC',
    ]);

    $data = [];

    foreach ($orders as $order) {

        $cart = get_post_meta($order->ID, 'cart', true) ?: [];

        $normalizedCart = [];

        foreach ($cart as $item) {

            $product_id = intval($item['id'] ?? 0);

            // получаем оптимизированный thumbnail
            $img = $product_id
                ? get_the_post_thumbnail_url($product_id, 'kitchen-thumb')
                : '';

            // fallback
            if (!$img) {
                $img = get_stylesheet_directory_uri() . '/assets/img/placeholder.png';
            }

            $normalizedCart[] = [
                'id'    => $product_id,
                'title' => $product_id ? get_the_title($product_id) : ($item['title'] ?? ''),
                'qty'   => intval($item['qty'] ?? 1),
                'img'   => $img,
            ];
        }

        $data[] = [
            'id'     => $order->ID,
            'table'  => get_post_meta($order->ID, 'table', true) ?: '—',
            'cart'   => $normalizedCart,
            'time'   => $order->post_date,
            'status' => get_post_meta($order->ID, 'status', true) ?: 'new',
        ];
    }

    wp_send_json_success($data);
});