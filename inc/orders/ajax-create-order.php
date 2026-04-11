<?php

/* ================================
   CREATE ORDER (AJAX)
================================ */
add_action('wp_ajax_create_order', 'create_order');
add_action('wp_ajax_nopriv_create_order', 'create_order');

function create_order() {

    $cart = [];

    if (isset($_POST['cart'])) {
        $cart = json_decode(stripslashes($_POST['cart']), true);
    }

    if (!is_array($cart) || empty($cart)) {
        wp_send_json_error(['message' => 'Cart is empty']);
    }

    $table = sanitize_text_field($_POST['table'] ?? 'unknown');

    $total = 0;
    $content = "<strong>Состав заказа:</strong><br><br>";

    foreach ($cart as $item) {
        $name  = esc_html($item['title'] ?? '—');
        $qty   = intval($item['qty'] ?? 1);
        $price = floatval($item['price'] ?? 0);

        $sum = $qty * $price;
        $total += $sum;

        $content .= "{$name} × {$qty} — {$sum}<br>";
    }

    $content .= "<br><strong>Итого: {$total}</strong>";

    $order_id = wp_insert_post([
        'post_type'   => 'orders',
        'post_status' => 'publish',
        'post_title'  => 'Стол ' . $table . ' — ' . current_time('H:i:s'),
        'post_content'=> $content,
    ]);

    if (!$order_id) {
        wp_send_json_error(['message' => 'Failed to create order']);
    }

    update_post_meta($order_id, 'cart', $cart);
    update_post_meta($order_id, 'table', $table);
    update_post_meta($order_id, 'status', 'new');
    update_post_meta($order_id, 'total', $total);

    wp_send_json_success(['order_id' => $order_id]);
}