<?php

/* ================================
   ADMIN: SCRIPTS & STYLES
================================ */
add_action('admin_enqueue_scripts', function ($hook) {

    if (!isset($_GET['page']) || $_GET['page'] !== 'kitchen') return;

    // UIkit CSS (твой theme)
    wp_enqueue_style(
        'uikit',
        get_stylesheet_directory_uri() . '/css/theme.css',
        [],
        null
    );

    // UIkit JS
    wp_enqueue_script(
        'uikit',
        get_template_directory_uri() . '/vendor/assets/uikit/dist/js/uikit.min.js',
        [],
        null,
        true
    );

    // kitchen CSS
    wp_enqueue_style(
        'kitchen-style',
        get_stylesheet_directory_uri() . '/assets/css/kitchen.css',
        [],
        null
    );

    // kitchen JS
    wp_enqueue_script(
        'kitchen',
        get_stylesheet_directory_uri() . '/assets/js/kitchen.js',
        [],
        null,
        true
    );

    wp_localize_script('kitchen', 'KITCHEN', [
        'ajax_url' => admin_url('admin-ajax.php')
    ]);
});