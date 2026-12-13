<?php
$section = $section ?? 'dashboard';
ob_start(); ?>
<div class="container-x account-layout">
    <?php partial('account-sidebar', ['section' => $section]); ?>
    <div class="account-content"><?= $content ?></div>
</div>
<?php $content = ob_get_clean();
echo render_template('layouts.app', get_defined_vars());
