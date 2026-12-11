import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import {
  Bell,
  BookOpen,
  Bus,
  Clock3,
  CalendarDays,
  ChevronDown,
  ClipboardCheck,
  CreditCard,
  FileBarChart,
  FileText,
  GraduationCap,
  HeartHandshake,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Search,
  Settings,
  ShieldCheck,
  UtensilsCrossed,
  Users,
  WalletCards,
  X,
} from 'lucide-react';
import Login from '@/csrt/pages/Login';
import Dashboard from '@/csrt/pages/Dashboard';
import Cantine from '@/csrt/pages/Cantine';
import Transport from '@/csrt/pages/Transport';
import Parents from '@/csrt/pages/Parents';
import SMS from '@/csrt/pages/SMS';
import Eleves from '@/csrt/pages/Eleves';
import Inscriptions from '@/csrt/pages/Inscriptions';
import Paiements from '@/csrt/pages/Paiements';
import Notes from '@/csrt/pages/Notes';
import Presences from '@/csrt/pages/Presences';
import Classes from '@/csrt/pages/Classes';
import EmploiDuTemps from '@/csrt/pages/EmploiDuTemps';
import Rapports from '@/csrt/pages/Rapports';
import Documents from '@/csrt/pages/Documents';
import Parametres from '@/csrt/pages/Parametres';
import Utilisateurs from '@/csrt/pages/Utilisateurs';
import CartesScolaires from '@/csrt/pages/CartesScolaires';
import Placeholder from '@/csrt/pages/Placeholder';
import { InstallPrompt } from '@/csrt/components/InstallPrompt';

type NavItem = { label: string; icon: typeof LayoutDashboard; badge?: string };

const navigation: NavItem[] = [
  { label: 'Tableau de bord', icon: LayoutDashboard },
  { label: 'Élèves', icon: Users, badge: '3' },
  { label: 'Inscriptions', icon: ClipboardCheck, badge: '7' },
  { label: 'Classes & Matières', icon: GraduationCap },
  { label: 'Notes & Bulletins', icon: BookOpen },
  { label: 'Absences & Présences', icon: CalendarDays, badge: '12' },
  { label: 'Emplois du temps', icon: Clock3 },
  { label: 'Paiements & Reçus', icon: WalletCards, badge: '4' },
  { label: 'Rapports financiers', icon: FileBarChart },
  { label: 'Cantine', icon: UtensilsCrossed },
  { label: 'Transport', icon: Bus },
  { label: 'Documents', icon: FileText },
  { label: 'Cartes scolaires', icon: CreditCard },
  { label: 'Communications', icon: MessageSquare },
  { label: 'Espace parents', icon: HeartHandshake },
];

