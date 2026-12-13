import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Bell, ChevronDown, GraduationCap, LogOut, Menu, Search, X } from 'lucide-react';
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
import { SafeImage } from '@/csrt/components/SafeImage';
import { AppProvider, useAppContext } from '@/csrt/appContext';
import { canRoleAccessPage, getDefaultPageForRole, getNavigationForRole, type Role } from '@/csrt/navigation';

function AppContent() {
  const { demoMode, identity } = useAppContext();
  const [currentRole, setCurrentRole] = useState<Role | null>(null);
  const [activePage, setActivePage] = useState('Tableau de bord');
  const [search, setSearch] = useState('');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const handleLogin = useCallback((role: Role) => {
    window.localStorage.setItem('school-selected-role', role.id);
    setCurrentRole(role);
    setActivePage(getDefaultPageForRole(role));
  }, []);

  const handleLogout = () => {
    void supabase.auth.signOut();
    window.localStorage.removeItem('school-selected-role');
    setCurrentRole(null);
    setActivePage('Tableau de bord');
    setMobileNavOpen(false);
  };

  const selectPage = useCallback((label: string) => {
    if (currentRole && canRoleAccessPage(currentRole, label)) setActivePage(label);
    setMobileNavOpen(false);
  }, [currentRole]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileNavOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  if (!currentRole) return <Login onLogin={handleLogin} />;

  const groups = getNavigationForRole(currentRole);
  const roleInitials = currentRole.label.split(' ').map((word) => word[0] ?? '').join('').slice(0, 2).toUpperCase();

  const renderPage = () => {
    if (!canRoleAccessPage(currentRole, activePage)) return <Placeholder title="Accès non autorisé" />;
    switch (activePage) {
      case 'Tableau de bord': return <Dashboard selectPage={selectPage} search={search} setSearch={setSearch} />;
      case 'Élèves': return <Eleves />;
      case 'Inscriptions': return <Inscriptions />;
      case 'Notes & Bulletins': return <Notes />;
      case 'Absences & Présences': return <Presences />;
      case 'Paiements & Reçus': return <Paiements />;
      case 'Classes & Matières': return <Classes />;
      case 'Emplois du temps': return <EmploiDuTemps />;
      case 'Rapports financiers': return <Rapports />;
      case 'Cantine': return <Cantine />;
      case 'Transport': return <Transport />;
      case 'Documents': return <Documents />;
      case 'Cartes scolaires': return <CartesScolaires />;
      case 'Espace parents': return <Parents />;
      case 'Communications': return <SMS />;
      case 'Paramètres': return <Parametres />;
      case 'Utilisateurs': return <Utilisateurs />;
      default: return <Placeholder title={activePage} />;
    }
  };

  return (
    <div className="app-shell">
      <aside id="school-navigation" className={`sidebar ${mobileNavOpen ? 'sidebar-open' : ''}`} aria-label="Navigation de l’établissement">
        <div className="sidebar-topline" />
        <div className="brand-lockup">
          <div className="brand-mark"><SafeImage src={identity.logoUrl} alt={`Logo de ${identity.name}`} /></div>
          <div>
            <div className="brand-name">{identity.shortName}</div>
            <div className="brand-caption">Gestion scolaire</div>
          </div>
          <button className="mobile-close" onClick={() => setMobileNavOpen(false)} aria-label="Fermer le menu"><X size={18} /></button>
        </div>

        <div className="school-switcher">
          <div className="school-avatar">{identity.shortName.slice(0, 2).toUpperCase()}</div>
          <div className="school-copy"><strong>{identity.name}</strong><span>{identity.location}</span></div>
          <ChevronDown size={16} aria-hidden="true" />
        </div>

        <div className="sidebar-navigation-scroll">
          {groups.map((group) => (
            <section className="nav-group" key={group.id} aria-labelledby={`nav-group-${group.id}`}>
              <div className="nav-label" id={`nav-group-${group.id}`}>{group.label}</div>
              <nav className="main-nav" aria-label={group.label}>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = item.label === activePage;
                  return (
                    <button key={item.label} className={`nav-item ${isActive ? 'active' : ''}`} onClick={() => selectPage(item.label)} aria-current={isActive ? 'page' : undefined}>
                      <Icon size={18} strokeWidth={isActive ? 2.4 : 1.9} aria-hidden="true" />
                      <span>{item.label}</span>
                      {demoMode && item.badge && <small aria-label={`${item.badge} éléments fictifs`}>{item.badge}</small>}
                    </button>
                  );
                })}
              </nav>
            </section>
          ))}
        </div>

        <div className="sidebar-footer">
          <div className="help-card">
            <div className="help-icon"><GraduationCap size={18} /></div>
            <div><strong>Besoin d'aide ?</strong><span>Centre d'assistance {identity.shortName}</span></div>
            <ChevronDown size={15} className="help-chevron" />
          </div>
          <div className="version-label">{identity.shortName} Management <span>v1.0</span></div>
        </div>
      </aside>

      {mobileNavOpen && <button className="mobile-overlay" aria-label="Fermer le menu" onClick={() => setMobileNavOpen(false)} />}

      <main className="main-content">
        <header className="topbar">
          <button className="menu-button" onClick={() => setMobileNavOpen(true)} aria-label="Ouvrir le menu" aria-controls="school-navigation" aria-expanded={mobileNavOpen}><Menu size={21} /></button>
          <div className="breadcrumb"><span>Administration</span><b>/</b><strong>{activePage}</strong></div>
          <div className="topbar-actions">
            <label className="search-box"><Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Rechercher..." aria-label="Rechercher" /><kbd>⌘ K</kbd></label>
            <button className="icon-button notification-button" aria-label="Notifications"><Bell size={19} /><i /></button>
            <div className="user-menu">
              <div className="user-avatar" style={{ background: `linear-gradient(135deg, ${currentRole.color}, ${currentRole.color}dd)` }}>{roleInitials}</div>
              <div className="user-details"><strong>{currentRole.label}</strong><span>{currentRole.description}</span></div>
              <ChevronDown size={16} />
            </div>
            <button className="icon-button" aria-label="Déconnexion" onClick={handleLogout} title="Déconnexion"><LogOut size={18} /></button>
          </div>
        </header>

        <div className="page-content">
          {demoMode && <div className="demo-mode-banner" role="status"><strong>Mode démonstration</strong><span>Les dossiers, indicateurs et activités marqués sont fictifs. Les photos enregistrées restent des données réelles.</span></div>}
          {renderPage()}
          <footer className="page-footer"><span>© 2026 {identity.shortName} School Management</span><span>{identity.location} · <b>{demoMode ? 'Aperçu de démonstration' : 'Session sécurisée'}</b><i /></span></footer>
        </div>
      </main>
      <InstallPrompt />
    </div>
  );
}

export default function App() {
  return <AppProvider><AppContent /></AppProvider>;
}
