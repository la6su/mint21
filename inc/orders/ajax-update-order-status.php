<?php
add_action('wp_ajax_update_order_status', function () {

    // безопасность (минимум)
    if (!current_user_can('access_kitchen')) {
        wp_send_json_error('No access');
    }

    $id = intval($_POST['id'] ?? 0);
    $status = sanitize_text_field($_POST['status'] ?? '');

    if (!$id || !$status) {
        wp_send_json_error('Invalid data');
    }

    update_post_meta($id, 'status', $status);

    wp_send_json_success([
        'id' => $id,
        'status' => $status
    ]);
});