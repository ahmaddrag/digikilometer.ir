/* ==========================================================================
   فرم تماس — اعتبارسنجی فارسی و پیام شفاف نسخه نمایشی (بدون ارسال به سرور)
   ========================================================================== */

function initContactPage() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    const nameInput = document.getElementById('contact-name');
    const messageInput = document.getElementById('contact-message');
    const status = document.getElementById('contact-status');

    form.addEventListener('submit', (event) => {
        event.preventDefault();

        if (!nameInput.value.trim()) {
            showToast('نام و نام خانوادگی را وارد کنید', 'warn');
            nameInput.focus();
            return;
        }

        if (!messageInput.value.trim()) {
            showToast('متن پیام را وارد کنید', 'warn');
            messageInput.focus();
            return;
        }

        if (status) {
            status.hidden = false;
            status.textContent =
                'پیام شما ارسال نشد: این سایت نسخه نمایشی است و فرم تماس به سرور متصل نیست. لطفاً با شماره ۰۲۱-۹۱۰۰۴۵۰۰ تماس بگیرید.';
            status.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    });
}

document.addEventListener('DOMContentLoaded', initContactPage);