function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [currentRole, setCurrentRole] = useState<{ id: string; label: string; description: string; icon: typeof ShieldCheck; color: string } | null>(null);
  const [activePage, setActivePage] = useState('Tableau de bord');
  const [search, setSearch] = useState('');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const handleLogin = (role: typeof currentRole) => {
    setCurrentRole(role);
    setLoggedIn(true);
  };

  const handleLogout = () => {
    void supabase.auth.signOut();
    setCurrentRole(null);
    setLoggedIn(false);
    setActivePage('Tableau de bord');
  };

  const selectPage = (label: string) => {
    setActivePage(label);
    setMobileNavOpen(false);
  };

  if (!loggedIn || !currentRole) {
    return <Login onLogin={handleLogin} />;
  }

  const roleInitials = currentRole.label.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();

  const renderPage = () => {
    switch (activePage) {
      case 'Tableau de bord':
        return <Dashboard selectPage={selectPage} search={search} setSearch={setSearch} />;
      case 'Élèves':
        return <Eleves />;
      case 'Inscriptions':
        return <Inscriptions />;
      case 'Notes & Bulletins':
        return <Notes />;
      case 'Absences & Présences':
        return <Presences />;
      case 'Paiements & Reçus':
        return <Paiements />;
      case 'Classes & Matières':
        return <Classes />;
      case 'Emplois du temps':
        return <EmploiDuTemps />;
      case 'Rapports financiers':
        return <Rapports />;
      case 'Cantine':
        return <Cantine />;
      case 'Transport':
        return <Transport />;
      case 'Documents':
        return <Documents />;
      case 'Cartes scolaires':
        return <CartesScolaires />;
      case 'Espace parents':
        return <Parents />;
      case 'Communications':
        return <SMS />;
      case 'Paramètres':
        return <Parametres />;
      case 'Utilisateurs':
        return <Utilisateurs />;
      default:
        {
        const icon = navigation.find((n) => n.label === activePage)?.icon;
        return icon ? <Placeholder title={activePage} icon={icon} /> : <Placeholder title={activePage} />;
      }
    }
  };

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNavOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-topline" />
        <div className="brand-lockup">
          <div className="brand-mark">
            <img src="/photo_2026-09-18_05-59-50.jpg" alt="Logo officiel C.S.R.T." />
          </div>
          <div>
            <div className="brand-name">C.S.R.T.</div>
            <div className="brand-caption">School management</div>
          </div>
          <button className="mobile-close" onClick={() => setMobileNavOpen(false)} aria-label="Fermer le menu">
            <X size={18} />
          </button>
        </div>

        <div className="school-switcher">
          <div className="school-avatar">CR</div>
          <div className="school-copy">
            <strong>Complexe Scolaire</strong>
            <span>Renaissance · Tondo</span>
          </div>
          <ChevronDown size={16} />
        </div>

        <div className="nav-label">Administration</div>
        <nav className="main-nav" aria-label="Navigation principale">
          {navigation.map((item) => {
            const Icon = item.icon;
            const isActive = item.label === activePage;
            return (
              <button
                key={item.label}
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={() => selectPage(item.label)}
              >
                <Icon size={18} strokeWidth={isActive ? 2.4 : 1.9} />
                <span>{item.label}</span>
                {item.badge && <small>{item.badge}</small>}
              </button>
            );
          })}
        </nav>

        <div className="nav-label nav-label-lower">Configuration</div>
        <nav className="main-nav">
          <button className={`nav-item ${activePage === 'Paramètres' ? 'active' : ''}`} onClick={() => selectPage('Paramètres')}>
            <Settings size={18} strokeWidth={activePage === 'Paramètres' ? 2.4 : 1.9} />
            <span>Paramètres</span>
          </button>
          <button className={`nav-item ${activePage === 'Utilisateurs' ? 'active' : ''}`} onClick={() => selectPage('Utilisateurs')}>
            <ShieldCheck size={18} strokeWidth={activePage === 'Utilisateurs' ? 2.4 : 1.9} />
            <span>Utilisateurs & rôles</span>
          </button>
        </nav>

        <div className="sidebar-footer">
          <div className="help-card">
            <div className="help-icon"><GraduationCap size={18} /></div>
            <div>
              <strong>Besoin d'aide ?</strong>
              <span>Centre d'assistance C.S.R.T.</span>
            </div>
            <ChevronDown size={15} className="help-chevron" />
          </div>
          <div className="version-label">C.S.R.T. Management <span>v1.0</span></div>
        </div>
      </aside>

      {mobileNavOpen && <button className="mobile-overlay" aria-label="Fermer le menu" onClick={() => setMobileNavOpen(false)} />}

      <main className="main-content">
        <header className="topbar">
          <button className="menu-button" onClick={() => setMobileNavOpen(true)} aria-label="Ouvrir le menu">
            <Menu size={21} />
          </button>
          <div className="breadcrumb"><span>Administration</span><b>/</b><strong>{activePage}</strong></div>
          <div className="topbar-actions">
            <label className="search-box">
              <Search size={17} />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Rechercher..." aria-label="Rechercher" />
              <kbd>⌘ K</kbd>
            </label>
            <button className="icon-button notification-button" aria-label="Notifications">
              <Bell size={19} />
              <i />
            </button>
            <div className="user-menu">
              <div className="user-avatar" style={currentRole.color ? { background: `linear-gradient(135deg, ${currentRole.color}, ${currentRole.color}dd)` } : undefined}>{roleInitials}</div>
              <div className="user-details"><strong>{currentRole.label}</strong><span>{currentRole.description}</span></div>
              <ChevronDown size={16} />
            </div>
            <button className="icon-button" aria-label="Déconnexion" onClick={handleLogout} style={{ color: 'var(--gray-400)' }} title="Déconnexion">
              <LogOut size={18} />
            </button>
          </div>
        </header>

        <div className="page-content">
          {renderPage()}
          <footer className="page-footer"><span>© 2026 C.S.R.T. School Management</span><span>Pointe-Noire, République du Congo · <b>Tout est à jour</b><i /></span></footer>
        </div>
      </main>
      <InstallPrompt />
    </div>
  );
}

export default App;
