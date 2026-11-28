const views = new Map(Array.from(document.querySelectorAll('main[data-view]'), view => [view.id, view]));
const navLinks = document.querySelectorAll('.header .nav a');
const skipLink = document.querySelector('.skip');
let activeView = views.get('payments');

function showRoute() {
  const targetId = location.hash.slice(1);
  const target = document.getElementById(targetId === 'swap' ? 'convert-assets' : targetId);
  const nextView = target?.closest('main[data-view]') ?? views.get('payments');
  if (nextView !== activeView) {
    activeView.hidden = true;
    document.body.classList.replace('page-' + activeView.id, 'page-' + nextView.id);
    nextView.hidden = false;
    activeView = nextView;
  }

  navLinks.forEach(link => {
    if (link.hash === '#' + activeView.id) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });

  skipLink.href = '#' + activeView.id;
  const currentLink = Array.from(navLinks).find(link => link.hasAttribute('aria-current'));
  document.title = 'HK24 | ' + currentLink.textContent;

  if (target && target !== activeView) {
    if (target.id === 'faq-developer') target.open = true;
    target.scrollIntoView({ behavior: 'instant' });
  } else {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
}

if (activeView) {
  history.scrollRestoration = 'manual';
  window.addEventListener('hashchange', showRoute);
  showRoute();

  skipLink.addEventListener('click', event => {
    event.preventDefault();
    activeView.focus();
    window.scrollTo({ top: 0, behavior: 'instant' });
  });
}

const mobileNav = document.querySelector('.mobile-nav');
mobileNav?.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => { mobileNav.open = false; });
});

document.querySelector('.subscribe')?.addEventListener('submit', event => {
  event.preventDefault();
  document.querySelector('#newsletter-status').textContent =
    'Prototype preview. Your email stays on this page.';
});

document.querySelectorAll('[data-demo]').forEach(form => {
  form.addEventListener('submit', event => {
    event.preventDefault();
    form.querySelector('.form-feedback').textContent =
      'Prototype preview. Your request was not sent.';
  });
});

const contactForm = document.querySelector('.contact-form');
if (contactForm) {
  document.querySelectorAll('[data-topic]').forEach(button => {
    button.addEventListener('click', () => {
      const topic = contactForm.elements.topic;
      topic.value = button.dataset.topic;
      topic.dispatchEvent(new Event('change', { bubbles: true }));
      (topic.nextElementSibling?.querySelector('.category-trigger') ?? topic).focus();
    });
  });
}

const feeSwitch = document.querySelector('[data-fees]');
if (feeSwitch) {
  const buttons = feeSwitch.querySelectorAll('button');
  const panels = document.querySelectorAll('[data-fee-panel]');
  buttons.forEach(button => button.addEventListener('click', () => {
    buttons.forEach(item => item.setAttribute('aria-pressed', item === button));
    panels.forEach(panel => { panel.hidden = panel.dataset.feePanel !== button.dataset.fee; });
  }));
}

document.querySelectorAll('[data-resource]').forEach(button => {
  button.addEventListener('click', () => {
    button.closest('.resources').querySelector('.form-feedback').textContent =
      button.lang === 'zh' ? '中文版公司介绍文件暂未提供。' : 'The English company profile is currently unavailable.';
  });
});

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      target.classList.toggle('revealing', isIntersecting);
    }
  }, { threshold: 0.1 });
  document.querySelectorAll(
    '[data-reveal], .hero-inner > *, .api .section-intro, .api-copy, .api-media, ' +
    '.wallet-media, .wallet-copy, .qr h2, .qr p, .qr-media, .compliance > *, .faq .section-intro, .faq .accordion, .faq-help, ' +
    '.buy-sell > .actions, .buy-sell > .art, .site-content .center-link, .pricing-faq > .eyebrow, .pricing-faq .accordion, ' +
    '.callout .shell > *, .footer-main, .footer-legal'
  )
    .forEach(target => observer.observe(target));
}

