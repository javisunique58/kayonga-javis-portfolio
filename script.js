// Portfolio interactions: responsive navigation, reveal animations, typing and contact actions.
const header = document.querySelector('.site-header');
const menuToggle = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.nav-links');
const toast = document.querySelector('.toast');

// Keep the navigation compact on mobile and close it after a destination is chosen.
function closeMenu() {
  menuToggle?.setAttribute('aria-expanded', 'false');
  menuToggle?.setAttribute('aria-label', 'Open navigation menu');
  navigation?.classList.remove('is-open');
}

menuToggle?.addEventListener('click', () => {
  const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!isOpen));
  menuToggle.setAttribute('aria-label', isOpen ? 'Open navigation menu' : 'Close navigation menu');
  navigation?.classList.toggle('is-open', !isOpen);
});

navigation?.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeMenu();
});
document.addEventListener('click', (event) => {
  if (navigation?.classList.contains('is-open') && !navigation.contains(event.target) && !menuToggle?.contains(event.target)) {
    closeMenu();
  }
});

// Update the header as the visitor moves down the page.
function updateHeader() {
  header?.classList.toggle('is-scrolled', window.scrollY > 12);
}
window.addEventListener('scroll', updateHeader, { passive: true });
updateHeader();

// Reveal cards and animate skill bars only when they enter the viewport.
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const revealElements = document.querySelectorAll('.reveal, .skill-card');
if ('IntersectionObserver' in window && !prefersReducedMotion) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.14 });
  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add('is-visible'));
}

// Cycle through short phrases with a type-and-delete animation.
const typingTarget = document.querySelector('[data-typing-words]');
if (typingTarget && !prefersReducedMotion) {
  const phrases = typingTarget.dataset.typingWords.split(',').map((phrase) => phrase.trim()).filter(Boolean);
  let phraseIndex = 0;
  let characterIndex = phrases[0]?.length ?? 0;
  let deleting = true;

  const typeNextCharacter = () => {
    const phrase = phrases[phraseIndex];
    if (!phrase) return;
    characterIndex += deleting ? -1 : 1;
    typingTarget.textContent = phrase.slice(0, characterIndex);
    let delay = deleting ? 45 : 78;
    if (characterIndex <= 0) {
      deleting = false;
      phraseIndex = (phraseIndex + 1) % phrases.length;
      delay = 330;
    } else if (characterIndex >= phrases[phraseIndex].length) {
      deleting = true;
      delay = 1500;
    }
    window.setTimeout(typeNextCharacter, delay);
  };
  window.setTimeout(typeNextCharacter, 1700);
}

// Show brief status messages for local-only interactions.
let toastTimer;
function showToast(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('is-shown');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('is-shown'), 4200);
}

// Build a small, one-page starter CV as a valid PDF so the download works without a server.
function createCvPdf() {
  const rows = [
    { text: 'KAYONGA JAVIS', size: 24, color: '0.16 0.25 0.58' },
    { text: 'WEB CREATOR  |  RWANDA', size: 11, color: '0.27 0.34 0.51' },
    { text: 'CONTACT', size: 12, color: '0.16 0.25 0.58' },
    { text: 'Phone: +250 735 984 258  |  WhatsApp: +250 728 558 803', size: 10 },
    { text: 'Email: nooneunique58@gmail.com  |  Location: Rwanda', size: 10 },
    { text: 'PROFILE', size: 12, color: '0.16 0.25 0.58' },
    { text: 'Curious, detail-minded web creator exploring thoughtful digital', size: 10 },
    { text: 'experiences through design, clean code and hands-on learning.', size: 10 },
    { text: 'SKILLS', size: 12, color: '0.16 0.25 0.58' },
    { text: 'HTML  |  CSS  |  JavaScript  |  Responsive design  |  UI implementation', size: 10 },
    { text: 'SELECTED PORTFOLIO CONCEPTS', size: 12, color: '0.16 0.25 0.58' },
    { text: 'Nova Analytics - dashboard concept', size: 10 },
    { text: 'Kivu Escape - travel landing page concept', size: 10 },
    { text: 'Luma Workspace - productivity interface concept', size: 10 },
    { text: 'EDUCATION & EXPERIENCE', size: 12, color: '0.16 0.25 0.58' },
    { text: 'Please add your verified education, roles and dates before sharing.', size: 10 },
  ];
  let y = 748;
  const commands = rows.map((row, index) => {
    if ([2, 5, 8, 10, 14].includes(index)) y -= 19;
    const text = row.text.replace(/[^\x20-\x7E]/g, '').replace(/[\\()]/g, '\\$&');
    const color = row.color ?? '0.18 0.20 0.27';
    const command = `BT ${color} rg /F1 ${row.size} Tf 1 0 0 1 54 ${y} Tm (${text}) Tj ET`;
    y -= row.size === 24 ? 36 : 22;
    return command;
  }).join('\n');
  const contentLength = new TextEncoder().encode(commands).length;
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
    `<< /Length ${contentLength} >>\nstream\n${commands}\nendstream`,
  ];
  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  objects.forEach((object, index) => {
    offsets.push(new TextEncoder().encode(pdf).length);
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });
  const xrefOffset = new TextEncoder().encode(pdf).length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  offsets.slice(1).forEach((offset) => { pdf += `${String(offset).padStart(10, '0')} 00000 n \n`; });
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  return new Blob([pdf], { type: 'application/pdf' });
}

document.querySelector('[data-download-cv]')?.addEventListener('click', () => {
  const downloadUrl = URL.createObjectURL(createCvPdf());
  const downloadLink = document.createElement('a');
  downloadLink.href = downloadUrl;
  downloadLink.download = 'Kayonga-Javis-CV.pdf';
  document.body.append(downloadLink);
  downloadLink.click();
  downloadLink.remove();
  URL.revokeObjectURL(downloadUrl);
  showToast('Your starter CV downloaded. Add verified education and experience details before sharing.');
});

// Use the visitor's email app for delivery; no server or form service is required.
document.querySelector('#contact-form')?.addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const formData = new FormData(form);
  const subject = encodeURIComponent(String(formData.get('subject')).trim());
  const message = encodeURIComponent(
    `From: ${String(formData.get('name')).trim()} (${String(formData.get('email')).trim()})\n\n${String(formData.get('message')).trim()}`,
  );
  window.location.href = `mailto:nooneunique58@gmail.com?subject=${subject}&body=${message}`;
  showToast('Your email app is opening with the message ready to send.');
});

// Set the copyright year automatically.
const yearElement = document.querySelector('[data-year]');
if (yearElement) yearElement.textContent = String(new Date().getFullYear());
