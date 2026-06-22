document.addEventListener('DOMContentLoaded', () => {
  
  // 1. PRELOADER DISMISSAL
  const preloader = document.getElementById('preloader');
  setTimeout(() => {
    preloader.style.opacity = '0';
    setTimeout(() => {
      preloader.style.display = 'none';
      // Trigger scroll checks for reveal animations on startup
      fillBars();
      animateActiveNavLink();
    }, 500);
  }, 2200);

  // 2. STICKY NAVBAR & ACTIVE NAV LINK
  const header = document.querySelector('.header');
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  window.addEventListener('scroll', () => {
    header.classList.toggle('sticky', window.scrollY > 50);
    animateActiveNavLink();
    fillBars();
  });

  function animateActiveNavLink() {
    let currentId = '';
    const scrollPos = window.scrollY + 120;

    sections.forEach(sec => {
      const top = sec.offsetTop;
      const height = sec.offsetHeight;
      if (scrollPos >= top && scrollPos < top + height) {
        currentId = sec.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      const href = link.getAttribute('href');
      if (href === '#' && currentId === '') {
        link.classList.add('active');
      } else if (href === `#${currentId}`) {
        link.classList.add('active');
      }
    });
  }

  // 3. MOBILE MENU TOGGLE
  const navToggle = document.querySelector('.mobile-nav-toggle');
  const navMenu = document.querySelector('.nav-menu');

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      navMenu.classList.toggle('active');
      const icon = navToggle.querySelector('i');
      if (icon) {
        icon.classList.toggle('bi-list');
        icon.classList.toggle('bi-x');
      }
    });

    // Close menu when clicking link
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('active');
        const icon = navToggle.querySelector('i');
        if (icon) {
          icon.classList.add('bi-list');
          icon.classList.remove('bi-x');
        }
      });
    });
  }

  // 4. INTERACTIVE 3D PARTICLE SPHERE (HTML5 CANVAS)
  const canvas = document.getElementById('tech-visual-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let width = (canvas.width = canvas.parentElement.clientWidth);
    let height = (canvas.height = canvas.parentElement.clientWidth);
    
    // Scale on resize
    window.addEventListener('resize', () => {
      if (canvas.parentElement) {
        width = canvas.width = canvas.parentElement.clientWidth;
        height = canvas.height = canvas.parentElement.clientWidth;
      }
    });

    const particles = [];
    const particleCount = 70;
    const sphereRadius = Math.min(width, height) * 0.38;
    let rotationX = 0.003;
    let rotationY = 0.005;

    // Mouse movement response
    let mouse = { x: 0, y: 0, active: false };
    canvas.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left - width / 2;
      mouse.y = e.clientY - rect.top - height / 2;
      mouse.active = true;
    });

    canvas.addEventListener('mouseleave', () => {
      mouse.active = false;
    });

    // Generate Points on a Sphere (Fibonacci Lattice)
    for (let i = 0; i < particleCount; i++) {
      const theta = Math.acos(1 - 2 * (i + 0.5) / particleCount);
      const phi = Math.PI * (1 + Math.sqrt(5)) * (i + 0.5);

      particles.push({
        x3d: sphereRadius * Math.sin(theta) * Math.cos(phi),
        y3d: sphereRadius * Math.sin(theta) * Math.sin(phi),
        z3d: sphereRadius * Math.cos(theta),
        projX: 0,
        projY: 0,
        projScale: 0
      });
    }

    // 3D Rotation Math helper
    function rotateX(point, angle) {
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const y1 = point.y3d * cos - point.z3d * sin;
      const z1 = point.y3d * sin + point.z3d * cos;
      point.y3d = y1;
      point.z3d = z1;
    }

    function rotateY(point, angle) {
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const x1 = point.x3d * cos - point.z3d * sin;
      const z1 = point.x3d * sin + point.z3d * cos;
      point.x3d = x1;
      point.z3d = z1;
    }

    // Main animation loop
    function animate() {
      ctx.clearRect(0, 0, width, height);

      // Center visual glow
      const glowGrad = ctx.createRadialGradient(
        width / 2, height / 2, 0,
        width / 2, height / 2, sphereRadius * 1.2
      );
      glowGrad.addColorStop(0, 'rgba(124, 58, 237, 0.05)');
      glowGrad.addColorStop(1, 'rgba(124, 58, 237, 0)');
      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      ctx.arc(width / 2, height / 2, sphereRadius * 1.2, 0, Math.PI * 2);
      ctx.fill();

      // Slightly rotate based on mouse interaction
      let currentRotX = rotationX;
      let currentRotY = rotationY;
      if (mouse.active) {
        currentRotY += mouse.x * 0.00004;
        currentRotX -= mouse.y * 0.00004;
      }

      // Project particles
      particles.forEach((p) => {
        rotateX(p, currentRotX);
        rotateY(p, currentRotY);

        // Perspective scaling
        const fov = 350;
        const cameraDistance = sphereRadius * 1.5;
        p.projScale = fov / (fov + p.z3d + cameraDistance);
        p.projX = (p.x3d * p.projScale) + width / 2;
        p.projY = (p.y3d * p.projScale) + height / 2;
      });

      // Draw Connections (Lines)
      ctx.lineWidth = 0.5;
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].projX - particles[j].projX;
          const dy = particles[i].projY - particles[j].projY;
          const dist = Math.sqrt(dx * dx + dy * dy);

          // Connect points that are physically close on canvas projection
          const maxDist = sphereRadius * 0.45;
          if (dist < maxDist) {
            const alpha = (1 - (dist / maxDist)) * 0.18;
            ctx.strokeStyle = `rgba(124, 58, 237, ${alpha})`;
            ctx.beginPath();
            ctx.moveTo(particles[i].projX, particles[i].projY);
            ctx.lineTo(particles[j].projX, particles[j].projY);
            ctx.stroke();
          }
        }
      }

      // Draw Particles
      particles.forEach((p) => {
        const radius = Math.max(1, p.projScale * 3.5);
        // Alpha based on depth
        const depthAlpha = Math.max(0.1, (p.z3d + sphereRadius) / (sphereRadius * 2));
        ctx.fillStyle = `rgba(124, 58, 237, ${depthAlpha * 0.85})`;
        ctx.beginPath();
        ctx.arc(p.projX, p.projY, radius, 0, Math.PI * 2);
        ctx.fill();

        // Small pulse ring around closer particles
        if (p.z3d > sphereRadius * 0.3) {
          ctx.strokeStyle = `rgba(124, 58, 237, ${depthAlpha * 0.15})`;
          ctx.lineWidth = 0.5;
          ctx.beginPath();
          ctx.arc(p.projX, p.projY, radius * 2.2, 0, Math.PI * 2);
          ctx.stroke();
        }
      });

      requestAnimationFrame(animate);
    }
    
    animate();
  }

  // 5. PROGRESS BARS ANIMATION
  function fillBars() {
    const progressBars = document.querySelectorAll('.progress-bar-fill');
    progressBars.forEach(bar => {
      const rect = bar.getBoundingClientRect();
      if (rect.top < window.innerHeight - 30 && rect.bottom > 0) {
        bar.style.width = bar.getAttribute('data-percentage') + '%';
      }
    });
  }

  // 6. CONTACT FORM AJAX HANDLER
  const contactForm = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');
  
  if (contactForm && formStatus) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const originalText = submitBtn.querySelector('span').innerText;
      
      submitBtn.disabled = true;
      submitBtn.querySelector('span').innerText = 'Sending...';

      const payload = {
        name: document.getElementById('form-name').value,
        email: document.getElementById('form-email').value,
        message: document.getElementById('form-message').value
      };

      try {
        const res = await fetch('/api/messages', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(payload)
        });

        const data = await res.json();
        
        if (res.ok) {
          formStatus.className = 'form-status success';
          formStatus.innerText = data.message || 'Thank you! Your message has been sent successfully.';
          contactForm.reset();
        } else {
          formStatus.className = 'form-status error';
          formStatus.innerText = data.error || 'Something went wrong. Please check your inputs.';
        }
      } catch (err) {
        console.error('Contact submission error:', err);
        formStatus.className = 'form-status error';
        formStatus.innerText = 'Unable to send message due to a connection error.';
      } finally {
        submitBtn.disabled = false;
        submitBtn.querySelector('span').innerText = originalText;
      }
    });
  }

  // 7. DYNAMIC CMS DATA BINDING
  async function loadCMSData() {
    try {
      const res = await fetch('/api/settings');
      if (res.ok) {
        const settings = await res.json();
        applyCMSContent(settings);
      }
    } catch (err) {
      console.warn('Could not contact CMS Settings API. Rendering static defaults.');
    }

    // Fetch Skills
    try {
      const res = await fetch('/api/skills');
      if (res.ok) {
        const skills = await res.json();
        if (skills && skills.length > 0) {
          renderSkills(skills);
        }
      }
    } catch (err) {
      console.warn('Skills load failure.');
    }

    // Fetch Projects
    try {
      const res = await fetch('/api/projects');
      if (res.ok) {
        const projects = await res.json();
        if (projects && projects.length > 0) {
          renderProjects(projects);
        }
      }
    } catch (err) {
      console.warn('Projects load failure.');
    }

    // Fetch Services
    try {
      const res = await fetch('/api/services');
      if (res.ok) {
        const services = await res.json();
        if (services && services.length > 0) {
          renderServices(services);
        }
      }
    } catch (err) {
      console.warn('Services load failure.');
    }

    // Fetch Testimonials
    try {
      const res = await fetch('/api/testimonials');
      if (res.ok) {
        const testimonials = await res.json();
        if (testimonials && testimonials.length > 0) {
          renderTestimonials(testimonials);
        }
      }
    } catch (err) {
      console.warn('Testimonials load failure.');
    }

    // Fetch Pricing plans
    try {
      const res = await fetch('/api/pricing');
      if (res.ok) {
        const pricing = await res.json();
        if (pricing && pricing.length > 0) {
          renderPricing(pricing);
        }
      }
    } catch (err) {
      console.warn('Pricing plans load failure.');
    }
  }

  // Apply General Settings
  function applyCMSContent(s) {
    if (!s) return;

    // Document Titles & Logos
    document.title = `${s.websiteName} | ${s.hero.name} - ${s.hero.role}`;
    
    const fav = document.getElementById('fav-icon');
    if (fav && s.faviconUrl) fav.href = s.faviconUrl;

    const navLogo = document.getElementById('nav-logo');
    if (navLogo) navLogo.innerText = s.logoText;

    const footerLogo = document.getElementById('footer-logo');
    if (footerLogo) footerLogo.innerText = s.logoText;

    const preloaderText = document.getElementById('preloader-text');
    if (preloaderText) preloaderText.innerText = s.logoText;

    // Brand color overrides
    if (s.colors && s.colors.primary) {
      document.documentElement.style.setProperty('--primary-purple', s.colors.primary);
      // Generate transparent tint dynamically for drop shadows
      const r = parseInt(s.colors.primary.slice(1, 3), 16);
      const g = parseInt(s.colors.primary.slice(3, 5), 16);
      const b = parseInt(s.colors.primary.slice(5, 7), 16);
      document.documentElement.style.setProperty('--primary-purple-glow', `rgba(${r}, ${g}, ${b}, 0.15)`);
    }

    // Hero Section updates
    const heroIntro = document.getElementById('hero-intro');
    if (heroIntro) heroIntro.innerText = s.hero.intro;

    const heroName = document.getElementById('hero-name');
    if (heroName) heroName.innerText = s.hero.name;

    const heroRole = document.getElementById('hero-role');
    if (heroRole) heroRole.innerText = s.hero.role;

    const heroDesc = document.getElementById('hero-desc');
    if (heroDesc) heroDesc.innerText = s.hero.description;

    const heroBtn = document.getElementById('hero-btn');
    if (heroBtn) {
      heroBtn.innerText = s.hero.buttonText;
      heroBtn.href = s.hero.buttonUrl;
    }
    
    const navCtaBtn = document.getElementById('nav-cta-btn');
    if (navCtaBtn) {
      navCtaBtn.innerText = s.hero.buttonText;
      navCtaBtn.href = s.hero.buttonUrl;
    }

    // About Section
    const aboutTitle = document.getElementById('about-title');
    if (aboutTitle) aboutTitle.innerText = s.about.title;

    const aboutContent = document.getElementById('about-content');
    if (aboutContent) aboutContent.innerText = s.about.content;

    const profileWrapper = document.getElementById('profile-image-wrapper');
    if (profileWrapper) {
      if (s.about.image) {
        profileWrapper.innerHTML = `<img src="${s.about.image}" class="profile-image-loaded" alt="${s.hero.name}">`;
        profileWrapper.style.border = 'none';
        profileWrapper.style.padding = '0';
      } else {
        profileWrapper.innerHTML = `
          <i class="bi bi-image"></i>
          <span class="placeholder-text">Profile Image Will Be Added From Admin Dashboard</span>
        `;
        profileWrapper.style.border = '2px dashed var(--border-color)';
        profileWrapper.style.padding = '2.5rem';
      }
    }

    // CTA Section
    const ctaTitle = document.getElementById('cta-title');
    if (ctaTitle) ctaTitle.innerText = s.cta.title;

    const ctaDesc = document.getElementById('cta-desc');
    if (ctaDesc) ctaDesc.innerText = s.cta.description;

    const ctaEmail = document.getElementById('cta-email');
    if (ctaEmail) ctaEmail.href = `mailto:${s.cta.email}`;

    const ctaWhatsapp = document.getElementById('cta-whatsapp');
    if (ctaWhatsapp) ctaWhatsapp.href = `https://wa.me/${s.cta.whatsapp.replace(/\+/g, '')}`;

    // Contact Section
    const contactTitle = document.getElementById('contact-title');
    if (contactTitle) contactTitle.innerText = s.contact.title;

    const contactText = document.getElementById('contact-text');
    if (contactText) contactText.innerText = s.contact.text;

    const contactEmailLink = document.getElementById('contact-email-link');
    if (contactEmailLink) {
      contactEmailLink.href = `mailto:${s.contact.email}`;
      contactEmailLink.innerText = s.contact.email;
    }

    const contactWhatsappLink = document.getElementById('contact-whatsapp-link');
    if (contactWhatsappLink) {
      contactWhatsappLink.href = `https://wa.me/${s.contact.whatsapp.replace(/\+/g, '')}`;
    }

    // Follow Me Section & footer links
    const socialPlatforms = ['linkedin', 'github', 'instagram', 'facebook', 'snapchat', 'tiktok'];
    socialPlatforms.forEach(plat => {
      const socialEl = document.getElementById(`social-${plat}`);
      if (socialEl && s.socials[plat]) {
        socialEl.href = s.socials[plat];
      }

      const footerSocialEl = document.getElementById(`footer-social-${plat}`);
      if (footerSocialEl && s.socials[plat]) {
        footerSocialEl.href = s.socials[plat];
      }
    });

    // Footer
    const footerAboutText = document.getElementById('footer-about-text');
    if (footerAboutText) footerAboutText.innerText = s.footer.aboutText;

    const footerCopyright = document.getElementById('footer-copyright');
    if (footerCopyright) footerCopyright.innerText = s.footer.copyrightText;
  }

  // Render Skills
  function renderSkills(skills) {
    const container = document.getElementById('skills-container');
    if (!container) return;

    container.innerHTML = skills.map(skill => `
      <div class="skill-card">
        <div class="skill-info">
          <span class="skill-name">${skill.name}</span>
          <span class="skill-percentage">${skill.percentage}%</span>
        </div>
        <div class="progress-bar-track">
          <div class="progress-bar-fill" data-percentage="${skill.percentage}"></div>
        </div>
      </div>
    `).join('');
    
    // Trigger scroll check to animate skills
    setTimeout(fillBars, 100);
  }

  // Render Projects
  function renderProjects(projects) {
    const container = document.getElementById('projects-container');
    if (!container) return;

    container.innerHTML = projects.map(proj => {
      const isComingSoon = proj.status.toLowerCase().includes('coming');
      const statusClass = isComingSoon ? 'status-coming-soon' : (proj.status.toLowerCase() === 'draft' ? 'status-draft' : 'status-live');
      
      const techTags = proj.technologies.map(t => `<span class="tech-tag">${t}</span>`).join('');
      
      return `
        <div class="project-card">
          <div class="project-image-wrapper">
            <img src="${proj.image || '/img/portfolio_mockup.svg'}" class="project-image" alt="${proj.title}" onerror="this.src='/img/portfolio_mockup.svg'">
            <span class="project-status ${statusClass}">${proj.status}</span>
          </div>
          <div class="project-info">
            <h3 class="project-title">${proj.title}</h3>
            <p class="project-description">${proj.description}</p>
            <div class="project-technologies">
              ${techTags}
            </div>
            ${isComingSoon 
              ? `<button class="btn project-btn" disabled>Coming Soon</button>`
              : `<a href="${proj.url || '#'}" target="_blank" class="btn project-btn">View Project</a>`
            }
          </div>
        </div>
      `;
    }).join('');
  }

  // Render Services
  function renderServices(services) {
    const container = document.getElementById('services-container');
    if (!container) return;

    container.innerHTML = services.map(srv => {
      // Map basic icon keys to bootstrap icons
      let biIconClass = `bi-${srv.icon}`;
      
      return `
        <div class="service-card">
          <div class="service-icon-box">
            <i class="bi ${biIconClass}"></i>
          </div>
          <h3 class="service-title">${srv.title}</h3>
          <p class="service-desc">${srv.description}</p>
        </div>
      `;
    }).join('');
  }

  // Render Testimonials
  function renderTestimonials(testimonials) {
    const container = document.getElementById('testimonials-container');
    if (!container) return;

    container.innerHTML = testimonials.map(test => {
      const stars = Array(test.rating).fill('<i class="bi bi-star-fill"></i>').join('') +
                    Array(5 - test.rating).fill('<i class="bi bi-star"></i>').join('');
      
      // Default letter icon if no photo exists
      const photoTag = test.image 
        ? `<img src="${test.image}" class="client-photo" alt="${test.clientName}">`
        : `<div class="client-photo" style="display:flex;justify-content:center;align-items:center;background:var(--primary-purple-glow);color:var(--primary-purple);font-weight:bold;font-family:'Outfit'">${test.clientName[0]}</div>`;

      return `
        <div class="testimonial-card">
          <div class="client-rating">
            ${stars}
          </div>
          <p class="client-review">"${test.review}"</p>
          <div class="client-profile">
            ${photoTag}
            <div class="client-meta">
              <h5>${test.clientName}</h5>
              <span>${test.profession}</span>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  // Render Pricing
  function renderPricing(pricing) {
    const container = document.getElementById('pricing-container');
    if (!container) return;

    container.innerHTML = pricing.map(plan => {
      const recClass = plan.isFeatured ? 'recommended' : '';
      const buttonClass = plan.isFeatured ? 'btn-primary' : 'btn-white';
      
      const featuresHTML = plan.features.map(feat => `
        <li><i class="bi bi-check-circle-fill"></i> ${feat}</li>
      `).join('');

      return `
        <div class="pricing-card ${recClass}">
          ${plan.isFeatured ? `<span class="recommended-tag">Standard (Recommended)</span>` : ''}
          <div class="pricing-header">
            <h3 class="pricing-title">${plan.title}</h3>
            <div class="pricing-price">${plan.price}</div>
            <span class="pricing-period">per ${plan.period || 'project'}</span>
          </div>
          <ul class="pricing-features">
            ${featuresHTML}
          </ul>
          <div class="pricing-action">
            <a href="#contact" class="btn ${buttonClass} btn-block">Get Started</a>
          </div>
        </div>
      `;
    }).join('');
  }

  // Run startup routine
  loadCMSData();
});