document.querySelectorAll('.enquiry select').forEach((category, fieldIndex) => {
  const fieldLabel = category.closest('label');
  const name = category.getAttribute('aria-label') ?? fieldLabel?.firstChild.textContent.trim() ?? 'Select an option';
  const menuId = 'enquiry-options-' + fieldIndex;
  const placeholder = category.querySelector('option[disabled][value=""]');
  if (fieldLabel) {
    const field = document.createElement('div');
    field.className = 'enquiry-field';
    const caption = document.createElement('label');
    category.id ||= 'enquiry-field-' + fieldIndex;
    caption.htmlFor = category.id;
    caption.textContent = name;
    fieldLabel.replaceWith(field);
    field.append(caption, category);
  }
  const picker = document.createElement('div');
  picker.className = 'category-picker';
  picker.classList.toggle('category-picker-accent', category.classList.contains('enquiry-category'));
  picker.innerHTML = `
    <button type="button" class="category-trigger"
      aria-haspopup="listbox" aria-expanded="false" aria-controls="${menuId}">
      <span></span>
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true">
        <path d="m4 6 4 4 4-4" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </button>
    <div class="category-menu" id="${menuId}" role="listbox" hidden></div>
    <p class="category-error" role="alert" hidden></p>`;
  const trigger = picker.querySelector('.category-trigger');
  const label = trigger.querySelector('span');
  const menu = picker.querySelector('.category-menu');
  menu.setAttribute('aria-label', name);
  const error = picker.querySelector('.category-error');
  error.id = menuId + '-error';
  trigger.setAttribute('aria-describedby', error.id);
  const choices = Array.from(category.options).filter(option => !option.disabled);
  const options = choices.map(option => {
    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'category-option';
    item.setAttribute('role', 'option');
    item.tabIndex = -1;
    item.textContent = option.text;
    item.insertAdjacentHTML('beforeend', `
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true">
        <path d="m3.5 8 3 3 6-6" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`);
    menu.append(item);
    return item;
  });

  const sync = () => {
    label.textContent = category.selectedOptions[0].text;
    trigger.setAttribute('aria-label', name + ': ' + label.textContent);
    trigger.classList.toggle('is-placeholder', category.selectedOptions[0] === placeholder);
    if (category.validity.valid) {
      trigger.removeAttribute('aria-invalid');
      error.hidden = true;
    }
    options.forEach((item, index) => {
      item.setAttribute('aria-selected', choices[index].selected);
    });
  };

  const open = () => {
    menu.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
    (options[choices.findIndex(option => option.selected)] ?? options[0]).focus();
  };

  const close = (restoreFocus = false) => {
    menu.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    if (restoreFocus) trigger.focus();
  };

  trigger.addEventListener('click', () => {
    if (menu.hidden) open();
    else close();
  });
  trigger.addEventListener('keydown', event => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    open();
  });
  picker.addEventListener('focusout', event => {
    if (!picker.contains(event.relatedTarget)) close();
  });
  document.addEventListener('pointerdown', event => {
    if (!menu.hidden && !picker.contains(event.target)) close();
  });
  options.forEach((item, index) => {
    item.addEventListener('click', () => {
      category.value = choices[index].value;
      category.dispatchEvent(new Event('change', { bubbles: true }));
      close(true);
    });
    item.addEventListener('keydown', event => {
      switch (event.key) {
        case 'ArrowDown': options[(index + 1) % options.length].focus(); break;
        case 'ArrowUp': options[(index + options.length - 1) % options.length].focus(); break;
        case 'Home': options[0].focus(); break;
        case 'End': options[options.length - 1].focus(); break;
        case 'Escape': close(true); break;
        default: return;
      }
      event.preventDefault();
    });
  });

  category.addEventListener('invalid', event => {
    event.preventDefault();
    trigger.setAttribute('aria-invalid', 'true');
    error.textContent = 'Please select an option.';
    error.hidden = false;
    if (category.form.querySelector(':invalid') === category) trigger.focus();
  });
  category.addEventListener('change', sync);
  category.after(picker);
  category.hidden = true;
  sync();
});

const appPreview = document.querySelector('#app-preview');
if (appPreview) {
  let returnFocus;
  document.querySelectorAll('[data-open-app]').forEach(button => {
    button.addEventListener('click', () => {
      const mobileMenu = button.closest('.mobile-nav');
      returnFocus = mobileMenu?.querySelector('summary') ?? button;
      if (mobileMenu) mobileMenu.open = false;
      appPreview.showModal();
    });
  });

  appPreview.addEventListener('click', event => {
    if (event.target === appPreview) appPreview.close();
  });
  appPreview.addEventListener('close', () => returnFocus?.focus());
}
