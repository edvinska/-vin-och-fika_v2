const header = document.querySelector('.header');
const toggle = document.querySelector('.nav-toggle');
const navigation = document.querySelector('#navigation');

function setNavigation(open) {
  header.classList.toggle('nav-open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? toggle.dataset.closeLabel : toggle.dataset.openLabel);
}

toggle.addEventListener('click', () => setNavigation(!header.classList.contains('nav-open')));
navigation.addEventListener('click', event => {
  if (event.target.closest('a')) setNavigation(false);
});
document.addEventListener('click', event => {
  if (!header.contains(event.target)) setNavigation(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && header.classList.contains('nav-open')) {
    setNavigation(false);
    toggle.focus();
  }
});
matchMedia('(min-width: 1025px)').addEventListener('change', () => setNavigation(false));

for (const link of document.querySelectorAll('[data-dialog]')) {
  link.addEventListener('click', event => {
    const dialog = document.getElementById(link.dataset.dialog);
    if (!dialog?.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (navigation.contains(link) && getComputedStyle(navigation).display === 'none') toggle.focus();
    dialog.showModal();
  });
}
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.querySelector('.close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
}

function keepSectionOnLanguageChange() {
  for (const link of document.querySelectorAll('.languages a')) {
    link.hash = window.location.hash;
  }
}
keepSectionOnLanguageChange();
window.addEventListener('hashchange', keepSectionOnLanguageChange);

const giftForm = document.querySelector('#gift-form');
if (giftForm) {
  const { amount, custom } = giftForm.elements;
  const preview = document.querySelector('.card-value');
  const locale = document.documentElement.lang;
  const invalidAmount = {
    en: 'Enter an amount above zero, with up to two decimal places.',
    fi: 'Anna nollaa suurempi summa enintään kahden desimaalin tarkkuudella.',
    sv: 'Ange ett belopp över noll med högst två decimaler.'
  };

  function updateAmount() {
    const isCustom = amount.value === 'custom';
    custom.required = isCustom;
    custom.disabled = !isCustom;
    custom.closest('label').hidden = !isCustom;
    const value = Number(isCustom ? custom.value.replace(',', '.') : amount.value);
    const valid = value > 0 && (!isCustom || !custom.validity.patternMismatch);
    custom.setCustomValidity(valid ? '' : invalidAmount[locale]);
    const currency = new Intl.NumberFormat(locale, {
      style: 'currency', currency: 'EUR',
      minimumFractionDigits: Number.isInteger(value) ? 0 : 2
    });
    preview.textContent = valid ? currency.format(value) : '—';
    preview.classList.toggle('long', preview.textContent.length > 10);
  }
  giftForm.addEventListener('input', updateAmount);
  window.addEventListener('pageshow', updateAmount);
  updateAmount();
}

// This static site prepares a draft. Only the visitor's email client can send it.
for (const form of document.querySelectorAll('form[data-message]')) {
  const fallback = form.querySelector('.email-fallback');
  form.addEventListener('input', () => { fallback.hidden = true; });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const value = form === giftForm
      ? document.querySelector('.card-value').textContent
      : form.elements.email.value.trim();
    const message = form.dataset.message.replace('{value}', () => value);
    fallback.hidden = false;
    window.location.href = form.action + '?subject=' + encodeURIComponent(form.dataset.subject)
      + '&body=' + encodeURIComponent(message);
  });
}
