<?php
// доступ
if (!is_user_logged_in()) {
  auth_redirect();
}

if (!current_user_can('access_kitchen')) {
  wp_die('Нет доступа');
}
?>
<!DOCTYPE html>
<html <?php language_attributes(); ?>>
<head>
  <meta charset="<?php bloginfo('charset'); ?>">
  <meta name="viewport" content="width=device-width, initial-scale=1">

  <title>Kitchen</title>

  <?php wp_head(); ?>

  <!-- UIkit / theme -->
  <link rel="stylesheet" href="<?php echo get_stylesheet_directory_uri(); ?>/css/theme.css">
    <script src="<?php echo get_template_directory_uri(); ?>/vendor/assets/uikit/dist/js/uikit.min.js"></script>
  <link rel="stylesheet" href="<?php echo get_stylesheet_directory_uri(); ?>/css/custom.css">
  <link rel="stylesheet" href="<?php echo get_stylesheet_directory_uri(); ?>/assets/css/kitchen.css">
</head>

<body class="kitchen-app">
<div class="uk-section uk-section-default">
    <div id="kitchen-app" class="uk-container uk-container-x-large">
      <div class="uk-inline uk-margin">
        <button id="enable-sound" class="uk-button uk-button-primary uk-position-medium uk-position-top-right uk-position-fixed" >
          Звук
        </button>
      </div>
      <div uk-grid class="uk-grid-small uk-child-width-1-3@m uk-child-width-1-2@s uk-child-width-1-1">
    
        <div>
          <div class="kitchen-column" data-status="new">
            <div class="uk-h4 column-header">Новые заказы</div>
            <div class="column-body" id="col-new"></div>
          </div>
        </div>
    
        <div>
          <div class="kitchen-column" data-status="cooking">
            <div class="uk-h4 column-header">Готовятся</div>
            <div class="column-body" id="col-cooking"></div>
          </div>
        </div>
    
        <div>
          <div class="kitchen-column" data-status="done">
            <div class="uk-h4 column-header">Готово</div>
            <div class="column-body" id="col-done"></div>
          </div>
        </div>
    
      </div>
    
    </div>
</div>
<script>
  const KITCHEN = {
    ajax_url: "<?php echo admin_url('admin-ajax.php'); ?>"
  };
</script>

<script src="<?php echo get_stylesheet_directory_uri(); ?>/assets/js/kitchen.js"></script>

<?php wp_footer(); ?>
</body>
</html>