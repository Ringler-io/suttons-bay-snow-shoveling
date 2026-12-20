/* ==========================================================================
   Suttons Bay Snow Shoveling — page script
   ========================================================================== */

(() => {
  'use strict';

  /* ==========================================================================
     EDIT ME — the handful of details to fill in before sharing the page.

     Replace the [bracketed] values below. Every matching placeholder on the
     page updates automatically, and the highlighted "fill-in" style goes away.
     Leave a value as [something] until you have the real detail.

     - contactPhone: Christopher's text/call number (10 digits, or 11 starting
       with 1). Once filled in, every "Text Christopher" button opens a text message.
     - prices: the four prices shown in the Services & prices cards.
     ========================================================================== */

  const SITE_DETAILS = {
    businessName: '[Business name]',
    ownerName: "[Owner's name]",
    contactPhone: '[phone number]',
    prices: {
      driveway: '$[price]',
      walkway: '$[price]',
      steps: '$[price]',
      bundle: '$[price]'
    }
  };

  /* ==========================================================================
     Site details
     ========================================================================== */

  const hasPlaceholder = (value) =>
    typeof value !== 'string' || value.trim() === '' || /\[[^\]]+\]/.test(value);

  function applySiteDetails() {
    document.querySelectorAll('[data-edit]').forEach((element) => {
      const value = SITE_DETAILS[element.dataset.edit];
      if (hasPlaceholder(value)) return;
      element.textContent = value.trim();
      element.classList.remove('fill');
    });

    document.querySelectorAll('[data-price]').forEach((element) => {
      const value = SITE_DETAILS.prices[element.dataset.price];
      if (hasPlaceholder(value)) return;
      element.textContent = value.trim();
      element.classList.remove('fill');
    });

    const phone = SITE_DETAILS.contactPhone;
    if (!hasPlaceholder(phone)) {
      const digits = phone.replace(/\D/g, '');
      if (digits.length === 10 || (digits.length === 11 && digits.startsWith('1'))) {
        const smsHref = `sms:+${digits.length === 10 ? `1${digits}` : digits}`;
        document.querySelectorAll('[data-contact-link]').forEach((link) => {
          link.setAttribute('href', smsHref);
        });
      }
    }

    if (!hasPlaceholder(SITE_DETAILS.businessName)) {
      document.title = `Suttons Bay Snow Shoveling | ${SITE_DETAILS.businessName.trim()}`;
    }
  }

  function setYear() {
    const year = String(new Date().getFullYear());
    document.querySelectorAll('[data-year]').forEach((element) => {
      element.textContent = year;
    });
  }

  /* ==========================================================================
     Request form
     ========================================================================== */

  function initRequestForm() {
    const form = document.getElementById('shovel-form');
    if (!form) return;

    const successPanel = document.getElementById('form-success');
    const successName = successPanel.querySelector('[data-success-name]');
    const anotherButton = document.getElementById('another-request');
    const errorBox = document.getElementById('form-error');
    const submitButton = document.getElementById('submit-btn');
    const submitLabel = submitButton.querySelector('.btn-label');

    const nameInput = document.getElementById('name');
    const phoneInput = document.getElementById('phone');
    const addressInput = document.getElementById('address');
    const timingInput = document.getElementById('timing');
    const timingDetailsInput = document.getElementById('timing_details');
    const notesInput = document.getElementById('notes');
    const honeypot = form.querySelector('[name="_hp"]');

    const serviceBoxes = Array.from(form.querySelectorAll('input[name="services"]'));
    const serviceError = document.getElementById('services-error');

    const reduceMotion = window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : { matches: false };

    let submitting = false;

    const firstNameFrom = (fullName) => {
      const first = String(fullName || '').trim().split(/\s+/)[0] || '';
      return first.slice(0, 30);
    };

    const phoneDigits = (value) => String(value || '').replace(/\D/g, '');

    function validatePhone() {
      const raw = phoneInput.value.trim();
      if (raw === '') {
        phoneInput.setCustomValidity('');
        return false;
      }
      const digits = phoneDigits(raw);
      const ok = digits.length >= 7 && digits.length <= 15;
      phoneInput.setCustomValidity(
        ok ? '' : 'Please enter a phone number with at least 7 digits.'
      );
      return ok;
    }

    function syncServices() {
      const anyChecked = serviceBoxes.some((box) => box.checked);
      serviceBoxes[0].setCustomValidity(
        anyChecked ? '' : 'Please choose at least one thing to shovel.'
      );
      if (anyChecked) serviceError.hidden = true;
      return anyChecked;
    }

    function hideError() {
      errorBox.hidden = true;
      errorBox.textContent = '';
    }

    function showError(message) {
      errorBox.textContent = message;
      errorBox.hidden = false;
      errorBox.focus({ preventScroll: true });
      errorBox.scrollIntoView({
        behavior: reduceMotion.matches ? 'auto' : 'smooth',
        block: 'center'
      });
    }

    function setSubmitting(state) {
      submitting = state;
      submitButton.disabled = state;
      submitButton.classList.toggle('is-loading', state);
      submitButton.setAttribute('aria-busy', state ? 'true' : 'false');
      submitLabel.textContent = state ? 'Sending…' : 'Send my request';
    }

    function showSuccess(firstName, options = {}) {
      hideError();
      serviceError.hidden = true;
      form.hidden = true;
      successPanel.hidden = false;
      successName.textContent = firstName ? `, ${firstName}` : '';

      window.requestAnimationFrame(() => {
        successPanel.focus({ preventScroll: true });
        successPanel.scrollIntoView({
          behavior: options.instant || reduceMotion.matches ? 'auto' : 'smooth',
          block: 'center'
        });
      });
    }

    function showFormAgain() {
      successPanel.hidden = true;
      form.hidden = false;
      form.reset();
      syncServices();
      serviceError.hidden = true;
      hideError();
      setSubmitting(false);
      window.requestAnimationFrame(() => {
        nameInput.focus({ preventScroll: true });
        form.scrollIntoView({
          behavior: reduceMotion.matches ? 'auto' : 'smooth',
          block: 'start'
        });
      });
    }

    function sendFailureMessage() {
      const phone = SITE_DETAILS.contactPhone;
      const phonePart = hasPlaceholder(phone)
        ? ''
        : ` Or text Christopher directly at ${phone.trim()}.`;
      return `We couldn’t send your request just now. Please check your connection and try again.${phonePart}`;
    }

    // Keep validation messages in step with what the person is typing.
    nameInput.addEventListener('input', () => nameInput.setCustomValidity(''));
    addressInput.addEventListener('input', () => addressInput.setCustomValidity(''));
    phoneInput.addEventListener('input', () => phoneInput.setCustomValidity(''));
    phoneInput.addEventListener('blur', () => {
      if (phoneInput.value.trim() !== '') validatePhone();
    });

    serviceBoxes.forEach((box) => box.addEventListener('change', syncServices));
    serviceBoxes[0].addEventListener('invalid', () => {
      serviceError.hidden = false;
    });
    form.addEventListener('reset', () => {
      window.setTimeout(syncServices, 0);
    });

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (submitting) return;
      hideError();

      const name = nameInput.value.trim();
      if (name === '') {
        nameInput.setCustomValidity('Please enter your name.');
        nameInput.reportValidity();
        return;
      }
      nameInput.setCustomValidity('');

      if (!validatePhone()) {
        phoneInput.reportValidity();
        return;
      }

      const address = addressInput.value.trim();
      if (address === '') {
        addressInput.setCustomValidity('Please enter your street address.');
        addressInput.reportValidity();
        return;
      }
      addressInput.setCustomValidity('');

      const services = serviceBoxes.filter((box) => box.checked).map((box) => box.value);
      if (services.length === 0 || !syncServices()) {
        serviceError.hidden = false;
        serviceBoxes[0].reportValidity();
        return;
      }

      const timing = timingInput.value.trim();
      if (timing === '') {
        timingInput.reportValidity();
        return;
      }

      // Honeypot: a real person never sees this field. Pretend it worked so bots
      // don't keep retrying, but send nothing.
      if (honeypot && honeypot.value.trim() !== '') {
        const firstName = firstNameFrom(name);
        form.reset();
        syncServices();
        showSuccess(firstName);
        return;
      }

      const timingDetails = timingDetailsInput.value.trim();
      const notes = notesInput.value.trim();
      const timingLine = timingDetails ? `${timing} — ${timingDetails}` : timing;

      // `message` is a plain-text summary of the job, so every detail reaches
      // Christopher even if the text only shows name, phone, and message.
      const messageLines = [
        'Snow shoveling request',
        `Address: ${address}`,
        `Needs: ${services.join(', ')}`,
        `Preferred timing: ${timingLine}`
      ];
      if (notes) messageLines.push(`Notes: ${notes}`);

      const payload = {
        name,
        phone: phoneInput.value.trim(),
        address,
        services: services.join(', '),
        timing,
        timing_details: timingDetails,
        notes,
        message: messageLines.join('\n')
      };

      setSubmitting(true);

      try {
        const response = await fetch('/_ringler/collect/shovel', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(payload)
        });

        let result = null;
        try {
          result = await response.json();
        } catch (parseError) {
          result = null;
        }

        if (!response.ok || !result || result.ok !== true) {
          const serverMessage =
            result && typeof result.error === 'string' && result.error.trim() !== ''
              ? result.error.trim()
              : '';
          const failure = new Error(serverMessage || 'Request failed');
          failure.userMessage = serverMessage;
          throw failure;
        }

        const firstName = firstNameFrom(payload.name);
        form.reset();
        syncServices();
        showSuccess(firstName);
      } catch (error) {
        const message =
          error && typeof error.userMessage === 'string' && error.userMessage !== ''
            ? error.userMessage
            : sendFailureMessage();
        showError(message);
      } finally {
        setSubmitting(false);
      }
    });

    anotherButton.addEventListener('click', showFormAgain);

    // No-JavaScript fallback: the plain form POST returns to this page with
    // ?sent=shovel. Show the thank-you in place of the form.
    const url = new URL(window.location.href);
    if (url.searchParams.get('sent') === 'shovel') {
      url.searchParams.delete('sent');
      try {
        window.history.replaceState(null, '', `${url.pathname}${url.search}#request`);
      } catch (historyError) {
        /* Older browsers or file previews may block this; the thank-you still shows. */
      }
      showSuccess('', { instant: true });
    }

    syncServices();
  }

  applySiteDetails();
  setYear();
  initRequestForm();
})();
