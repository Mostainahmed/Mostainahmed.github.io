// Builds the email link in the browser, so simple spam bots don't find the address in the HTML.
document.querySelectorAll('[data-mail]').forEach((a) => {
  const address = a.dataset.mail.split('').reverse().join('');
  a.href = 'mailto:' + address;
  if (!a.textContent.trim()) a.textContent = address;
});

