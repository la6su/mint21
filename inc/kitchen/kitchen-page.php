<?php
/* ================================
   ADMIN: KITCHEN PAGE
================================ */
add_action('admin_menu', function () {
    add_menu_page(
        'Кухня',
        'Кухня',
        'manage_options',
        'kitchen',
        function () {
            echo '<div id="kitchen-app" class="kitchen-app uk-container"></div>';
        },
        'dashicons-food',
        3
    );
});

