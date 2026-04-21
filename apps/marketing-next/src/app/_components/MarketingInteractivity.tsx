"use client";

import { useEffect } from "react";

function validateEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function animateCounter(counterEl: Element) {
  const counter = counterEl as HTMLElement;
  const targetRaw = counter.dataset.target || "0";
  const targetValue = Number(targetRaw);
  const isDecimal = targetRaw.includes(".");
  const duration = 1400;
  const start = performance.now();

  const tick = (now: number) => {
    const progress = Math.min((now - start) / duration, 1);
    const currentValue = targetValue * progress;

    counter.textContent = isDecimal ? currentValue.toFixed(1) : String(Math.floor(currentValue));

    if (progress < 1) {
      window.requestAnimationFrame(tick);
    } else {
      counter.textContent = isDecimal ? targetValue.toFixed(1) : String(targetValue);
    }
  };

  window.requestAnimationFrame(tick);
}

export default function MarketingInteractivity() {
  useEffect(() => {
    const siteHeader = document.querySelector<HTMLElement>(".site-header");
    const navToggle = document.getElementById("navToggle") as HTMLButtonElement | null;
    const navPanel = document.getElementById("mobileMenu") as HTMLElement | null;
    const navLinks = document.querySelectorAll<HTMLAnchorElement>(".nav-links a");

    const billingButtons = document.querySelectorAll<HTMLButtonElement>(".billing-btn");
    const faqQuestions = document.querySelectorAll<HTMLButtonElement>(".faq-question");
    const counters = document.querySelectorAll<HTMLElement>(".counter");

    const contactForm = document.getElementById("contactForm") as HTMLFormElement | null;
    const formStatus = document.getElementById("formStatus") as HTMLElement | null;

    const earlyAccessForm = document.getElementById("earlyAccessForm") as HTMLFormElement | null;
    const earlyAccessStatus = document.getElementById("earlyAccessStatus") as HTMLElement | null;

    const cleanupFns: Array<() => void> = [];

    // Navbar: scrolled / backdrop style
    const setHeaderState = () => {
      if (!siteHeader) return;
      siteHeader.classList.toggle("scrolled", window.scrollY > 32);
    };
    setHeaderState();
    window.addEventListener("scroll", setHeaderState);
    cleanupFns.push(() => window.removeEventListener("scroll", setHeaderState));

    // Navbar: mobile drawer toggle
    if (navToggle && navPanel) {
      const onToggle = () => {
        const isOpen = navPanel.classList.toggle("open");
        navToggle.setAttribute("aria-expanded", String(isOpen));
      };
      navToggle.addEventListener("click", onToggle);
      cleanupFns.push(() => navToggle.removeEventListener("click", onToggle));

      navLinks.forEach((link) => {
        const onLinkClick = () => {
          navPanel.classList.remove("open");
          navToggle.setAttribute("aria-expanded", "false");
        };
        link.addEventListener("click", onLinkClick);
        cleanupFns.push(() => link.removeEventListener("click", onLinkClick));
      });
    }

    // Pricing: Monthly / Annual toggle
    const onBillingClick = (button: HTMLButtonElement) => {
      const selected = button.dataset.billing;
      if (!selected) return;

      billingButtons.forEach((btn) => btn.classList.remove("active"));
      button.classList.add("active");

      const elements = document.querySelectorAll<HTMLElement>(".price, .billing-note");
      elements.forEach((element) => {
        const value =
          selected === "annual" ? element.dataset.annual : element.dataset.monthly;
        if (value) element.textContent = value;
      });
    };

    billingButtons.forEach((button) => {
      const handler = () => onBillingClick(button);
      button.addEventListener("click", handler);
      cleanupFns.push(() => button.removeEventListener("click", handler));
    });

    // FAQ accordion (toggle open + close)
    faqQuestions.forEach((question) => {
      const handler = () => {
        const faqItem = question.parentElement as HTMLElement | null;
        const answer = question.nextElementSibling as HTMLElement | null;
        if (!faqItem || !answer) return;

        const isOpen = faqItem.classList.contains("active");

        // Close all items first (including the clicked one), then re-open if needed.
        faqQuestions.forEach((otherQuestion) => {
          const otherItem = otherQuestion.parentElement as HTMLElement | null;
          const otherAnswer = otherQuestion.nextElementSibling as HTMLElement | null;
          if (!otherItem || !otherAnswer) return;

          otherItem.classList.remove("active");
          otherQuestion.setAttribute("aria-expanded", "false");
          otherAnswer.style.maxHeight = "0px";
        });

        if (!isOpen) {
          faqItem.classList.add("active");
          question.setAttribute("aria-expanded", "true");
          answer.style.maxHeight = `${answer.scrollHeight}px`;
        }
      };

      question.addEventListener("click", handler);
      cleanupFns.push(() => question.removeEventListener("click", handler));
    });

    // Stats counters: animate when scrolled into view
    const counterObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.55 }
    );
    counters.forEach((counter) => counterObserver.observe(counter));
    cleanupFns.push(() => counterObserver.disconnect());

    // Contact form validation + submit (Formspree)
    if (contactForm && formStatus) {
      const onSubmit = async (event: Event) => {
        event.preventDefault();

        const formData = new FormData(contactForm);
        const name = String(formData.get("name") || "").trim();
        const email = String(formData.get("email") || "").trim();
        const businessName = String(formData.get("businessName") || "").trim();
        const locations = String(formData.get("locations") || "").trim();
        const message = String(formData.get("message") || "").trim();

        if (!name || !email || !businessName || !locations || !message) {
          formStatus.textContent = "Please complete all required fields before submitting.";
          formStatus.className = "form-status error";
          return;
        }

        if (!validateEmail(email)) {
          formStatus.textContent = "Please enter a valid email address.";
          formStatus.className = "form-status error";
          return;
        }

        try {
          const response = await fetch(contactForm.action, {
            method: "POST",
            body: formData,
            headers: { Accept: "application/json" },
          });

          if (!response.ok) throw new Error("Form submit failed");

          contactForm.reset();
          formStatus.textContent =
            "Thanks! Your message has been sent successfully. We will get back to you soon.";
          formStatus.className = "form-status success";
        } catch (error) {
          // Helps debugging if Formspree is not configured yet.
          console.error(error);
          formStatus.textContent =
            "Form submission is not active yet. Replace the Formspree URL with your real form code.";
          formStatus.className = "form-status error";
        }
      };

      contactForm.addEventListener("submit", onSubmit);
      cleanupFns.push(() => contactForm.removeEventListener("submit", onSubmit));
    }

    // Email capture bar validation (fake submit in this static preview)
    if (earlyAccessForm && earlyAccessStatus) {
      const onEarlySubmit = (event: Event) => {
        event.preventDefault();
        const input = earlyAccessForm.querySelector<HTMLInputElement>("input[type='email']");
        const email = (input?.value || "").trim();

        if (!validateEmail(email)) {
          earlyAccessStatus.textContent = "Please enter a valid business email.";
          earlyAccessStatus.className = "form-status error";
          return;
        }

        earlyAccessForm.reset();
        earlyAccessStatus.textContent = `Thanks! We will notify ${email} about ReplyIQ updates.`;
        earlyAccessStatus.className = "form-status success";
      };

      earlyAccessForm.addEventListener("submit", onEarlySubmit);
      cleanupFns.push(() => earlyAccessForm.removeEventListener("submit", onEarlySubmit));
    }

    return () => {
      cleanupFns.forEach((fn) => fn());
    };
  }, []);

  return null;
}

