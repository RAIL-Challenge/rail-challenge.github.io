(() => {
  const form = document.querySelector('#eoi .eoi-form');
  if (!form) return;
  const receipt = document.querySelector('#eoi .eoi-receipt');
  if (receipt) {
    // Use native POST. Only Google can report success, invalid answers or a closed form.
    // Without JS the same response opens as a normal page.
    const frame = receipt.querySelector('iframe');
    const status = receipt.querySelector('[role="status"]');
    form.target = frame.name;
    let timeout;
    form.addEventListener('submit', () => {
      receipt.hidden = false;
      form.hidden = true;
      status.textContent = 'Waiting for Google Forms…';
      timeout = window.setTimeout(() => {
        status.textContent = 'No confirmation yet. If the form does not load, use the Google Form link below.';
      }, 15000);
    });
    frame.addEventListener('load', () => {
      if (receipt.hidden) return;
      clearTimeout(timeout);
      status.textContent = '';
    });
    receipt.querySelector('button').addEventListener('click', () => {
      clearTimeout(timeout);
      receipt.hidden = true;
      form.hidden = false;
      frame.src = 'about:blank';
      form.querySelector('input').focus();
    });
    return;
  }

  // A build with no responder URL can preview validation on localhost only.
  if (location.protocol !== 'file:' && !['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) return;
  const status = form.querySelector('[role="status"]');
  form.addEventListener('submit', event => {
    event.preventDefault();
    form.reset();
    status.textContent = 'Preview complete. No email was sent and no details were saved.';
  });
  form.addEventListener('input', () => { status.textContent = ''; });
  form.hidden = false;
})();
