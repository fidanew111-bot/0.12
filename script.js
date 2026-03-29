document.addEventListener('DOMContentLoaded', () => {
  const header = document.querySelector('.site-header');
  const hamburger = document.querySelector('.hamburger');
  const mobileMenu = document.querySelector('.mobile-menu');
  const backToTop = document.querySelector('.back-to-top');
  const yearNode = document.querySelector('[data-year]');

  if (yearNode) {
    yearNode.textContent = new Date().getFullYear();
  }

  const onScroll = () => {
    if (header) {
      header.classList.toggle('scrolled', window.scrollY > 18);
    }
    if (backToTop) {
      backToTop.classList.toggle('show', window.scrollY > 420);
    }
  };

  onScroll();
  window.addEventListener('scroll', onScroll);

  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      const expanded = hamburger.getAttribute('aria-expanded') === 'true';
      hamburger.setAttribute('aria-expanded', String(!expanded));
      hamburger.classList.toggle('active');
      mobileMenu.classList.toggle('open');
      document.body.classList.toggle('menu-open');
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        hamburger.setAttribute('aria-expanded', 'false');
        hamburger.classList.remove('active');
        mobileMenu.classList.remove('open');
        document.body.classList.remove('menu-open');
      });
    });
  }

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (event) => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const target = document.querySelector(targetId);
      if (!target) return;
      event.preventDefault();
      const offset = header ? header.offsetHeight - 8 : 0;
      const position = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top: position, behavior: 'smooth' });
    });
  });

  const revealItems = document.querySelectorAll('.reveal');
  if (revealItems.length) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14 });

    revealItems.forEach((item) => observer.observe(item));
  }

  const slides = document.querySelectorAll('.slide');
  const dots = document.querySelectorAll('.slider-dot');
  const prev = document.querySelector('[data-slide-prev]');
  const next = document.querySelector('[data-slide-next]');
  let slideIndex = 0;
  let sliderTimer;

  const showSlide = (index) => {
    if (!slides.length) return;
    slideIndex = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => slide.classList.toggle('active', i === slideIndex));
    dots.forEach((dot, i) => dot.classList.toggle('active', i === slideIndex));
  };

  const startSlider = () => {
    if (!slides.length) return;
    clearInterval(sliderTimer);
    sliderTimer = setInterval(() => showSlide(slideIndex + 1), 5000);
  };

  if (slides.length) {
    showSlide(0);
    startSlider();
    prev?.addEventListener('click', () => {
      showSlide(slideIndex - 1);
      startSlider();
    });
    next?.addEventListener('click', () => {
      showSlide(slideIndex + 1);
      startSlider();
    });
    dots.forEach((dot, i) => {
      dot.addEventListener('click', () => {
        showSlide(i);
        startSlider();
      });
    });
  }

  document.querySelectorAll('.faq-item').forEach((item) => {
    const trigger = item.querySelector('.faq-trigger');
    const content = item.querySelector('.faq-content');
    if (!trigger || !content) return;
    trigger.addEventListener('click', () => {
      const isOpen = item.classList.contains('active');
      document.querySelectorAll('.faq-item').forEach((other) => {
        other.classList.remove('active');
        const otherContent = other.querySelector('.faq-content');
        const otherTrigger = other.querySelector('.faq-trigger');
        if (otherContent) otherContent.style.maxHeight = null;
        if (otherTrigger) otherTrigger.setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('active');
        trigger.setAttribute('aria-expanded', 'true');
        content.style.maxHeight = `${content.scrollHeight}px`;
      }
    });
  });

  const contactForm = document.querySelector('#contactForm');
  if (contactForm) {
    const fields = {
      name: {
        input: contactForm.querySelector('#name'),
        error: contactForm.querySelector('[data-error="name"]'),
        validate: (value) => value.trim().length >= 2 ? '' : 'Please enter your name.'
      },
      email: {
        input: contactForm.querySelector('#email'),
        error: contactForm.querySelector('[data-error="email"]'),
        validate: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? '' : 'Please enter a valid email address.'
      },
      topic: {
        input: contactForm.querySelector('#topic'),
        error: contactForm.querySelector('[data-error="topic"]'),
        validate: (value) => value.trim().length >= 3 ? '' : 'Please add a topic.'
      },
      message: {
        input: contactForm.querySelector('#message'),
        error: contactForm.querySelector('[data-error="message"]'),
        validate: (value) => value.trim().length >= 12 ? '' : 'Please tell us a little more in your message.'
      }
    };

    const formMessage = contactForm.querySelector('.form-message');

    const setFieldState = (fieldName) => {
      const field = fields[fieldName];
      const errorText = field.validate(field.input.value);
      field.error.textContent = errorText;
      field.input.setAttribute('aria-invalid', String(Boolean(errorText)));
      return !errorText;
    };

    Object.keys(fields).forEach((key) => {
      fields[key].input?.addEventListener('input', () => setFieldState(key));
    });

    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const valid = Object.keys(fields).map(setFieldState).every(Boolean);

      if (!valid) {
        formMessage.className = 'form-message show error';
        formMessage.textContent = 'Please fix the highlighted fields and try again.';
        return;
      }

      formMessage.className = 'form-message show success';
      formMessage.textContent = 'Message received. The BRICKY team will get back to you within 1 business day.';
      contactForm.reset();
      Object.values(fields).forEach((field) => {
        field.error.textContent = '';
        field.input.setAttribute('aria-invalid', 'false');
      });
    });
  }
});
