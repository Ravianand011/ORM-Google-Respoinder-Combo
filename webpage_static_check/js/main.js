const siteHeader = document.querySelector('.site-header');
const navToggle = document.getElementById('navToggle');
const navPanel = document.getElementById('mobileMenu');
const navLinks = document.querySelectorAll('.nav-links a');
const billingButtons = document.querySelectorAll('.billing-btn');
const faqQuestions = document.querySelectorAll('.faq-question');
const counters = document.querySelectorAll('.counter');
const contactForm = document.getElementById('contactForm');
const formStatus = document.getElementById('formStatus');
const earlyAccessForm = document.getElementById('earlyAccessForm');
const earlyAccessStatus = document.getElementById('earlyAccessStatus');

const setHeaderState = () => {
  if (!siteHeader) return;
  siteHeader.classList.toggle('scrolled', window.scrollY > 32);
};

setHeaderState();
window.addEventListener('scroll', setHeaderState);

if (navToggle && navPanel) {
  navToggle.addEventListener('click', () => {
    const isOpen = navPanel.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });

  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      navPanel.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });
}

billingButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const selected = button.dataset.billing;

    billingButtons.forEach((btn) => btn.classList.remove('active'));
    button.classList.add('active');

    document.querySelectorAll('.price, .billing-note').forEach((element) => {
      const value = selected === 'annual' ? element.dataset.annual : element.dataset.monthly;
      if (value) {
        element.textContent = value;
      }
    });
  });
});

faqQuestions.forEach((question) => {
  question.addEventListener('click', () => {
    const faqItem = question.parentElement;
    const answer = question.nextElementSibling;
    const isOpen = faqItem.classList.contains('active');

    faqQuestions.forEach((otherQuestion) => {
      const otherItem = otherQuestion.parentElement;
      const otherAnswer = otherQuestion.nextElementSibling;
      otherItem.classList.remove('active');
      otherQuestion.setAttribute('aria-expanded', 'false');
      otherAnswer.style.maxHeight = null;
    });

    if (!isOpen) {
      faqItem.classList.add('active');
      question.setAttribute('aria-expanded', 'true');
      answer.style.maxHeight = `${answer.scrollHeight}px`;
    }
  });
});

const animateCounter = (counter) => {
  const targetValue = Number(counter.dataset.target || 0);
  const isDecimal = String(counter.dataset.target).includes('.');
  const duration = 1400;
  const start = performance.now();

  const tick = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const currentValue = targetValue * progress;

    counter.textContent = isDecimal
      ? currentValue.toFixed(1)
      : Math.floor(currentValue).toString();

    if (progress < 1) {
      window.requestAnimationFrame(tick);
    } else {
      counter.textContent = isDecimal ? targetValue.toFixed(1) : String(targetValue);
    }
  };

  window.requestAnimationFrame(tick);
};

const counterObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      animateCounter(entry.target);
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.55 });

counters.forEach((counter) => counterObserver.observe(counter));

const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

if (contactForm) {
  contactForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const formData = new FormData(contactForm);
    const name = String(formData.get('name') || '').trim();
    const email = String(formData.get('email') || '').trim();
    const businessName = String(formData.get('businessName') || '').trim();
    const locations = String(formData.get('locations') || '').trim();
    const message = String(formData.get('message') || '').trim();

    if (!name || !email || !businessName || !locations || !message) {
      formStatus.textContent = 'Please complete all required fields before submitting.';
      formStatus.className = 'form-status error';
      return;
    }

    if (!validateEmail(email)) {
      formStatus.textContent = 'Please enter a valid email address.';
      formStatus.className = 'form-status error';
      return;
    }

    try {
      const response = await fetch(contactForm.action, {
        method: 'POST',
        body: formData,
        headers: {
          Accept: 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Form submit failed');
      }

      contactForm.reset();
      formStatus.textContent = 'Thanks! Your message has been sent successfully. We will get back to you soon.';
      formStatus.className = 'form-status success';
    } catch (error) {
      formStatus.textContent = 'Form submission is not active yet. Replace the Formspree URL with your real form code.';
      formStatus.className = 'form-status error';
    }
  });
}

if (earlyAccessForm) {
  earlyAccessForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const input = earlyAccessForm.querySelector('input[type="email"]');
    const email = input.value.trim();

    if (!validateEmail(email)) {
      earlyAccessStatus.textContent = 'Please enter a valid business email.';
      earlyAccessStatus.className = 'form-status error';
      return;
    }

    earlyAccessForm.reset();
    earlyAccessStatus.textContent = `Thanks! We will notify ${email} about ReplyIQ updates.`;
    earlyAccessStatus.className = 'form-status success';
  });
}
