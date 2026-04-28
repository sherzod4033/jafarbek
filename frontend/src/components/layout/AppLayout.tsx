import { Outlet } from 'react-router-dom';
import { Header } from './Header';
import { Sidebar } from './Sidebar';

export function AppLayout(): JSX.Element {
  return (
    <div className="app-shell">
      <Sidebar />
      <div className="content-area">
        <Header />
        <main className="page-content" role="main">
          <div className="page-content-inner">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
