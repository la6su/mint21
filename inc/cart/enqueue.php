<?php

add_action('wp_enqueue_scripts', function () {

    // CSS корзины
    wp_enqueue_style(
        'cart-style',
        get_stylesheet_directory_uri() . '/assets/css/cart.css',
        [],
        null
    );

    // JS корзины
    wp_enqueue_script(
        'cart',
        get_stylesheet_directory_uri() . '/assets/js/cart.js',
        [],
        null,
        true
    );

});