<?php

/* ================================
   ADMIN: COLUMNS
================================ */
add_filter('manage_orders_posts_columns', function ($columns) {

    return [
        'cb'     => $columns['cb'],
        'title'  => 'Заказ',
        'table'  => 'Стол',
        'status' => 'Статус',
        'total'  => 'Сумма',
        'date'   => 'Время',
    ];

});

add_action('manage_orders_posts_custom_column', function ($column, $post_id) {

    switch ($column) {
        case 'table':
            echo esc_html(get_post_meta($post_id, 'table', true));
            break;

        case 'status':
            echo esc_html(get_post_meta($post_id, 'status', true));
            break;

        case 'total':
            echo esc_html(get_post_meta($post_id, 'total', true));
            break;
    }

}, 10, 2);

