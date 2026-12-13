import {
  BookOpen, Bus, CalendarDays, ClipboardCheck, Clock3, CreditCard, FileBarChart,
  FileText, GraduationCap, HeartHandshake, LayoutDashboard, MessageSquare,
  Settings, ShieldCheck, UtensilsCrossed, Users, WalletCards,
} from 'lucide-react';

export type Role = {
  id: string;
  label: string;
  description: string;
  icon: typeof ShieldCheck;
  color: string;
  permissions: string[];
};

export type NavItem = { label: string; icon: typeof LayoutDashboard; badge?: string };
export type NavigationGroup = { id: string; label: string; items: NavItem[] };

export const roles: Role[] = [
  { id: 'admin', label: 'Administrateur', description: 'Accès complet au système', icon: ShieldCheck, color: '#dc2626', permissions: ['Tous les modules', 'Utilisateurs & rôles', 'Configuration', 'Sauvegardes'] },
  { id: 'dg', label: 'Directeur Général', description: 'Direction et supervision', icon: GraduationCap, color: '#0d2342', permissions: ['Tableau de bord', 'Tous les rapports', 'Validation dossiers', 'Personnel'] },
  { id: 'detudes', label: "Directeur d'Études", description: 'Programmes et pédagogie', icon: BookOpen, color: '#2563eb', permissions: ['Notes & bulletins', 'Classes & matières', 'Emplois du temps', 'Conseils de classe'] },
  { id: 'scolarite', label: 'Scolarité', description: 'Inscriptions et dossiers', icon: ClipboardCheck, color: '#d97706', permissions: ['Inscriptions', 'Dossiers élèves', 'Cartes scolaires', 'Documents'] },
  { id: 'secretariat', label: 'Secrétariat', description: 'Communication et accueil', icon: ShieldCheck, color: '#059669', permissions: ['Communications SMS', 'Documents', 'Espace parents', 'Rendez-vous'] },
  { id: 'comptable', label: 'Comptable', description: 'Finances et paiements', icon: WalletCards, color: '#7c3aed', permissions: ['Paiements & reçus', 'Rapports financiers', 'Cantine', 'Transport'] },
  { id: 'surveillant', label: 'Surveillant', description: 'Discipline et présence', icon: Users, color: '#0ea5e9', permissions: ['Absences & présences', 'Emplois du temps', 'Cantine', 'Transport'] },
  { id: 'parent', label: 'Parent', description: 'Suivi de votre enfant', icon: HeartHandshake, color: '#db2777', permissions: ['Notes & bulletins', 'Paiements', 'Communications', 'Cantine & transport'] },
];

export const navigationGroups: NavigationGroup[] = [
  { id: 'pilotage', label: 'Pilotage', items: [{ label: 'Tableau de bord', icon: LayoutDashboard }] },
  { id: 'scolarite', label: 'Scolarité', items: [
    { label: 'Élèves', icon: Users, badge: '3' },
    { label: 'Inscriptions', icon: ClipboardCheck, badge: '7' },
    { label: 'Classes & Matières', icon: GraduationCap },
    { label: 'Notes & Bulletins', icon: BookOpen },
    { label: 'Absences & Présences', icon: CalendarDays, badge: '12' },
    { label: 'Emplois du temps', icon: Clock3 },
  ] },
  { id: 'finances', label: 'Finances', items: [
    { label: 'Paiements & Reçus', icon: WalletCards, badge: '4' },
    { label: 'Rapports financiers', icon: FileBarChart },
  ] },
  { id: 'services', label: 'Services scolaires', items: [
    { label: 'Cantine', icon: UtensilsCrossed },
    { label: 'Transport', icon: Bus },
  ] },
  { id: 'ressources', label: 'Documents & relations', items: [
    { label: 'Documents', icon: FileText },
    { label: 'Cartes scolaires', icon: CreditCard },
    { label: 'Communications', icon: MessageSquare },
    { label: 'Espace parents', icon: HeartHandshake },
  ] },
  { id: 'configuration', label: 'Configuration', items: [
    { label: 'Paramètres', icon: Settings },
    { label: 'Utilisateurs', icon: ShieldCheck },
  ] },
];

const allPages = navigationGroups.flatMap((group) => group.items.map((item) => item.label));
const rolePages: Record<string, string[]> = {
  admin: allPages,
  dg: allPages.filter((page) => !['Paramètres', 'Utilisateurs'].includes(page)),
  detudes: ['Tableau de bord', 'Élèves', 'Classes & Matières', 'Notes & Bulletins', 'Absences & Présences', 'Emplois du temps', 'Documents'],
  scolarite: ['Tableau de bord', 'Élèves', 'Inscriptions', 'Documents', 'Cartes scolaires'],
  secretariat: ['Tableau de bord', 'Documents', 'Communications', 'Espace parents'],
  comptable: ['Tableau de bord', 'Paiements & Reçus', 'Rapports financiers', 'Cantine', 'Transport'],
  surveillant: ['Tableau de bord', 'Absences & Présences', 'Emplois du temps', 'Cantine', 'Transport'],
  parent: ['Espace parents', 'Notes & Bulletins', 'Paiements & Reçus', 'Communications', 'Cantine', 'Transport'],
};

export function canRoleAccessPage(role: Role, page: string): boolean {
  return (rolePages[role.id] ?? []).includes(page);
}

export function getNavigationForRole(role: Role): NavigationGroup[] {
  return navigationGroups
    .map((group) => ({ ...group, items: group.items.filter((item) => canRoleAccessPage(role, item.label)) }))
    .filter((group) => group.items.length > 0);
}

export function getDefaultPageForRole(role: Role): string {
  return role.id === 'parent' ? 'Espace parents' : 'Tableau de bord';
}

export function getStoredRole(): Role | null {
  try {
    const id = window.localStorage.getItem('school-selected-role');
    return roles.find((role) => role.id === id) ?? null;
  } catch {
    return null;
  }
}
