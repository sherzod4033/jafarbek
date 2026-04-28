import { Link } from 'react-router-dom';

export function LandingPage(): JSX.Element {
  return (
    <div className="landing-layout">
      {/* HEADER */}
      <header className="landing-nav">
        <div className="landing-nav-inner">
          <div className="landing-logo-brand">Sequence</div>
          <nav className="landing-links">
            <a href="#product">Продукт</a>
            <a href="#solutions">Решения</a>
            <Link to="/pricing">Тарифы</Link>
          </nav>
          <div className="landing-nav-actions">
            <Link to="/login" className="landing-login-btn">Войти</Link>
            <Link to="/login" className="landing-signup-btn">Начать бесплатно</Link>
          </div>
        </div>
      </header>

      <main>
        {/* HERO SECTION */}
        <section className="landing-hero-section">
          <div className="landing-hero-inner">
            <div className="landing-copy">
              <div className="landing-kicker-wrap">
                  <span className="landing-kicker-new">Новое: автоматизированное соответствие требованиям</span>
                </div>
               <h1 className="landing-hero-h1">Запускайте HR-процессы, которые команды действительно проходят до конца</h1>
               <p className="landing-hero-p">
                 Единое пространство для онбординга, обязательного обучения и регулярных проверок.
                 Создано для прозрачной ответственности на каждом шаге.
               </p>
               <div className="landing-actions">
                 <Link className="landing-primary" to="/login">
                   Начать бесплатно
                 </Link>
                 <Link className="landing-secondary" to="#features">
                   Смотреть возможности
                 </Link>
               </div>
               <p className="landing-microcopy">Без банковской карты. Бесплатный период 14 дней.</p>
            </div>

            {/* 3D Dashboard Mockup */}
            <div className="landing-preview-3d" aria-hidden="true">
              <div className="skewed-dashboard">
                <div className="mockup-sidebar">
                  <div className="mockup-brand"></div>
                  <div className="mockup-nav-item"><div className="mockup-nav-icon"></div></div>
                  <div className="mockup-nav-item active">
                    <div className="mockup-nav-icon"></div>
                    <div className="mockup-nav-text"></div>
                  </div>
                  <div className="mockup-nav-item"><div className="mockup-nav-icon"></div></div>
                  <div className="mockup-nav-item"><div className="mockup-nav-icon"></div></div>
                </div>

                <div className="mockup-content">
                  <div className="mockup-header">
                    <div className="mockup-title"></div>
                    <div className="mockup-user"></div>
                  </div>

                  <div className="mockup-cards">
                    <div className="mockup-card">
                      <div className="mockup-card-label"></div>
                      <div className="mockup-card-value"></div>
                      <div className="mockup-card-trend"></div>
                    </div>
                    <div className="mockup-card">
                      <div className="mockup-card-label"></div>
                      <div className="mockup-card-value" style={{ width: '60%' }}></div>
                      <div className="mockup-card-trend" style={{ width: '30%', background: '#ffedd5' }}></div>
                    </div>
                    <div className="mockup-card">
                      <div className="mockup-card-label"></div>
                      <div className="mockup-card-value" style={{ width: '90%' }}></div>
                      <div className="mockup-card-trend" style={{ width: '60%' }}></div>
                    </div>
                  </div>

                  <div className="mockup-table">
                    <div className="mockup-table-header"></div>
                    {[1, 2, 3, 4].map(i => (
                      <div className="mockup-table-row" key={i}>
                        <div className="mockup-table-cell" style={{ width: '15%' }}></div>
                        <div className="mockup-table-cell" style={{ width: '40%' }}></div>
                        <div className="mockup-badge blue">В процессе</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* HIGHLIGHTS SECTION */}
        <section className="landing-logos">
          <p>Современное рабочее пространство для растущих команд</p>
          <div className="landing-logo-strip">
            <span className="dummy-logo font-bold" style={{ fontSize: 16 }}>🎯 Четкие цели</span>
            <span className="dummy-logo font-italic" style={{ fontSize: 16 }}>📈 Умная аналитика</span>
            <span className="dummy-logo font-mono" style={{ fontSize: 16, letterSpacing: 0 }}>👥 Наставничество</span>
            <span className="dummy-logo font-bolder" style={{ fontSize: 16, letterSpacing: 0, textTransform: 'none' }}>⚡ Быстрый онбординг</span>
          </div>
        </section>

        {/* FEATURES SECTION */}
        <section id="features" className="landing-features-section">
          <div className="landing-features-header">
            <h2>Все необходимое, чтобы развивать команду и вести ее к результату</h2>
            <p className="landing-features-p">Перестаньте догонять стажеров и удаленных сотрудников в Slack. Объедините задачи, курсы и отслеживание прогресса в одной прозрачной панели.</p>
          </div>
          <div className="landing-proof-grid">
            <article>
              <h3>Структурированные учебные треки</h3>
              <p>Создавайте целевые курсы, назначайте тесты и давайте каждому сотруднику понятную траекторию развития.</p>
              <div className="proof-fragment" aria-hidden="true">
                <span className="proof-fragment-label">Курс</span>
                <div className="mockup-badge green" style={{ fontSize: 9, marginLeft: 8 }}>100%</div>
              </div>
            </article>
            <article>
              <h3>Отслеживание прогресса в реальном времени</h3>
              <p>Следите за результатами через наглядные дашборды. Выявляйте блокеры заранее и вовремя поддерживайте команду.</p>
              <div className="proof-fragment" aria-hidden="true">
                <div className="mockup-card-trend" style={{ width: '40px', background: '#dcfce7' }}></div>
                <div className="mockup-card-value" style={{ width: '20px', height: '12px' }}></div>
                <div className="mockup-card-trend" style={{ width: '20px', background: '#ffedd5' }}></div>
              </div>
            </article>
            <article>
              <h3>Бесшовное наставничество</h3>
              <p>Связывайте наставников с сотрудниками через отдельные чаты и регулярные встречи для ускоренного роста.</p>
              <div className="proof-fragment" aria-hidden="true">
                <div className="mockup-nav-icon" style={{ background: 'var(--accent)', borderRadius: '50%' }}></div>
                <div className="mockup-card-value" style={{ width: '60px', height: '6px' }}></div>
                <span style={{ fontSize: 10, color: 'var(--text-muted)', marginLeft: 'auto' }}>Наставник</span>
              </div>
            </article>
          </div>
        </section>

        {/* CTA SECTION */}
        <section className="landing-cta-section">
          <div className="landing-cta-inner">
             <h2>Готовы трансформировать ваши HR-процессы?</h2>
             <p>Присоединяйтесь к сотням компаний, которые уже модернизировали путь сотрудника.</p>
             <Link className="landing-primary cta-large" to="/login">
               Начать бесплатно
             </Link>
           </div>
         </section>
      </main>

      {/* FOOTER */}
      <footer className="landing-footer">
        <div className="landing-footer-inner">
          <div className="footer-brand">
            <div className="landing-logo-brand small">Sequence</div>
            <span className="footer-copyright">© 2026 Sequence Inc. Все права защищены.</span>
          </div>
          <div className="footer-links">
            <a href="#terms">Условия использования</a>
            <a href="#privacy">Политика конфиденциальности</a>
            <a href="#support">Поддержка</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
