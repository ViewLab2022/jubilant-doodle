const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}[character]));

const isGithubRepositoryUrl = (value) => {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && url.hostname === 'github.com';
  } catch {
    return false;
  }
};

let projectState = { status: 'loading', projects: [], filter: 'all' };

const renderProjects = (projectsGrid) => {
  if (projectState.status === 'loading') {
    projectsGrid.innerHTML = '<p class="projects-status">로딩 중...</p>';
    return;
  }

  if (projectState.status === 'error') {
    projectsGrid.innerHTML = `
      <div class="projects-status">
        <p>프로젝트를 불러올 수 없습니다.</p>
        <button class="button secondary retry-projects" type="button">다시 시도</button>
      </div>
    `;
    projectsGrid.querySelector('.retry-projects').addEventListener('click', loadGithubProjects);
    return;
  }

  if (projectState.status === 'empty') {
    projectsGrid.innerHTML = '<p class="projects-status">표시할 프로젝트가 없습니다.</p>';
    return;
  }

  const filteredProjects = projectState.filter === 'all'
    ? projectState.projects
    : projectState.projects.filter(({ topics }) => Array.isArray(topics) && topics.includes(projectState.filter));

  if (filteredProjects.length === 0) {
    projectsGrid.innerHTML = '<p class="projects-status">선택한 언어 태그가 있는 프로젝트가 없습니다.</p>';
    return;
  }

  projectsGrid.innerHTML = filteredProjects.map(({
    name,
    description,
    html_url: htmlUrl,
    language,
    stargazers_count: stars,
  }, index) => `
    <article class="project-card">
      <div class="project-preview preview-${index % 3}">
        <span>${String(index + 1).padStart(2, '0')}</span>
        <div class="preview-window">
          <i></i><i></i><i></i>
          <div class="preview-lines"><b></b><b></b><b></b></div>
        </div>
      </div>
      <div class="project-content">
        <div class="project-meta">
          <span>${escapeHTML(language || 'Project')}</span>
          ${stars > 0 ? `<span>★ ${Number(stars)}</span>` : ''}
        </div>
        <h3>${escapeHTML(name)}</h3>
        <p>${escapeHTML(description || 'GitHub에서 호스팅 중인 프로젝트입니다.')}</p>
        <a href="${escapeHTML(htmlUrl)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHTML(name)} GitHub 저장소 열기">
          저장소 보기 <span aria-hidden="true">→</span>
        </a>
      </div>
    </article>
  `).join('');
};

const loadGithubProjects = async () => {
  const projectsGrid = document.querySelector('.projects-grid');
  if (!projectsGrid) return;

  projectState = { ...projectState, status: 'loading', projects: [] };
  renderProjects(projectsGrid);

  try {
    const repositoriesResponse = await fetch('https://api.github.com/users/ViewLab2022/repos?sort=updated&per_page=30');

    if (!repositoriesResponse.ok) {
      throw new Error(`GitHub API request failed (${repositoriesResponse.status})`);
    }

    const repositories = await repositoriesResponse.json();

    const visibleProjects = repositories
      .filter(({ fork, html_url: htmlUrl }) => !fork && isGithubRepositoryUrl(htmlUrl))
      .slice(0, 6);

    projectState = visibleProjects.length
      ? { ...projectState, status: 'success', projects: visibleProjects }
      : { ...projectState, status: 'empty', projects: [] };
    renderProjects(projectsGrid);
  } catch (error) {
    console.error('GitHub 프로젝트를 불러오는 중 오류가 발생했습니다.', error);
    projectState = { ...projectState, status: 'error', projects: [] };
    renderProjects(projectsGrid);
  }
};

