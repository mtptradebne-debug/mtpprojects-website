/**
 * MTP Projects — Site Interactions & Quote Form Handler
 *
 * FORM BACKEND CONFIGURATION:
 * 1) Default (works immediately): Standard HTML multipart POST to FormSubmit.co
 *    -> sends enquiries + file attachments directly to contact@mtpprojects.com.au.
 *    (On the very first submission, FormSubmit emails contact@mtpprojects.com.au
 *    a one-time activation link.)
 *
 * 2) Optional Free Upgrade (up to 5 files / 25 MB saved directly to Google Drive):
 *    Deploy /scripts/google-apps-script-form.gs as a Web App under your Google
 *    account and paste the Web App URL into GOOGLE_APPS_SCRIPT_URL below.
 */
const GOOGLE_APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycby9A4HN094Q3azTO_4nHiiVxhUkAJMmOncmCoeYvZqFcUeH_mmv0z9Xc_J9cYi7VLkb/exec';

document.addEventListener('DOMContentLoaded', () => {
  initMobileNav();
  initCarousel();
  initProjectFilters();
  initLightbox();
  initQuoteForms();
});

/* ---------------------------------------------------------
   Mobile Navigation
   --------------------------------------------------------- */
function initMobileNav() {
  const toggle = document.querySelector('[data-nav-toggle]');
  const drawer = document.querySelector('[data-nav-mobile]');
  if (!toggle || !drawer) return;

  const setOpen = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    drawer.classList.toggle('is-open', open);
    document.body.classList.toggle('nav-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  };

  toggle.addEventListener('click', () => {
    const isOpen = toggle.getAttribute('aria-expanded') === 'true';
    setOpen(!isOpen);
  });

  drawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setOpen(false));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
      setOpen(false);
    }
  });
}

/* ---------------------------------------------------------
   Homepage Projects Carousel
   --------------------------------------------------------- */
function initCarousel() {
  const track = document.querySelector('[data-carousel-track]');
  const prevBtn = document.querySelector('[data-carousel-prev]');
  const nextBtn = document.querySelector('[data-carousel-next]');
  if (!track || !prevBtn || !nextBtn) return;

  const getStep = () => {
    const first = track.querySelector('.carousel-slide');
    return first ? first.getBoundingClientRect().width + 24 : 340;
  };

  prevBtn.addEventListener('click', () => {
    track.scrollBy({ left: -getStep(), behavior: 'smooth' });
  });

  nextBtn.addEventListener('click', () => {
    track.scrollBy({ left: getStep(), behavior: 'smooth' });
  });
}

/* ---------------------------------------------------------
   Projects Page Category Filter (#all / #commercial / #residential)
   --------------------------------------------------------- */
function initProjectFilters() {
  const buttons = Array.from(document.querySelectorAll('[data-filter]'));
  const cards = Array.from(document.querySelectorAll('[data-category]'));
  if (!buttons.length || !cards.length) return;

  const applyFilter = (category, updateHash = false) => {
    const valid = ['all', 'commercial', 'residential'].includes(category) ? category : 'all';

    buttons.forEach((btn) => {
      const active = btn.dataset.filter === valid;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    cards.forEach((card) => {
      const match = valid === 'all' || card.dataset.category === valid;
      card.hidden = !match;
    });

    if (updateHash) {
      const newHash = valid === 'all' ? '#all' : `#${valid}`;
      if (window.location.hash !== newHash) {
        history.replaceState(null, '', newHash);
      }
    }
  };

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => applyFilter(btn.dataset.filter, true));
  });

  const syncFromHash = () => {
    const hash = window.location.hash.replace('#', '').toLowerCase();
    applyFilter(hash || 'all', false);
  };

  window.addEventListener('hashchange', syncFromHash);
  syncFromHash();
}

/* ---------------------------------------------------------
   Photo Lightbox
   --------------------------------------------------------- */
function initLightbox() {
  const triggers = document.querySelectorAll('[data-lightbox-img]');
  if (!triggers.length) return;

  const modal = document.createElement('div');
  modal.className = 'lightbox';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-label', 'Project photo preview');
  modal.innerHTML = `
    <button type="button" class="lightbox-close" aria-label="Close preview">&times;</button>
    <div class="lightbox-inner">
      <img alt="" />
      <p class="lightbox-caption"></p>
    </div>
  `;
  document.body.appendChild(modal);

  const modalImg = modal.querySelector('img');
  const modalCaption = modal.querySelector('.lightbox-caption');
  const closeBtn = modal.querySelector('.lightbox-close');

  const close = () => {
    modal.classList.remove('is-open');
    document.body.style.overflow = '';
  };

  triggers.forEach((wrap) => {
    wrap.addEventListener('click', () => {
      const img = wrap.querySelector('img');
      if (!img) return;
      modalImg.src = img.src;
      modalImg.alt = img.alt || '';
      modalCaption.textContent = wrap.dataset.lightboxCaption || img.alt || '';
      modal.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    });
  });

  closeBtn.addEventListener('click', close);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) close();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) close();
  });
}

/* ---------------------------------------------------------
   Quote Form: Multi-File Upload UI + Optional Apps Script Submit
   --------------------------------------------------------- */
