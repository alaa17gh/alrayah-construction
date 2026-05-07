// Alrayah Contracting - Interactive JavaScript

document.addEventListener('DOMContentLoaded', function() {
  // Init AOS (loaded with defer, so it's ready by DOMContentLoaded)
  if (typeof AOS !== 'undefined') {
    AOS.init({ duration: 1000, once: true, offset: 100 });
  }

  // Loading overlay
  const loadingHTML = `
    <div class="loading-overlay">
      <div class="loading-spinner">
        <div class="spinner"></div>
        <p>Loading...</p>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('afterbegin', loadingHTML);
  const loadingOverlay = document.querySelector('.loading-overlay');
  if (loadingOverlay) {
    window.addEventListener('load', function() {
      setTimeout(() => {
        loadingOverlay.style.opacity = '0';
        setTimeout(() => { loadingOverlay.style.display = 'none'; }, 500);
      }, 500);
    });
  }

  // Smooth scroll nav links + close mobile menu
  document.querySelectorAll('nav a[href^="#"]').forEach((link) => {
    link.addEventListener('click', function(event) {
      event.preventDefault();
      const targetSection = document.querySelector(this.getAttribute('href'));
      if (targetSection) {
        targetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      if (nav && mobileMenuBtn) {
        nav.classList.remove('active');
        mobileMenuBtn.classList.remove('active');
      }
    });
  });

  // Mobile menu toggle
  const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
  const nav = document.querySelector('nav');
  if (mobileMenuBtn && nav) {
    mobileMenuBtn.addEventListener('click', function() {
      nav.classList.toggle('active');
      this.classList.toggle('active');
    });
  }

  // Scroll-to-top button
  const scrollTopBtn = document.createElement('button');
  scrollTopBtn.className = 'scroll-to-top';
  scrollTopBtn.innerHTML = '<i class="fas fa-arrow-up"></i>';
  document.body.appendChild(scrollTopBtn);
  scrollTopBtn.addEventListener('click', function() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // Single throttled scroll handler using RAF
  const header = document.querySelector('header');
  const heroSection = document.querySelector('.hero');
  let lastScrollTop = 0;
  let scrollTicking = false;

  window.addEventListener('scroll', function() {
    if (!scrollTicking) {
      requestAnimationFrame(function() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;

        if (header) {
          if (scrollTop > lastScrollTop && scrollTop > 100 && (!nav || !nav.classList.contains('active'))) {
            header.style.transform = 'translateY(-100%)';
          } else {
            header.style.transform = 'translateY(0)';
          }
          header.style.backgroundColor = scrollTop > 50 ? 'rgba(29, 53, 87, 0.95)' : '#1d3557';
          header.style.backdropFilter = scrollTop > 50 ? 'blur(10px)' : 'none';
        }

        if (heroSection) {
          heroSection.style.transform = `translateY(${scrollTop * -0.5}px)`;
        }

        if (scrollTop > 300) {
          scrollTopBtn.classList.add('visible');
        } else {
          scrollTopBtn.classList.remove('visible');
        }

        lastScrollTop = scrollTop;
        scrollTicking = false;
      });
      scrollTicking = true;
    }
  }, { passive: true });

  // Counter animation using RAF (replaces recursive 1ms setTimeout)
  function animateCounter(counter) {
    const target = +counter.getAttribute('data-target');
    if (!target) return;
    const duration = 1500;
    const startTime = performance.now();

    function update(now) {
      const progress = Math.min((now - startTime) / duration, 1);
      counter.innerText = Math.ceil(progress * target);
      if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
  }

  // Reveal + counter trigger via IntersectionObserver
  const revealElements = document.querySelectorAll(
    '.hero-text, .hero-image, .stats-section, section h2, .service-card, .project-card, #about, .contact-info, .contact-form, .contact-item, footer'
  );
  revealElements.forEach((el) => el.classList.add('reveal'));

  const observer = new IntersectionObserver(function(entries) {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('animate');
        entry.target.querySelectorAll('.counter').forEach((counter) => {
          if (!counter.classList.contains('animated')) {
            counter.classList.add('animated');
            animateCounter(counter);
          }
        });
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -100px 0px' });

  revealElements.forEach((el) => observer.observe(el));

  // Gallery modal
  const modal = document.createElement('div');
  modal.className = 'modal';
  modal.innerHTML = `
    <div class="modal-content">
      <span class="close-modal">&times;</span>
      <img class="modal-image" src="" alt="">
      <div class="modal-caption"></div>
    </div>
  `;
  document.body.appendChild(modal);

  const modalImg = modal.querySelector('.modal-image');
  const modalCaption = modal.querySelector('.modal-caption');
  const closeModal = modal.querySelector('.close-modal');

  document.querySelectorAll('.gallery img').forEach((img) => {
    img.addEventListener('click', function() {
      modal.style.display = 'block';
      modalImg.src = this.src;
      modalCaption.textContent = this.alt;
      document.body.style.overflow = 'hidden';
    });
  });

  closeModal.addEventListener('click', function() {
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
  });

  modal.addEventListener('click', function(event) {
    if (event.target === modal) {
      modal.style.display = 'none';
      document.body.style.overflow = 'auto';
    }
  });

  // Typewriter effect
  const heroText = document.querySelector('.hero-text h2');
  if (heroText) {
    const text = heroText.textContent;
    heroText.textContent = '';
    let index = 0;
    function typeWriter() {
      if (index < text.length) {
        heroText.textContent += text.charAt(index);
        index += 1;
        setTimeout(typeWriter, 100);
      }
    }
    setTimeout(typeWriter, 1000);
  }

  // Contact form
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', function(event) {
      event.preventDefault();
      const name = document.getElementById('name').value;
      const email = document.getElementById('email').value;
      const message = document.getElementById('message').value;
      const submitBtn = contactForm.querySelector('button[type="submit"]');

      if (name && email && message) {
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Sending...';
        submitBtn.disabled = true;
        setTimeout(() => {
          alert('Thank you for your message! We will get back to you soon.');
          contactForm.reset();
          submitBtn.textContent = originalText;
          submitBtn.disabled = false;
        }, 2000);
      } else {
        alert('Please fill in all fields.');
      }
    });
  }
});
