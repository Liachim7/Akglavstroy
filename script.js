(() => {
  const menuToggle = document.querySelector('.menu-toggle');
  const mobileNav = document.querySelector('#mobile-nav');
  const modal = document.querySelector('#request-modal');
  const dialog = modal?.querySelector('.modal-panel');
  const form = document.querySelector('#request-form');
  const phoneInput = form?.querySelector('input[name="phone"]');
  const year = document.querySelector('#year');
  const background = [
    document.querySelector('.site-header'),
    document.querySelector('main'),
    document.querySelector('.site-footer')
  ].filter(Boolean);
  let lastFocusedElement = null;

  const closeMenu = () => {
    if (!menuToggle || !mobileNav) return;
    mobileNav.hidden = true;
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Открыть меню');
  };

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => {
      const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!expanded));
      menuToggle.setAttribute('aria-label', expanded ? 'Открыть меню' : 'Закрыть меню');
      mobileNav.hidden = expanded;
    });

    mobileNav.querySelectorAll('a:not([data-open-request])').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });
  }

  const openModal = (trigger) => {
    if (!modal || !dialog) return;
    const cameFromMobileMenu = Boolean(trigger?.closest('.mobile-nav'));
    lastFocusedElement = cameFromMobileMenu ? menuToggle : (trigger || document.activeElement);
    closeMenu();
    modal.hidden = false;
    document.body.classList.add('modal-open');
    background.forEach((element) => { element.inert = true; });
    const closeButton = modal.querySelector('.modal-close');
    closeButton?.focus({ preventScroll: true });
  };

  const closeModal = () => {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove('modal-open');
    background.forEach((element) => { element.inert = false; });
    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus({ preventScroll: true });
    }
  };

  // Accessible custom time picker with broad time-of-day presets and an exact time option.
  const timePicker = document.querySelector('[data-time-picker]');
  if (timePicker) {
    const trigger = timePicker.querySelector('[data-time-trigger]');
    const panel = timePicker.querySelector('[data-time-panel]');
    const valueLabel = timePicker.querySelector('[data-time-value]');
    const hiddenValue = timePicker.querySelector('[data-time-hidden]');
    const exactInput = timePicker.querySelector('#exact-contact-time');
    const applyExact = timePicker.querySelector('[data-time-apply]');
    const options = [...timePicker.querySelectorAll('[data-time-option]')];

    const setTimeValue = (value, label) => {
      hiddenValue.value = value;
      valueLabel.textContent = label;
      options.forEach((option) => {
        const selected = option.dataset.value === value;
        option.classList.toggle('is-selected', selected);
        option.setAttribute('aria-pressed', String(selected));
      });
    };

    const closeTimePanel = (returnFocus = false) => {
      if (panel.hidden) return;
      panel.hidden = true;
      trigger.setAttribute('aria-expanded', 'false');
      if (returnFocus) trigger.focus({ preventScroll: true });
    };

    trigger.addEventListener('click', () => {
      const opening = panel.hidden;
      panel.hidden = !opening;
      trigger.setAttribute('aria-expanded', String(opening));
      if (opening) {
        const current = options.find((option) => option.dataset.value === hiddenValue.value);
        (current || exactInput).focus({ preventScroll: true });
      }
    });

    options.forEach((option) => {
      option.addEventListener('click', () => {
        exactInput.value = '';
        applyExact.disabled = true;
        setTimeValue(option.dataset.value, option.querySelector('span').textContent);
        closeTimePanel(true);
      });
    });

    exactInput.addEventListener('input', () => {
      // Keep time entry consistent across devices/locales: HH:MM, 24-hour clock.
      const digits = exactInput.value.replace(/\D/g, '').slice(0, 4);
      exactInput.value = digits.length > 2 ? `${digits.slice(0, 2)}:${digits.slice(2)}` : digits;
      const match = /^(\d{2}):(\d{2})$/.exec(exactInput.value);
      const valid = match && Number(match[1]) <= 23 && Number(match[2]) <= 59;
      applyExact.disabled = !valid;
    });
    applyExact.addEventListener('click', () => {
      if (applyExact.disabled) return;
      const exactLabel = `Точное время · ${exactInput.value}`;
      setTimeValue(exactLabel, exactLabel);
      closeTimePanel(true);
    });

    document.addEventListener('pointerdown', (event) => {
      if (!timePicker.contains(event.target)) closeTimePanel();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !panel.hidden) {
        event.preventDefault();
        event.stopPropagation();
        closeTimePanel(true);
      }
    }, true);
  }

  if (phoneInput) {
    phoneInput.addEventListener('input', () => {
      phoneInput.setCustomValidity('');
    });
  }

  document.querySelectorAll('[data-open-request]').forEach((trigger) => {
    trigger.addEventListener('click', (event) => {
      event.preventDefault();
      openModal(trigger);
    });
  });

  modal?.querySelectorAll('[data-close-request]').forEach((control) => {
    control.addEventListener('click', closeModal);
  });

  document.addEventListener('keydown', (event) => {
    if (modal && !modal.hidden && event.key === 'Escape') {
      event.preventDefault();
      closeModal();
      return;
    }

    if (menuToggle?.getAttribute('aria-expanded') === 'true' && event.key === 'Escape') {
      closeMenu();
      menuToggle.focus();
    }

    if (!modal || modal.hidden || event.key !== 'Tab' || !dialog) return;
    const focusable = [...dialog.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )].filter((element) => element.offsetParent !== null);

    if (!focusable.length) {
      event.preventDefault();
      dialog.focus();
      return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  if (year) year.textContent = new Date().getFullYear();

  if (form) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (phoneInput) {
        const digitsCount = phoneInput.value.replace(/\D/g, '').length;
        if (digitsCount < 10) {
          phoneInput.setCustomValidity('Введите номер телефона полностью (не менее 10 цифр)');
        } else {
          phoneInput.setCustomValidity('');
        }
      }
      if (!form.reportValidity()) return;

      const data = new FormData(form);
      const message = [
        'Здравствуйте! Хочу оставить заявку на аренду спецтехники.',
        '',
        `Имя: ${data.get('name')}`,
        `Телефон: ${data.get('phone')}`,
        `Удобное время для связи: ${data.get('time')}`,
        `Задача: ${data.get('task')}`
      ].join('\n');
      const target = `https://wa.me/79520372636?text=${encodeURIComponent(message)}`;
      window.open(target, '_blank', 'noopener,noreferrer');
    });
  }
})();
