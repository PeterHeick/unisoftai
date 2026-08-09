/* Unisoft AI — fælles sidescripts: nav, scroll-reveal, leadformular */
(function () {
  'use strict';

  /* ── Nav: scrolled-tilstand + mobilmenu ─────────────────────────────── */
  const nav = document.querySelector('.nav');
  if (nav) {
    const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const burger = nav.querySelector('.nav__burger');
    const links = nav.querySelector('.nav__links');
    if (burger && links) {
      burger.addEventListener('click', () => {
        const open = links.classList.toggle('open');
        nav.classList.toggle('menu-open', open);
        burger.setAttribute('aria-expanded', String(open));
      });
      links.addEventListener('click', (e) => {
        if (e.target.closest('a')) {
          links.classList.remove('open');
          nav.classList.remove('menu-open');
          burger.setAttribute('aria-expanded', 'false');
        }
      });
    }
  }

  /* ── Scroll reveal ──────────────────────────────────────────────────── */
  const revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach((el) => obs.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ── Leadformular: POST {websiteUrl, email} til /v1/leads ───────────── */
  const form = document.getElementById('lead-form');
  if (form) {
    const endpoint = form.dataset.endpoint;
    const msgEl = document.getElementById('lead-msg');
    const submitBtn = form.querySelector('button[type="submit"]');

    function showMsg(kind, text) {
      msgEl.textContent = text;
      msgEl.className = 'form-msg show form-msg--' + kind;
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      msgEl.className = 'form-msg';

      const websiteUrl = form.elements.websiteUrl.value.trim();
      const email = form.elements.email.value.trim();

      submitBtn.disabled = true;
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ websiteUrl, email }),
        });
        const data = await res.json().catch(() => ({}));

        if (res.ok && data.ok) {
          showMsg('ok', 'Tak! Vi har modtaget din henvendelse og vender tilbage med dit sundhedstjek inden for få hverdage.');
          form.reset();
        } else {
          showMsg('err', data.error
            ? 'Kunne ikke sende: ' + data.error
            : 'Noget gik galt. Tjek felterne og prøv igen.');
        }
      } catch {
        showMsg('err', 'Kunne ikke få forbindelse. Prøv igen om lidt — eller skriv til kontakt@unisoft.dk.');
      } finally {
        submitBtn.disabled = false;
      }
    });
  }
})();
