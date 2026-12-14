const skills = [
  { name: 'React', level: 92 },
  { name: 'JavaScript', level: 88 },
  { name: 'CSS', level: 85 },
  { name: 'Node.js', level: 78 },
  { name: 'Git', level: 84 },
];

function Icon({ name, size = 20 }) {
  const paths = {
    github: <><path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.87c-2.78.6-3.37-1.18-3.37-1.18-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.9 1.53 2.35 1.09 2.92.84.09-.65.35-1.09.64-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02A9.58 9.58 0 0 1 12 6.3c.85 0 1.71.11 2.51.34 1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85V21c0 .27.18.58.69.48A10 10 0 0 0 12 2Z"/></>,
    mail: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></>,
    arrow: <><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></>,
    location: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

function App() {
  return (
    <div className="App">
      <header className="site-header">
        <nav className="nav container" aria-label="주요 메뉴">
          <a className="brand" href="#home" aria-label="ViewLab 홈으로 이동">
            <span className="brand-mark">V</span>
            <span>ViewLab</span>
          </a>
          <button className="menu-button" type="button" aria-expanded="false" aria-controls="nav-links">
            <span></span><span></span><span></span>
            <span className="sr-only">메뉴 열기</span>
          </button>
          <div className="nav-links" id="nav-links">
            <a href="#home">Home</a>
            <a href="#about">About</a>
            <a href="#skills">Skills</a>
            <a href="#projects">Projects</a>
            <a href="#contact">Contact</a>
            <button
              className="theme-toggle"
              type="button"
              aria-label="다크 모드로 전환"
            >
              ☾
            </button>
          </div>
        </nav>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-glow"></div>
          <div className="container hero-grid">
            <div className="hero-copy">
              <p className="eyebrow"><span></span> Available for new projects</p>
              <h1>안녕하세요, 저는<br /><em>ViewLab</em>입니다.</h1>
              <p className="hero-description">
                사용자에게 더 나은 경험을 만드는 웹을 만듭니다. 깔끔한 인터페이스와 견고한 코드를 함께 고민합니다.
              </p>
              <div className="hero-actions">
                <a className="button primary" href="#projects">프로젝트 보기 <Icon name="arrow" /></a>
                <a className="button secondary" href="#contact">문의하기</a>
              </div>
            </div>
            <div className="hero-visual" aria-label="ViewLab 프로필">
              <div className="portrait">
                <img
                  src="Octocat.png"
                  alt="ViewLab의 GitHub 프로필 이미지"
                />
              </div>
              <div className="floating-card card-code">
                <span className="status-dot"></span>
                <div><strong>Frontend Developer</strong><small>React · JavaScript</small></div>
              </div>
              <div className="floating-card card-location">
                <Icon name="location" size={18} />
                <span>Seoul, Korea</span>
              </div>
            </div>
          </div>
        </section>

        <section className="section about" id="about">
          <div className="container section-grid">
            <div>
              <p className="section-kicker">ABOUT ME</p>
              <h2>사용자 중심의<br />웹을 만들어갑니다.</h2>
            </div>
            <div className="about-copy">
              <p>
                디자인과 개발의 경계를 넘나들며 의미 있는 디지털 경험을 만드는 프론트엔드 개발자입니다.
                빠르고 접근 가능한 인터페이스를 만들고, 유지보수가 쉬운 코드를 지향합니다.
              </p>
              <p>
                새로운 기술을 배우고 실험하는 일을 좋아하며, 팀과 사용자 모두에게 도움이 되는 결과물을 만드는 데 집중합니다.
              </p>
              <a className="text-link" href="https://github.com/ViewLab2022" target="_blank" rel="noreferrer">GitHub에서 더 보기 <Icon name="arrow" size={16} /></a>
            </div>
          </div>
        </section>

        <section className="section skills-section" id="skills">
          <div className="container">
            <div className="section-heading">
              <div>
                <p className="section-kicker">MY SKILLS</p>
                <h2>기술과 도구</h2>
              </div>
            </div>
            <div className="skills-grid">
              {skills.map((skill) => (
                <article className="skill-card" key={skill.name}>
                  <div className="skill-top"><h3>{skill.name}</h3><span>{skill.level}%</span></div>
                  <div className="skill-track"><div style={{ width: `${skill.level}%` }}></div></div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section projects-section" id="projects">
          <div className="container">
            <div className="section-heading">
              <div>
                <p className="section-kicker">FEATURED WORK</p>
                <h2>최근 프로젝트</h2>
              </div>
              <a className="text-link" href="https://github.com/ViewLab2022?tab=repositories" target="_blank" rel="noreferrer">모두 보기 <Icon name="arrow" size={16} /></a>
            </div>
            <div className="project-filters" role="group" aria-label="프로젝트 언어 필터">
              <button className="project-filter active" type="button" data-project-filter="all" aria-pressed="true">전체</button>
              <button className="project-filter" type="button" data-project-filter="lang:en" aria-pressed="false">English</button>
              <button className="project-filter" type="button" data-project-filter="lang:zh" aria-pressed="false">中文</button>
            </div>
            <div className="projects-grid" aria-live="polite">
              <p className="projects-status">GitHub 프로젝트를 불러오는 중입니다.</p>
            </div>
          </div>
        </section>

        <section className="section contact-section" id="contact">
          <div className="container contact-grid">
            <div className="contact-copy">
              <p className="section-kicker">GET IN TOUCH</p>
              <h2>함께 만들<br />무언가가 있나요?</h2>
              <p>프로젝트 제안이나 협업 문의는 언제든 환영합니다.</p>
              <a className="contact-link" href="mailto:bonbonjyl@gmail.com"><Icon name="mail" /> bonbonjyl@gmail.com</a>
              <a className="contact-link" href="https://github.com/ViewLab2022" target="_blank" rel="noreferrer"><Icon name="github" /> github.com/ViewLab2022</a>
            </div>
            <form
              className="contact-form"
              data-formspree-endpoint={import.meta.env.VITE_FORMSPREE_ENDPOINT || ''}
              noValidate
            >
              <div className="form-row">
                <div className="form-field">
                  <label htmlFor="name">이름</label>
                  <input id="name" name="name" type="text" placeholder="홍길동" aria-describedby="name-error" required />
                  <span className="form-error" id="name-error" aria-live="polite"></span>
                </div>
                <div className="form-field">
                  <label htmlFor="email">이메일</label>
                  <input id="email" name="email" type="email" placeholder="name@example.com" aria-describedby="email-error" required />
                  <span className="form-error" id="email-error" aria-live="polite"></span>
                </div>
              </div>
              <div className="form-field">
                <label htmlFor="message">메시지</label>
                <textarea id="message" name="message" rows="5" placeholder="프로젝트에 대해 알려주세요." aria-describedby="message-error" required></textarea>
                <span className="form-error" id="message-error" aria-live="polite"></span>
              </div>
              <button className="button primary" type="submit">메시지 보내기 <Icon name="arrow" /></button>
              <p className="form-status" role="status"></p>
            </form>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container footer-inner">
          <p>© {new Date().getFullYear()} ViewLab. All rights reserved.</p>
          <div className="social-links">
            <a href="https://github.com/ViewLab2022" target="_blank" rel="noreferrer" aria-label="GitHub 프로필"><Icon name="github" /></a>
            <a href="mailto:bonbonjyl@gmail.com" aria-label="이메일 보내기"><Icon name="mail" /></a>
          </div>
        </div>
      </footer>
      <button className="scroll-top" type="button" aria-label="페이지 맨 위로 이동">↑</button>
    </div>
  );
}

export default App;
