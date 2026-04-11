<?php

/* ================================
   AJAX: GET ORDERS
================================ */
add_action('wp_ajax_get_orders_full', function () {

    $orders = get_posts([
        'post_type'   => 'orders',
        'post_status' => 'publish',
        'numberposts' => 15, // ограничение
        'orderby'     => 'date',
        'order'       => 'ASC', // FIFO (старые сверху)
    ]);

    $data = [];

    foreach ($orders as $order) {

        $cart = get_post_meta($order->ID, 'cart', true);

        $data[] = [
            'id'    => $order->ID,
            'table' => get_post_meta($order->ID, 'table', true),
            'cart'  => $cart ?: [],
            'time'  => $order->post_date,
        ];
    }

    wp_send_json_success($data);
});
