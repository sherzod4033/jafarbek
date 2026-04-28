import { ChevronRight, LogOut, ShieldCheck } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../state/auth/useAuth';

const crumbLabels: Record<string, string> = {
  dashboard: 'Панель',
  employees: 'Сотрудники',
  courses: 'Курсы',
  test: 'Тест',
  reports: 'Отчеты',
  profile: 'Профиль'
};

const roleLabels = {
  admin: 'Администратор',
  hr: 'HR-менеджер',
  employee: 'Сотрудник'
} as const;

export function Header(): JSX.Element {
  const navigate = useNavigate();
  const location = useLocation();
  const { session, logout } = useAuth();

  const segments = location.pathname.split('/').filter(Boolean);

  const crumbs = segments.map((segment, index) => {
    const to = `/${segments.slice(0, index + 1).join('/')}`;
    return { to, label: crumbLabels[segment] ?? segment };
  });

  const handleLogout = async (): Promise<void> => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="header">
      <div className="header-left">
        <nav className="breadcrumbs" aria-label="Навигационная цепочка">
          <Link className="breadcrumb-link" to="/dashboard">
            Главная
          </Link>
          {crumbs.map((crumb, index) => {
            const isLast = index === crumbs.length - 1;

            return (
              <span key={crumb.to} className="breadcrumb-item">
                <span className="breadcrumb-separator" aria-hidden="true">
                  <ChevronRight size={12} />
                </span>
                {isLast ? (
                  <span className="breadcrumb-current" aria-current="page">
                    {crumb.label}
                  </span>
                ) : (
                  <Link className="breadcrumb-link" to={crumb.to}>
                    {crumb.label}
                  </Link>
                )}
              </span>
            );
          })}
        </nav>
      </div>
      <div className="header-user">
        <div className="account-chip">
          <div className="account-chip-icon" aria-hidden="true">
            <ShieldCheck size={16} />
          </div>
          <div className="account-chip-meta">
            <strong>{session?.user.username}</strong>
            {session ? <span>{roleLabels[session.user.role]}</span> : null}
          </div>
        </div>
        <button type="button" className="header-logout" onClick={handleLogout}>
          <LogOut size={14} aria-hidden="true" />
          <span>Выйти</span>
        </button>
      </div>
    </header>
  );
}