function initQuoteForms() {
  const MAX_FILES = 5;
  const MAX_TOTAL_MB = GOOGLE_APPS_SCRIPT_URL ? 20 : 4.5;

  document.querySelectorAll('[data-quote-form]').forEach((form) => {
    const fileInput = form.querySelector('input[type="file"]');
    const dropzone = form.querySelector('[data-dropzone]');
    const fileListEl = form.querySelector('[data-file-list]');
    const statusEl = form.querySelector('[data-form-status]');
    const submitBtn = form.querySelector('button[type="submit"]');
    let selectedFiles = [];

    const showStatus = (message, type) => {
      if (!statusEl) return;
      statusEl.textContent = message;
      statusEl.className = `form-status is-visible form-status--${type}`;
    };

    const clearStatus = () => {
      if (!statusEl) return;
      statusEl.className = 'form-status';
      statusEl.textContent = '';
    };

    const syncFileInput = () => {
      if (!fileInput || typeof DataTransfer === 'undefined') return;
      const dt = new DataTransfer();
      selectedFiles.forEach((file) => dt.items.add(file));
      fileInput.files = dt.files;
    };

    const renderFileList = () => {
      if (!fileListEl) return;
      fileListEl.innerHTML = '';
      selectedFiles.forEach((file, idx) => {
        const li = document.createElement('li');
        li.className = 'upload-file-item';
        const sizeMB = (file.size / (1024 * 1024)).toFixed(2);
        li.innerHTML = `
          <span>${escapeHtml(file.name)} (${sizeMB} MB)</span>
          <button type="button" class="upload-file-remove" aria-label="Remove ${escapeHtml(file.name)}">&times;</button>
        `;
        li.querySelector('button').addEventListener('click', () => {
          selectedFiles.splice(idx, 1);
          syncFileInput();
          renderFileList();
          clearStatus();
        });
        fileListEl.appendChild(li);
      });
    };

    const addFiles = (incoming) => {
      clearStatus();
      const next = [...selectedFiles];
      for (const file of Array.from(incoming)) {
        if (next.length >= MAX_FILES) {
          showStatus(`You can upload up to ${MAX_FILES} files. For larger plans, please email contact@mtpprojects.com.au directly.`, 'error');
          break;
        }
        next.push(file);
      }

      const totalBytes = next.reduce((sum, f) => sum + f.size, 0);
      if (totalBytes > MAX_TOTAL_MB * 1024 * 1024) {
        showStatus(`Total file size exceeds ${MAX_TOTAL_MB} MB. Please attach smaller files or email them directly to contact@mtpprojects.com.au.`, 'error');
        return;
      }

      selectedFiles = next;
      syncFileInput();
      renderFileList();
    };

    if (fileInput && dropzone) {
      fileInput.addEventListener('change', (e) => {
        if (e.target.files && e.target.files.length) {
          addFiles(e.target.files);
        }
      });

      ['dragenter', 'dragover'].forEach((evt) => {
        dropzone.addEventListener(evt, (e) => {
          e.preventDefault();
          dropzone.classList.add('is-dragover');
        });
      });

      ['dragleave', 'drop'].forEach((evt) => {
        dropzone.addEventListener(evt, (e) => {
          e.preventDefault();
          dropzone.classList.remove('is-dragover');
        });
      });

      dropzone.addEventListener('drop', (e) => {
        if (e.dataTransfer && e.dataTransfer.files.length) {
          addFiles(e.dataTransfer.files);
        }
      });
    }

    form.addEventListener('submit', async (e) => {
      clearStatus();

      // Honeypot spam check
      const honey = form.querySelector('input[name="_honey"]');
      if (honey && honey.value.trim() !== '') {
        e.preventDefault();
        return;
      }

      // If Google Apps Script Web App URL is NOT set, let standard FormSubmit multipart POST submit naturally
      if (!GOOGLE_APPS_SCRIPT_URL) {
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = 'SENDING...';
        }
        return;
      }

      // Google Apps Script JSON + Base64 upload path
      e.preventDefault();
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'SENDING...';
      }

      try {
        const fd = new FormData(form);
        const services = fd.getAll('services');
        const filesToUpload = selectedFiles.length
          ? selectedFiles.slice(0, MAX_FILES)
          : (fileInput && fileInput.files ? Array.from(fileInput.files).slice(0, MAX_FILES) : []);
        const filesPayload = await Promise.all(
          filesToUpload.map(async (file) => ({
            name: file.name,
            mimeType: file.type || 'application/octet-stream',
            data: await fileToBase64(file)
          }))
        );

        const payload = {
          firstName: fd.get('first_name') || '',
          lastName: fd.get('last_name') || '',
          phone: fd.get('phone') || '',
          email: fd.get('email') || '',
          location: fd.get('location') || '',
          services: services.join(', '),
          details: fd.get('project_details') || '',
          page: window.location.pathname,
          files: filesPayload
        };

        const response = await fetch(GOOGLE_APPS_SCRIPT_URL, {
          method: 'POST',
          redirect: 'follow',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(payload)
        });

        let resJson = null;
        try {
          resJson = await response.json();
        } catch (_) {
          resJson = null;
        }

        if (!response.ok || (resJson && resJson.ok === false)) {
          throw new Error((resJson && resJson.error) || 'Submission failed');
        }

        form.reset();
        selectedFiles = [];
        renderFileList();
        showStatus('Thank you! Your enquiry has been sent to MTP Projects. Redirecting…', 'success');
        window.setTimeout(() => {
          window.location.assign('/thank-you/');
        }, 500);
      } catch (err) {
        showStatus('Sorry, something went wrong sending your enquiry. Please email contact@mtpprojects.com.au directly.', 'error');
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'SUBMIT';
        }
      }
    });
  });
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      resolve(result.includes(',') ? result.split(',')[1] : result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function escapeHtml(str) {
  return str.replace(/[&<>"']/g, (m) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[m]));
}