function initializePortfolioInteractions() {
  document.documentElement.classList.add('js-ready');
  const menuButton = document.querySelector('.menu-button');
  const navLinks = document.querySelector('.nav-links');
  const themeToggle = document.querySelector('.theme-toggle');
  const contactForm = document.querySelector('.contact-form');
  const formStatus = document.querySelector('.form-status');
  const navItems = document.querySelectorAll('.nav-links a');
  const formInputs = document.querySelectorAll('.contact-form input, .contact-form textarea');
  const formFields = {
    name: document.querySelector('#name'),
    email: document.querySelector('#email'),
    message: document.querySelector('#message'),
  };
  const fieldErrors = {
    name: document.querySelector('#name-error'),
    email: document.querySelector('#email-error'),
    message: document.querySelector('#message-error'),
  };
  const scrollTopButton = document.querySelector('.scroll-top');
  const projectFilterButtons = document.querySelectorAll('[data-project-filter]');
  const formState = {
    errors: { name: '', email: '', message: '' },
    status: '',
    statusType: '',
    isSubmitting: false,
  };

  const renderFormState = () => {
    Object.entries(formState.errors).forEach(([fieldName, error]) => {
      const field = formFields[fieldName];
      const errorElement = fieldErrors[fieldName];
      if (field && errorElement) {
        errorElement.textContent = error;
        field.setAttribute('aria-invalid', String(Boolean(error)));
      }
    });
    if (formStatus) {
      formStatus.textContent = formState.status;
      formStatus.dataset.status = formState.statusType;
      formStatus.setAttribute('role', formState.statusType === 'error' ? 'alert' : 'status');
    }
    if (contactForm) {
      contactForm.setAttribute('aria-busy', String(formState.isSubmitting));
      const submitButton = contactForm.querySelector('button[type="submit"]');
      if (submitButton) submitButton.disabled = formState.isSubmitting;
    }
  };

  const themeState = { current: localStorage.getItem('theme') || 'light' };

  const renderProjectFilters = () => {
    projectFilterButtons.forEach((button) => {
      const isActive = button.dataset.projectFilter === projectState.filter;
      button.classList.toggle('active', isActive);
      button.setAttribute('aria-pressed', String(isActive));
    });
  };

  projectFilterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      projectState = { ...projectState, filter: button.dataset.projectFilter };
      renderProjectFilters();
      const projectsGrid = document.querySelector('.projects-grid');
      if (projectsGrid) renderProjects(projectsGrid);
    });
  });
  renderProjectFilters();

  if (themeToggle) {
    const renderTheme = () => {
      const isDark = themeState.current === 'dark';
      document.documentElement.setAttribute('data-theme', themeState.current);
      localStorage.setItem('theme', themeState.current);
      themeToggle.textContent = isDark ? '☀' : '☾';
      themeToggle.setAttribute('aria-label', isDark ? '라이트 모드로 전환' : '다크 모드로 전환');
    };

    renderTheme();
    themeToggle.addEventListener('click', () => {
      themeState.current = themeState.current === 'dark' ? 'light' : 'dark';
      renderTheme();
    });
  }

  if (menuButton && navLinks) {
    menuButton.addEventListener('click', () => {
      navLinks.classList.toggle('active');
      const isOpen = navLinks.classList.toggle('open');
      menuButton.setAttribute('aria-expanded', String(isOpen));
    });

    navItems.forEach((item) => {
      item.addEventListener('click', () => {
        navLinks.classList.remove('open');
        navLinks.classList.remove('active');
        menuButton.setAttribute('aria-expanded', 'false');
      });
    });
  }

  navItems.forEach((item) => {
    item.addEventListener('click', (event) => {
      const targetId = item.getAttribute('href');
      const target = targetId ? document.querySelector(targetId) : null;
      if (target) {
        event.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  if (contactForm && formStatus) {
    contactForm.addEventListener('submit', async (event) => {
      event.preventDefault();

      const formData = new FormData(contactForm);
      const name = String(formData.get('name') || '').trim();
      const email = String(formData.get('email') || '').trim();
      const message = String(formData.get('message') || '').trim();
      const emailIsValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      const errors = {
        name: name ? '' : '이름을 입력해주세요.',
        email: !email ? '이메일을 입력해주세요.' : emailIsValid ? '' : '올바른 이메일 주소를 입력해주세요.',
        message: message ? '' : '메시지를 입력해주세요.',
      };
      formState.errors = errors;
      const firstInvalidField = Object.keys(errors).find((fieldName) => errors[fieldName]);
      if (firstInvalidField) {
        formState.status = '';
        formState.statusType = '';
        renderFormState();
        formFields[firstInvalidField]?.focus();
        return;
      }

      const endpointValue = contactForm.dataset.formspreeEndpoint;
      let endpoint;
      try {
        endpoint = new URL(endpointValue);
      } catch {
        endpoint = null;
      }
      if (
        !endpoint
        || endpoint.protocol !== 'https:'
        || endpoint.hostname !== 'formspree.io'
        || !/^\/f\/[A-Za-z0-9]+\/?$/.test(endpoint.pathname)
      ) {
        formState.status = '메일 전송 설정이 필요합니다. Formspree 엔드포인트를 설정해주세요.';
        formState.statusType = 'error';
        renderFormState();
        return;
      }

      formState.status = '메시지를 전송하고 있습니다...';
      formState.statusType = 'pending';
      formState.isSubmitting = true;
      renderFormState();

      try {
        const response = await fetch(endpoint.href, {
          method: 'POST',
          headers: { Accept: 'application/json' },
          body: new FormData(contactForm),
        });
        if (!response.ok) {
          throw new Error(`Formspree request failed (${response.status})`);
        }

        contactForm.reset();
        formState.errors = { name: '', email: '', message: '' };
        formState.status = '문의가 전송되었습니다. 연락드리겠습니다.';
        formState.statusType = 'success';
      } catch (error) {
        console.error('문의 메일을 전송하지 못했습니다.', error);
        formState.status = '전송에 실패했습니다. 잠시 후 다시 시도해주세요.';
        formState.statusType = 'error';
      } finally {
        formState.isSubmitting = false;
        renderFormState();
      }
    });
  }

  renderFormState();

  formInputs.forEach((input) => {
    input.addEventListener('input', () => {
      const fieldName = input.name;
      if (formState.errors[fieldName]) {
        const value = input.value.trim();
        const isEmail = fieldName === 'email';
        const isValid = value && (!isEmail || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value));
        if (isValid) {
          formState.errors[fieldName] = '';
        } else if (isEmail && value) {
          formState.errors[fieldName] = '올바른 이메일 주소를 입력해주세요.';
        }
      }
      formState.status = '';
      formState.statusType = '';
      renderFormState();
    });
  });

  window.addEventListener('scroll', () => {
    const header = document.querySelector('.site-header');
    if (header) {
      header.classList.toggle('scrolled', window.scrollY >= 60);
    }
    if (scrollTopButton) {
      scrollTopButton.classList.toggle('visible', window.scrollY >= 300);
    }
  });

  if (scrollTopButton) {
    scrollTopButton.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  const animatedElements = document.querySelectorAll('.section, .project-card, .skill-card');
  animatedElements.forEach((element) => element.classList.add('reveal'));

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2 });

    animatedElements.forEach((element) => revealObserver.observe(element));
  } else {
    animatedElements.forEach((element) => element.classList.add('visible'));
  }

  const projectCards = document.querySelectorAll('.project-card');
  projectCards.forEach((card) => {
    card.addEventListener('click', (event) => {
      const link = card.querySelector('.project-content a');
      if (event.target === card || event.currentTarget === event.target) {
        event.preventDefault();
        link?.classList.toggle('active');
      }
    });
  });

  loadGithubProjects();
}

if (document.querySelector('.site-header')) {
  initializePortfolioInteractions();
} else {
  const appRoot = document.querySelector('#root');
  if (appRoot) {
    const appObserver = new MutationObserver(() => {
      if (document.querySelector('.site-header')) {
        appObserver.disconnect();
        initializePortfolioInteractions();
      }
    });
    appObserver.observe(appRoot, { childList: true, subtree: true });
  }
}
