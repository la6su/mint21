<?php

/* ================================
   ADMIN: ORDER ITEMS META BOX
================================ */
add_action('add_meta_boxes', function () {
    add_meta_box(
        'order_items',
        'Состав заказа',
        'render_order_items_meta_box',
        'orders'
    );
});

function render_order_items_meta_box($post) {

    $cart = get_post_meta($post->ID, 'cart', true);

    if (empty($cart)) {
        echo '<p>Нет данных</p>';
        return;
    }

    echo '<table style="width:100%; border-collapse: collapse;">';
    echo '<tr>
            <th></th>
            <th align="left">Блюдо</th>
            <th align="center">Кол-во</th>
            <th align="right">Сумма</th>
          </tr>';

    $total = 0;

    foreach ($cart as $item) {
        $name  = esc_html($item['title'] ?? '—');
        $qty   = intval($item['qty'] ?? 1);
        $price = floatval($item['price'] ?? 0);
        $img   = !empty($item['img']) ? esc_url($item['img']) : '';

        $sum = $qty * $price;
        $total += $sum;

        echo "<tr>
                <td style='padding:5px; width:50px;'>
                    " . ($img ? "<img src='{$img}' style='width:40px;height:40px;object-fit:cover;border-radius:6px;'/>" : "") . "
                </td>
                <td>{$name}</td>
                <td align='center'>{$qty}</td>
                <td align='right'>{$sum}</td>
              </tr>";
    }

    echo "<tr>
            <td colspan='3'><strong>Итого</strong></td>
            <td align='right'><strong>{$total}</strong></td>
          </tr>";

    echo '</table>';
}

/* ================================
   ADMIN: STATUS
================================ */
add_action('add_meta_boxes', function () {
    add_meta_box(
        'order_status',
        'Статус заказа',
        'render_order_status_meta_box',
        'orders',
        'side'
    );
});

function render_order_status_meta_box($post) {

    $status = get_post_meta($post->ID, 'status', true) ?: 'new';
    ?>

    <select name="order_status" style="width:100%;">
        <option value="new" <?php selected($status, 'new'); ?>>Новый</option>
        <option value="cooking" <?php selected($status, 'cooking'); ?>>Готовится</option>
        <option value="done" <?php selected($status, 'done'); ?>>Готов</option>
    </select>

    <?php
}

add_action('save_post', function ($post_id) {

    if (defined('DOING_AUTOSAVE') && DOING_AUTOSAVE) return;

    if (isset($_POST['order_status'])) {
        update_post_meta($post_id, 'status', sanitize_text_field($_POST['order_status']));
    }

});
