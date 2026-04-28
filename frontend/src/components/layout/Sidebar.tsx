import { useMemo, useState } from 'react';
import {
  BarChart3,
  ChevronDown,
  ChevronRight,
  FileCheck2,
  GraduationCap,
  LayoutDashboard,
  type LucideIcon,
  UserCircle2,
  Users2
} from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../state/auth/useAuth';
import type { UserRole } from '../../types/auth';

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  roles: UserRole[];
  group: 'core' | 'learning' | 'admin' | 'utility';
}

const navItems: NavItem[] = [
  { to: '/dashboard', label: 'Панель', icon: LayoutDashboard, roles: ['admin', 'hr', 'employee'], group: 'core' },
  { to: '/courses', label: 'Курсы', icon: GraduationCap, roles: ['admin', 'hr', 'employee'], group: 'learning' },
  { to: '/test', label: 'Тест', icon: FileCheck2, roles: ['employee'], group: 'learning' },
  { to: '/employees', label: 'Сотрудники', icon: Users2, roles: ['admin', 'hr'], group: 'admin' },
  { to: '/reports', label: 'Отчеты', icon: BarChart3, roles: ['admin', 'hr'], group: 'admin' },
  { to: '/profile', label: 'Профиль', icon: UserCircle2, roles: ['admin', 'hr', 'employee'], group: 'utility' }
];

const navGroups: Array<{ key: 'core' | 'learning' | 'admin'; label: string }> = [
  { key: 'core', label: 'Основное' },
  { key: 'learning', label: 'Обучение' },
  { key: 'admin', label: 'Администрирование' }
];

export function Sidebar(): JSX.Element {
  const { session } = useAuth();
  const location = useLocation();
  const role = session?.user.role;
  const visibleItems = navItems.filter((item) => (role ? item.roles.includes(role) : false));

  const groupedItems = useMemo(
    () =>
      navGroups.map((group) => ({
        ...group,
        items: visibleItems.filter((item) => item.group === group.key)
      })),
    [visibleItems]
  );

  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});

  const utilityItems = visibleItems.filter((item) => item.group === 'utility');

  const toggleGroup = (groupKey: string): void => {
    setCollapsedGroups((current) => ({ ...current, [groupKey]: !current[groupKey] }));
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">Atlas LMS</div>
      <nav className="sidebar-nav" aria-label="Основная навигация">
        {groupedItems.map((group) => {
          if (group.items.length === 0) {
            return null;
          }

          const hasDropdown = group.items.length > 2;
          const hasActiveItem = group.items.some((item) => location.pathname.startsWith(item.to));
          const isCollapsed = hasDropdown ? collapsedGroups[group.key] ?? !hasActiveItem : false;

          return (
            <section key={group.key} className="nav-group" aria-label={group.label}>
              <div className="nav-group-label-wrap">
                <p className="nav-group-label">{group.label}</p>
                {hasDropdown ? (
                  <button
                    type="button"
                    className="nav-group-toggle"
                    onClick={() => toggleGroup(group.key)}
                    aria-expanded={!isCollapsed}
                    aria-controls={`group-${group.key}`}
                  >
                    <span className="sr-only">{isCollapsed ? `Развернуть ${group.label}` : `Свернуть ${group.label}`}</span>
                    {isCollapsed ? <ChevronRight size={14} aria-hidden="true" /> : <ChevronDown size={14} aria-hidden="true" />}
                  </button>
                ) : null}
              </div>
              <div id={`group-${group.key}`} className={isCollapsed ? 'nav-group-links collapsed' : 'nav-group-links'}>
                {group.items.map((item) => {
                  const Icon = item.icon;

                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
                    >
                      <Icon size={16} className="nav-link-icon" aria-hidden="true" />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </div>
            </section>
          );
        })}
      </nav>
      <div className="sidebar-utility" aria-label="Дополнительная навигация">
        {utilityItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            >
              <Icon size={16} className="nav-link-icon" aria-hidden="true" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </div>
    </aside>
  );
}
