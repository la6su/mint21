<?php

/* ================================
   REGISTER POST TYPE: ORDERS
================================ */
add_action('init', function () {

    register_post_type('orders', [
        'labels' => [
            'name' => 'Заказы',
            'singular_name' => 'Заказ'
        ],
        'public' => false,
        'show_ui' => true,
        'menu_icon' => 'dashicons-cart',
        'supports' => ['title'],
    ]);

});
