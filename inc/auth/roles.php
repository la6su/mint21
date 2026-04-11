<?php


function mint_setup_kitchen_roles() {

    // Создаём роль (если нет)
    if (!get_role('kitchen_manager')) {
        add_role('kitchen_manager', 'Kitchen Manager', [
            'read' => true,
            'access_kitchen' => true,
        ]);
    }

    // Добавляем capability админу
    $admin = get_role('administrator');

    if ($admin && !$admin->has_cap('access_kitchen')) {
        $admin->add_cap('access_kitchen');
    }
}

// безопасный вариант — проверка на каждом init
add_action('init', 'mint_setup_kitchen_roles');