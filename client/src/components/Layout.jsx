import Sidebar from './Sidebar.jsx';
import Topbar from './Topbar.jsx';

// App shell: fixed dark sidebar + main content area with a top bar.
const Layout = ({ title, subtitle, children }) => (
  <div className="flex h-full">
    <Sidebar />
    <main className="flex flex-1 flex-col overflow-hidden bg-cream">
      <Topbar title={title} subtitle={subtitle} />
      <div className="flex-1 overflow-y-auto px-8 py-8">{children}</div>
    </main>
  </div>
);

export default Layout;
