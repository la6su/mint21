<?php

// Проверка доступа к kitchen page
function mint_check_kitchen_access() {
    if (!current_user_can('access_kitchen')) {
        wp_die('No access');
    }
}

function mint_kitchen_login_redirect($redirect_to, $request, $user) {

    if (isset($user->roles) && in_array('kitchen_manager', $user->roles)) {
        return admin_url('admin.php?page=kitchen');
    }

    return $redirect_to;
}
add_filter('login_redirect', 'mint_kitchen_login_redirect', 10, 3);

function mint_block_admin_for_kitchen() {

    if (
        is_admin() &&
        !defined('DOING_AJAX') &&
        current_user_can('access_kitchen') &&
        !current_user_can('administrator')
    ) {

        global $pagenow;

        if ($pagenow !== 'admin.php' || ($_GET['page'] ?? '') !== 'kitchen') {
            wp_redirect(admin_url('admin.php?page=kitchen'));
            exit;
        }
    }
}
add_action('init', 'mint_block_admin_for_kitchen');

function mint_hide_admin_menu_for_kitchen() {

    if (current_user_can('access_kitchen') && !current_user_can('administrator')) {

        remove_menu_page('index.php');
        remove_menu_page('edit.php');
        remove_menu_page('upload.php');
        remove_menu_page('edit.php?post_type=page');
        remove_menu_page('themes.php');
        remove_menu_page('plugins.php');
        remove_menu_page('users.php');
        remove_menu_page('tools.php');
        remove_menu_page('options-general.php');
    }
}
add_action('admin_menu', 'mint_hide_admin_menu_for_kitchen', 999);

