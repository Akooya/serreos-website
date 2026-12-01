// ==========================================================================
// Serreos Raumpflegeservice – Alternativ-Design (HopeRise-Konzept)
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer =
    window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // ------------------------------------------------------------------------
  // 1. Scroll-Fortschrittsleiste, Vollbild-Übergang & Subtiler Bild-Parallax
  // ------------------------------------------------------------------------
  const siteHeader = document.querySelector('.hr-header');
  const navShell = document.getElementById('hrNavShell');
  const openingTrack = document.getElementById('home');
  const openingStage = document.getElementById('hrOpeningStage');
  const scrollHint = document.querySelector('.hr-scroll-hint');
  const heroHeading = document.querySelector('#heroStatement h1');
  const heroCtas = document.querySelector('#heroStatement .hr-hero-ctas');
  const scrollProgress = document.getElementById('hrScrollProgress');
  const mobileQuickBar = document.getElementById('mobileQuickBar');
  const processSection = document.getElementById('process');
  const contactBackdropImg = document.querySelector('#contactBackdrop img');
  const contactSection = document.getElementById('contact');
  const spyLinks = Array.from(document.querySelectorAll('#navLinks a[href^="#"]'))
    .map((link) => {
      const target = document.querySelector(link.getAttribute('href'));
      return target ? { link, target } : null;
    })
    .filter(Boolean);

  const clamp01 = (val) => Math.min(1, Math.max(0, val));
  const smoothstep = (edge0, edge1, x) => {
    const t = clamp01((x - edge0) / (edge1 - edge0));
    return t * t * (3 - 2 * t);
  };

  let scrollTicking = false;
  const updateScrollEffects = () => {
    const y = window.scrollY || window.pageYOffset;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

    if (scrollProgress) {
      scrollProgress.style.width = `${Math.min(100, (y / maxScroll) * 100)}%`;
    }
    if (navShell) {
      navShell.classList.toggle('is-scrolled', y > 24);
    }

    if (openingTrack && openingStage) {
      if (prefersReducedMotion) {
        openingStage.style.setProperty('--sr-hero-p', '0');
        openingStage.style.setProperty('--sr-logo-op', '1');
        openingStage.style.setProperty('--sr-logo-shift', '0');
        openingStage.style.setProperty('--sr-veil-op', '0');
        openingStage.style.setProperty('--sr-solid-op', '0');
        openingStage.style.setProperty('--sr-cue-op', '1');
        if (siteHeader) {
          siteHeader.style.setProperty('--sr-nav-show', '1');
          siteHeader.classList.add('is-nav-visible');
        }
      } else {
        const rect = openingTrack.getBoundingClientRect();
        const travel = Math.max(1, openingTrack.offsetHeight - openingStage.offsetHeight);
        const p = clamp01(-rect.top / travel);

        const logoOp = 1 - smoothstep(0.06, 0.56, p);
        const logoShift = smoothstep(0.02, 0.62, p);
        const navShow = smoothstep(0.22, 0.68, p);
        const veilOp = smoothstep(0.26, 0.9, p);
        const solidOp = smoothstep(0.74, 0.98, p);
        const cueOp = 1 - smoothstep(0.01, 0.16, p);

        openingStage.style.setProperty('--sr-hero-p', p.toFixed(4));
        openingStage.style.setProperty('--sr-logo-op', logoOp.toFixed(4));
        openingStage.style.setProperty('--sr-logo-shift', logoShift.toFixed(4));
        openingStage.style.setProperty('--sr-veil-op', veilOp.toFixed(4));
        openingStage.style.setProperty('--sr-solid-op', solidOp.toFixed(4));
        openingStage.style.setProperty('--sr-cue-op', cueOp.toFixed(4));

        if (siteHeader) {
          const finalNav = document.body.classList.contains('nav-open') ? 1 : navShow;
          siteHeader.style.setProperty('--sr-nav-show', finalNav.toFixed(4));
          siteHeader.classList.toggle('is-nav-visible', finalNav > 0.22);
        }
      }
    } else if (siteHeader) {
      siteHeader.style.setProperty('--sr-nav-show', '1');
      siteHeader.classList.add('is-nav-visible');
    }

    if (mobileQuickBar) {
      const pastHeroCtas = heroCtas ? heroCtas.getBoundingClientRect().bottom < 96 : y > 880;
      const inContactZone = contactSection
        ? contactSection.getBoundingClientRect().top < window.innerHeight * 0.85
        : false;
      mobileQuickBar.classList.toggle('is-visible', pastHeroCtas && !inContactZone);
    }

    if (processSection && contactSection) {
      const vh = Math.max(1, window.innerHeight);
      const cRect = contactSection.getBoundingClientRect();
      if (prefersReducedMotion) {
        processSection.style.setProperty('--sr-dusk', '1');
        processSection.classList.add('is-dusk-cue');
        contactSection.style.setProperty('--sr-contact-dusk', '1');
      } else {
        const washProgress = clamp01((vh * 1.15 - cRect.top) / (vh * 0.72));
        processSection.style.setProperty('--sr-dusk', washProgress.toFixed(3));
        processSection.classList.toggle('is-dusk-cue', washProgress > 0.42);
        const contactReveal = clamp01((vh - cRect.top) / (vh * 0.65));
        contactSection.style.setProperty('--sr-contact-dusk', contactReveal.toFixed(3));
      }
    }

    if (!prefersReducedMotion && contactBackdropImg && contactSection) {
      const rect = contactSection.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        const progress = (window.innerHeight - rect.top) / (window.innerHeight + rect.height);
        const offset = (progress - 0.5) * 34;
        contactBackdropImg.style.transform = `scale(1.09) translate3d(0, ${offset.toFixed(1)}px, 0)`;
      }
    }

    if (spyLinks.length) {
      const probeY = window.innerHeight * 0.34;
      let activeEntry = null;
      spyLinks.forEach((entry) => {
        const rect = entry.target.getBoundingClientRect();
        if (rect.top <= probeY) {
          activeEntry = entry;
        }
      });
      spyLinks.forEach((entry) => {
        entry.link.classList.toggle('active', entry === activeEntry);
      });
    }
    scrollTicking = false;
  };

  const requestScrollUpdate = () => {
    if (!scrollTicking) {
      window.requestAnimationFrame(updateScrollEffects);
      scrollTicking = true;
    }
  };

  window.addEventListener('scroll', requestScrollUpdate, { passive: true });
  window.addEventListener('resize', requestScrollUpdate, { passive: true });
  window.addEventListener('load', updateScrollEffects);
  updateScrollEffects();

  // ------------------------------------------------------------------------
  // 2. Mobile Navigation Drawer + Backdrop
  // ------------------------------------------------------------------------
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');
  const navBackdrop = document.getElementById('navBackdrop');

  const closeMobileMenu = () => {
    if (!navLinks || !menuToggle) return;
    navLinks.classList.remove('active');
    menuToggle.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    navBackdrop?.classList.remove('active');
    document.body.classList.remove('nav-open');
  };

  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      const open = navLinks.classList.toggle('active');
      menuToggle.classList.toggle('is-open', open);
      menuToggle.setAttribute('aria-expanded', String(open));
      navBackdrop?.classList.toggle('active', open);
      document.body.classList.toggle('nav-open', open);
    });

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMobileMenu);
    });

    navBackdrop?.addEventListener('click', closeMobileMenu);

    document.addEventListener('click', (event) => {
      if (!navLinks.classList.contains('active')) return;
      if (!navLinks.contains(event.target) && !menuToggle.contains(event.target)) {
        closeMobileMenu();
      }
    });
  }

  // ------------------------------------------------------------------------
  // 3. Scroll Reveal Observer
  // ------------------------------------------------------------------------
  const revealItems = document.querySelectorAll('.hr-reveal');
  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const revealObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            setTimeout(() => entry.target.classList.add('is-settled'), 850);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.06, rootMargin: '0px 0px -15px 0px' }
    );
    revealItems.forEach((el) => revealObs.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  }

  // ------------------------------------------------------------------------
  // 4. Vollbild-Scroll-Hinweis „Entdecken ↓“
  // ------------------------------------------------------------------------
  if (scrollHint && heroHeading) {
    scrollHint.addEventListener('click', (event) => {
      event.preventDefault();
      const targetTop = heroHeading.getBoundingClientRect().top + window.scrollY - 120;
      window.scrollTo({
        top: Math.max(0, targetTop),
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    });
  }

  // ------------------------------------------------------------------------
  // 6. Subtiler 3D-Tilt-Hover auf Desktop-Leistungskarten (HopeRise Feel)
  // ------------------------------------------------------------------------
  if (isFinePointer && !prefersReducedMotion) {
    document.querySelectorAll('.hr-service-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        const rx = (-y * 4).toFixed(2);
        const ry = (x * 4).toFixed(2);
        card.style.transform = `translateY(-7px) perspective(950px) rotateX(${rx}deg) rotateY(${ry}deg)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  // ------------------------------------------------------------------------
  // 7. HopeRise Impact Counter (Animiertes Hochzählen & Tab-Wechsel)
  // ------------------------------------------------------------------------
  const impactSection = document.getElementById('impact');
  const impactValue = document.getElementById('hrImpactValue');
  const impactLabel = document.getElementById('hrImpactLabel');
  const impactSub = document.getElementById('hrImpactSub');
  const impactTabs = Array.from(document.querySelectorAll('.hr-impact-tab'));

  const impactMetrics = [
    {
      num: 24,
      prefix: '',
      suffix: 'h',
      label: 'Bis zum transparenten Festpreis-Angebot',
      sub: 'Nach Besichtigung vor Ort oder Prüfung Ihrer Objektdaten erhalten Sie am nächsten Werktag alle Konditionen schriftlich.'
    },
    {
      num: 0,
      prefix: '',
      suffix: ' €',
      label: 'Für Ihre unverbindliche Erstbesichtigung',
      sub: 'Wir prüfen jede Anfrage individuell – ab Standort Aschaffenburg auch darüber hinaus – und beraten ehrlich zu Turnus und Aufwand.'
    },
    {
      num: 100,
      prefix: '',
      suffix: ' %',
      label: 'Sorgfalt & festes Reinigungsteam',
      sub: 'Gleichbleibende Mitarbeiter statt ständigem Personalwechsel sowie professionelle Markenprodukte für empfindliche Oberflächen.'
    },
    {
      num: 5,
      prefix: '',
      suffix: '',
      label: 'Spezialisierte Fachbereiche aus einer Hand',
      sub: 'Von regelmäßiger Büro-, Praxis- & Unterhaltsreinigung bis zur Grundreinigung und flexiblen Sonderaufgaben für Gewerbe.'
    }
  ];

  let activeMetricIdx = 0;
  let impactStarted = false;
  let metricTimer = null;
  let activeCountFrame = null;
  let activeSwitchTimer = null;
  let activeRunToken = 0;

  const animateNumberTo = (metric, token) => {
    if (!impactValue) return;
    if (activeCountFrame) {
      cancelAnimationFrame(activeCountFrame);
      activeCountFrame = null;
    }

    if (prefersReducedMotion || metric.num === 0) {
      impactValue.textContent = `${metric.prefix}${metric.num}${metric.suffix}`;
      return;
    }

    const start = performance.now();
    const duration = 760;
    const step = (now) => {
      if (token !== activeRunToken) return;
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = Math.round(eased * metric.num);
      impactValue.textContent = `${metric.prefix}${current}${metric.suffix}`;
      if (t < 1) {
        activeCountFrame = requestAnimationFrame(step);
      } else {
        impactValue.textContent = `${metric.prefix}${metric.num}${metric.suffix}`;
        activeCountFrame = null;
      }
    };
    activeCountFrame = requestAnimationFrame(step);
  };

  const setImpactMetric = (idx, animate = true) => {
    activeRunToken += 1;
    const runToken = activeRunToken;

    if (activeSwitchTimer) {
      clearTimeout(activeSwitchTimer);
      activeSwitchTimer = null;
    }
    if (activeCountFrame) {
      cancelAnimationFrame(activeCountFrame);
      activeCountFrame = null;
    }

    activeMetricIdx = (idx + impactMetrics.length) % impactMetrics.length;
    const metric = impactMetrics[activeMetricIdx];

    impactTabs.forEach((tab, i) => {
      const active = i === activeMetricIdx;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });

    if (!impactValue || !impactLabel || !impactSub) return;

    if (!animate || prefersReducedMotion) {
      impactLabel.textContent = metric.label;
      impactSub.textContent = metric.sub;
      animateNumberTo(metric, runToken);
      return;
    }

    impactValue.classList.add('is-switching');
    activeSwitchTimer = setTimeout(() => {
      if (runToken !== activeRunToken) return;
      impactLabel.textContent = metric.label;
      impactSub.textContent = metric.sub;
      impactValue.classList.remove('is-switching');
      animateNumberTo(metric, runToken);
      activeSwitchTimer = null;
    }, 180);
  };

  impactTabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => {
      setImpactMetric(idx, true);
      if (metricTimer) {
        clearInterval(metricTimer);
        metricTimer = null;
      }
    });
  });

  if (impactSection && 'IntersectionObserver' in window) {
    const impactObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !impactStarted) {
            impactStarted = true;
            setImpactMetric(0, true);
            if (!prefersReducedMotion) {
              metricTimer = setInterval(() => setImpactMetric(activeMetricIdx + 1, true), 4600);
            }
          }
        });
      },
      { threshold: 0.35 }
    );
    impactObs.observe(impactSection);
  }

  // ------------------------------------------------------------------------
  // 8. Arched Showcase Carousel Controls, Dots & Active State
  // ------------------------------------------------------------------------
  const archTrack = document.getElementById('hrArchTrack');
  const prevBtn = document.getElementById('hrArchPrev');
  const nextBtn = document.getElementById('hrArchNext');
  const archDotsWrap = document.getElementById('hrArchDots');

  if (archTrack) {
    const archCards = Array.from(archTrack.querySelectorAll('.hr-arch-card'));
    let archDots = [];
    let currentStopCount = 0;

    const getStep = () => {
      const card = archCards[0];
      return card ? card.getBoundingClientRect().width + 24 : 360;
    };

    const rebuildArchDots = () => {
      if (!archDotsWrap || archCards.length <= 1) return;
      const maxScroll = Math.max(0, archTrack.scrollWidth - archTrack.clientWidth);
      const step = Math.max(1, getStep());
      const stopCount = maxScroll <= 8 ? 1 : Math.min(archCards.length, Math.max(2, Math.round(maxScroll / step) + 1));

      if (stopCount === currentStopCount) return;
      currentStopCount = stopCount;
      archDotsWrap.innerHTML = '';
      archDots = [];

      if (stopCount <= 1) return;

      for (let idx = 0; idx < stopCount; idx += 1) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'hr-arch-dot' + (idx === 0 ? ' is-active' : '');
        dot.setAttribute('role', 'tab');
        dot.setAttribute('aria-selected', idx === 0 ? 'true' : 'false');
        dot.setAttribute('aria-label', `Einblicke Ansicht ${idx + 1} von ${stopCount}`);
        dot.addEventListener('click', () => {
          const maxNow = Math.max(0, archTrack.scrollWidth - archTrack.clientWidth);
          const targetLeft = stopCount > 1 ? Math.round((idx / (stopCount - 1)) * maxNow) : 0;
          archTrack.scrollTo({ left: targetLeft, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        });
        archDotsWrap.appendChild(dot);
        archDots.push(dot);
      }
    };

    const syncArchUi = () => {
      rebuildArchDots();
      const maxScroll = Math.max(0, archTrack.scrollWidth - archTrack.clientWidth);
      const left = archTrack.scrollLeft;

      if (prevBtn) prevBtn.disabled = left <= 8;
      if (nextBtn) nextBtn.disabled = left >= maxScroll - 8;

      if (archDots.length > 1 && maxScroll > 0) {
        const ratio = Math.min(1, Math.max(0, left / maxScroll));
        const activeIdx = Math.round(ratio * (archDots.length - 1));
        archDots.forEach((dot, idx) => {
          const isActive = idx === activeIdx;
          dot.classList.toggle('is-active', isActive);
          dot.setAttribute('aria-selected', String(isActive));
        });
      }
    };

    if (prevBtn && nextBtn) {
      const scrollByCard = (direction) => {
        archTrack.scrollBy({ left: direction * getStep(), behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      };
      prevBtn.addEventListener('click', () => scrollByCard(-1));
      nextBtn.addEventListener('click', () => scrollByCard(1));
    }

    let archScrollTicking = false;
    archTrack.addEventListener(
      'scroll',
      () => {
        if (!archScrollTicking) {
          window.requestAnimationFrame(() => {
            syncArchUi();
            archScrollTicking = false;
          });
          archScrollTicking = true;
        }
      },
      { passive: true }
    );
    window.addEventListener('resize', syncArchUi, { passive: true });
    syncArchUi();
  }

  // ------------------------------------------------------------------------
  // 9. Vorauswahl Leistung + Quick Chips + Kontaktformular (FormSubmit AJAX)
  // ------------------------------------------------------------------------
  const contactForm = document.getElementById('contactForm');
  const serviceSelect = document.getElementById('serviceSelect');
  const objektartInput = document.getElementById('objektartInput');
  const messageInput = document.getElementById('messageInput');
  const formFeedback = document.getElementById('formFeedback');
  const submitBtn = document.getElementById('submitBtn');

  const syncChipSelection = (group, chipBtn) => {
    const targetId = group.getAttribute('data-chip-target');
    const targetInput = targetId ? document.getElementById(targetId) : null;
    const isAlready = chipBtn.classList.contains('is-selected');

    group.querySelectorAll('.hr-chip').forEach((btn) => {
      btn.classList.remove('is-selected');
      btn.setAttribute('aria-pressed', 'false');
    });

    if (isAlready) {
      if (targetInput) targetInput.value = '';
      return;
    }

    chipBtn.classList.add('is-selected');
    chipBtn.setAttribute('aria-pressed', 'true');
    if (targetInput) targetInput.value = chipBtn.dataset.value || '';
  };

  document.querySelectorAll('.hr-chips').forEach((group) => {
    group.querySelectorAll('.hr-chip').forEach((btn) => {
      btn.addEventListener('click', () => syncChipSelection(group, btn));
    });
  });

  const preselectService = (serviceName) => {
    if (!serviceSelect || !serviceName) return;
    Array.from(serviceSelect.options).forEach((opt) => {
      if (opt.value === serviceName) {
        serviceSelect.value = serviceName;
      }
    });

    const mapObjekt = {
      Büroreinigung: 'Büro',
      Praxisreinigung: 'Praxis'
    };
    const mapped = mapObjekt[serviceName];
    if (mapped) {
      const group = document.querySelector('.hr-chips[data-chip-target="objektartInput"]');
      const matchBtn = group ? group.querySelector(`[data-value="${mapped}"]`) : null;
      if (group && matchBtn) {
        group.querySelectorAll('.hr-chip').forEach((b) => {
          b.classList.remove('is-selected');
          b.setAttribute('aria-pressed', 'false');
        });
        matchBtn.classList.add('is-selected');
        matchBtn.setAttribute('aria-pressed', 'true');
        if (objektartInput) objektartInput.value = mapped;
      }
    }

    if (contactSection) {
      contactSection.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    }
    setTimeout(() => {
      if (messageInput) messageInput.focus({ preventScroll: true });
    }, 500);
  };

  document.querySelectorAll('[data-service]').forEach((el) => {
    el.addEventListener('click', () => {
      const svc = el.getAttribute('data-service');
      if (svc) preselectService(svc);
    });
  });

  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!submitBtn || !formFeedback) return;

      const origHTML = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span>Wird gesendet …</span>';
      formFeedback.className = 'hr-form-feedback';
      formFeedback.textContent = '';

      try {
        const data = new FormData(contactForm);
        const res = await fetch('https://formsubmit.co/ajax/serreos.raumpflegeservice@web.de', {
          method: 'POST',
          headers: { Accept: 'application/json' },
          body: data
        });

        if (res.ok) {
          formFeedback.className = 'hr-form-feedback is-success';
          formFeedback.textContent =
            'Vielen Dank! Ihre Anfrage wurde erfolgreich übermittelt. Wir melden uns innerhalb von 24 Stunden.';
          contactForm.reset();
          document.querySelectorAll('.hr-chip').forEach((btn) => {
            btn.classList.remove('is-selected');
            btn.setAttribute('aria-pressed', 'false');
          });
        } else {
          throw new Error('Status ' + res.status);
        }
      } catch (err) {
        formFeedback.className = 'hr-form-feedback is-error';
        formFeedback.innerHTML =
          'Direktversand momentan nicht möglich. Bitte rufen Sie uns kurz unter <a href="tel:01716107094">0171 6107094</a> an.';
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = origHTML;
      }
    });
  }

  // ------------------------------------------------------------------------
  // 10. FAQ Akkordeon (Einzeln klappbar)
  // ------------------------------------------------------------------------
  const faqItems = document.querySelectorAll('.hr-faq-item');
  faqItems.forEach((item) => {
    const trigger = item.querySelector('.hr-faq-trigger');
    if (!trigger) return;
    trigger.addEventListener('click', () => {
      const wasOpen = item.classList.contains('is-open');
      faqItems.forEach((other) => {
        other.classList.remove('is-open');
        const btn = other.querySelector('.hr-faq-trigger');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      });
      if (!wasOpen) {
        item.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // ------------------------------------------------------------------------
  // 11. Rechtliche Modals (Impressum & Datenschutz)
  // ------------------------------------------------------------------------
  const modalImpressum = document.getElementById('modalImpressum');
  const modalDatenschutz = document.getElementById('modalDatenschutz');

  const openModal = (modal) => {
    if (!modal) return;
    closeMobileMenu();
    modal.classList.add('open');
    document.body.classList.add('modal-open');
    document.body.style.overflow = 'hidden';
  };
  const closeModal = (modal) => {
    if (!modal) return;
    modal.classList.remove('open');
    const anyOpen = document.querySelector('.modal-backdrop.open');
    if (!anyOpen) {
      document.body.classList.remove('modal-open');
      document.body.style.overflow = '';
    }
  };

  document.getElementById('openImpressum')?.addEventListener('click', (e) => {
    e.preventDefault();
    openModal(modalImpressum);
  });
  document.getElementById('openDatenschutz')?.addEventListener('click', (e) => {
    e.preventDefault();
    openModal(modalDatenschutz);
  });
  document.getElementById('openDatenschutzInline')?.addEventListener('click', (e) => {
    e.preventDefault();
    openModal(modalDatenschutz);
  });
  document.getElementById('closeImpressum')?.addEventListener('click', () => closeModal(modalImpressum));
  document.getElementById('closeDatenschutz')?.addEventListener('click', () => closeModal(modalDatenschutz));

  [modalImpressum, modalDatenschutz].forEach((modal) => {
    modal?.addEventListener('click', (e) => {
      if (e.target === modal) closeModal(modal);
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeMobileMenu();
      closeModal(modalImpressum);
      closeModal(modalDatenschutz);
    }
  });
});
