import { useMemo, useState, useEffect } from 'react';
import {
  CheckCircle,
  Eye,
  KeyRound,
  Plus,
  Search,
  ShieldCheck,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import { PageHeader, StatCard, SectionCard, Badge, Sparkline, Modal } from '@/csrt/components/shared';
import { ExportButton } from '@/csrt/components/ExportButton';

type Role = 'Administrateur' | 'Directeur Général' | "Directeur d'Études" | 'Scolarité' | 'Secrétariat' | 'Comptable' | 'Surveillant' | 'Parents';

type User = {
  name: string;
  email: string;
  role: Role;
  status: 'actif' | 'inactif';
  lastLogin: string;
};

const initialUsers: User[] = [
  { name: 'Daniel Makosso', email: 'd.makosso@csrt.cg', role: 'Administrateur', status: 'actif', lastLogin: '25 sept. 08:12' },
  { name: 'Grâce Okouo', email: 'g.okouo@csrt.cg', role: 'Directeur Général', status: 'actif', lastLogin: '25 sept. 07:45' },
  { name: 'Pierre Malonga', email: 'p.malonga@csrt.cg', role: "Directeur d'Études", status: 'actif', lastLogin: '24 sept. 16:30' },
  { name: 'Marie Bockia', email: 'm.bockia@csrt.cg', role: 'Scolarité', status: 'actif', lastLogin: '25 sept. 09:00' },
  { name: 'Joseph Ngoma', email: 'j.ngoma@csrt.cg', role: 'Secrétariat', status: 'actif', lastLogin: '25 sept. 08:30' },
  { name: 'Eric Bouity', email: 'e.bouity@csrt.cg', role: 'Comptable', status: 'actif', lastLogin: '25 sept. 09:15' },
  { name: 'Sarah Loemba', email: 's.loemba@csrt.cg', role: 'Surveillant', status: 'actif', lastLogin: '24 sept. 17:00' },
  { name: 'Rosine Mavoungou', email: 'r.mavoungou@csrt.cg', role: 'Parents', status: 'actif', lastLogin: '23 sept. 18:20' },
  { name: 'Albert Tchicaya', email: 'a.tchicaya@csrt.cg', role: 'Surveillant', status: 'inactif', lastLogin: '10 sept. 11:00' },
];

type RoleDef = {
  name: Role;
  icon: typeof ShieldCheck;
  color: 'red' | 'blue' | 'green' | 'gold' | 'gray' | 'purple';
  permissions: string[];
};

const roleDefs: RoleDef[] = [
  { name: 'Administrateur', icon: KeyRound, color: 'red', permissions: ['Tous les droits', 'Gestion des utilisateurs', 'Configuration système', 'Sauvegardes & restauration'] },
  { name: 'Directeur Général', icon: ShieldCheck, color: 'red', permissions: ['Vue globale', 'Valider inscriptions', 'Rapports financiers', 'Gestion du personnel'] },
  { name: "Directeur d'Études", icon: UserCog, color: 'purple', permissions: ['Classes & matières', 'Emplois du temps', 'Bulletins & notes', 'Conseils de classe'] },
  { name: 'Scolarité', icon: Users, color: 'blue', permissions: ['Inscriptions', 'Dossiers élèves', 'Cartes scolaires', 'Transferts & certificats'] },
  { name: 'Secrétariat', icon: Users, color: 'blue', permissions: ['Documents', 'Courriers', 'Rendez-vous', 'Communications SMS'] },
  { name: 'Comptable', icon: UserCog, color: 'gold', permissions: ['Paiements & reçus', 'Rapports financiers', 'Gestion des tranches', 'Relances impayés'] },
  { name: 'Surveillant', icon: Eye, color: 'green', permissions: ['Appel & présences', 'Gestion des retards', 'Surveillance générale', 'Transport & cantine'] },
  { name: 'Parents', icon: Users, color: 'gray', permissions: ['Consultation notes', 'Suivi présences', 'Paiements en ligne', 'Communications'] },
];

type AuditEntry = {
  user: string;
  action: 'create' | 'update' | 'delete' | 'login' | 'role';
  detail: string;
  time: string;
};

const auditLog: AuditEntry[] = [
  { user: 'Daniel Makosso', action: 'create', detail: 'A créé le compte utilisateur « Marie Bockia »', time: '25 sept. 09:00' },
  { user: 'Daniel Makosso', action: 'login', detail: 'Connexion réussie depuis 192.168.1.42', time: '25 sept. 08:12' },
  { user: 'Grâce Okouo', action: 'role', detail: 'A modifié le rôle de « Albert Tchicaya » → Surveillant', time: '24 sept. 17:30' },
  { user: 'Pierre Malonga', action: 'update', detail: 'A mis à jour les permissions du rôle « Scolarité »', time: '24 sept. 16:30' },
  { user: 'Eric Bouity', action: 'delete', detail: 'A désactivé le compte « Albert Tchicaya »', time: '10 sept. 11:00' },
  { user: 'Marie Bockia', action: 'login', detail: 'Connexion réussie depuis 192.168.1.55', time: '25 sept. 09:00' },
  { user: 'Daniel Makosso', action: 'update', detail: 'A modifié les paramètres système (année scolaire)', time: '20 sept. 14:20' },
  { user: 'Joseph Ngoma', action: 'login', detail: 'Connexion réussie depuis 192.168.1.38', time: '25 sept. 08:30' },
];

const auditActionLabel: Record<AuditEntry['action'], string> = {
  create: 'Création',
  update: 'Modification',
  delete: 'Suppression',
  login: 'Connexion',
  role: 'Rôle',
};

const roleFilters: ('Tous' | Role)[] = ['Tous', 'Administrateur', 'Directeur Général', "Directeur d'Études", 'Scolarité', 'Secrétariat', 'Comptable', 'Surveillant', 'Parents'];
const allRoles: Role[] = ['Administrateur', 'Directeur Général', "Directeur d'Études", 'Scolarité', 'Secrétariat', 'Comptable', 'Surveillant', 'Parents'];

type Toast = { message: string; type: 'success' | 'error' | 'info' } | null;

export default function Utilisateurs() {
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'Tous' | Role>('Tous');
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showAuditModal, setShowAuditModal] = useState(false);
  const [showRolesModal, setShowRolesModal] = useState(false);
  const [toast, setToast] = useState<Toast>(null);

  const [form, setForm] = useState({
    name: '',
    email: '',
    role: 'Scolarité' as Role,
  });

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const filtered = useMemo(() => users.filter((u) => {
    const matchesQuery = !query || `${u.name} ${u.email} ${u.role}`.toLowerCase().includes(query.toLowerCase());
    const matchesRole = roleFilter === 'Tous' || u.role === roleFilter;
    return matchesQuery && matchesRole;
  }), [query, roleFilter, users]);

  const activeCount = users.filter((u) => u.status === 'actif').length;
  const roleCounts = useMemo(() => {
    const counts: Partial<Record<Role, number>> = {};
    for (const u of users) counts[u.role] = (counts[u.role] || 0) + 1;
    return counts;
  }, [users]);

  const selectedRoleDef = roleDefs.find((r) => r.name === selectedRole);

  const handleAddUser = () => {
    if (!form.name || !form.email) {
      setToast({ message: 'Veuillez renseigner le nom et l\'email.', type: 'error' });
      return;
    }
    if (!form.email.includes('@')) {
      setToast({ message: 'L\'email n\'est pas valide.', type: 'error' });
      return;
    }
    const email = form.email.includes('@csrt.cg') ? form.email : `${form.email}@csrt.cg`;
    const newUser: User = {
      name: form.name,
      email,
      role: form.role,
      status: 'actif',
      lastLogin: 'Jamais',
    };
    setUsers([...users, newUser]);
    setForm({ name: '', email: '', role: 'Scolarité' });
    setShowAddModal(false);
    setToast({ message: `Compte créé pour ${form.name} avec le rôle ${form.role}.`, type: 'success' });
  };

  const handleToggleStatus = (index: number) => {
    setUsers(users.map((u, i) =>
      i === index ? { ...u, status: u.status === 'actif' ? 'inactif' : 'actif' } : u
    ));
    const user = users[index];
    if (!user) return;
    setToast({
      message: `${user.name} ${user.status === 'actif' ? 'désactivé' : 'activé'}.`,
      type: 'info',
    });
  };

  const quickActions = [
    { label: 'Ajouter utilisateur', icon: Plus, tone: 'blue', onClick: () => setShowAddModal(true) },
    { label: 'Gérer les rôles', icon: ShieldCheck, tone: 'green', onClick: () => setShowRolesModal(true) },
    { label: "Journal d'audit", icon: UserCog, tone: 'gold', onClick: () => setShowAuditModal(true) },
  ];

  return (
    <>
      <PageHeader
        title="Utilisateurs & rôles"
        subtitle="Gestion des comptes, permissions et accès — 2026–2027"
        date="Vendredi 26 septembre 2026"
      />

      <div className="dashboard-actions-row">
        <span className="dashboard-actions-label">Actions rapides :</span>
        <div className="dashboard-actions">
          {quickActions.map((a) => {
            const Icon = a.icon;
            return (
              <button
                className={`dashboard-action action-${a.tone}`}
                key={a.label}
                onClick={a.onClick}
              >
                <Icon size={14} /> {a.label}
              </button>
            );
          })}
          <ExportButton
            filename="utilisateurs_2026_2027"
            title="Utilisateurs & rôles — 2026/2027"
            subtitle="Liste des comptes utilisateurs"
            sheetName="Utilisateurs"
            columns={[
              { header: 'Nom', accessor: (u) => u.name },
              { header: 'Email', accessor: (u) => u.email },
              { header: 'Rôle', accessor: (u) => u.role },
              { header: 'Statut', accessor: (u) => u.status },
              { header: 'Dernière connexion', accessor: (u) => u.lastLogin },
            ]}
            rows={users}
            label="Exporter"
          />
        </div>
        <span className="sync-status"><i /> {users.length} comptes utilisateurs</span>
      </div>

      <section className="dashboard-kpi-grid">
        <StatCard label="Utilisateurs totaux" value={String(users.length)} unit="" trendType="positive" trendLabel="+2" subLabel="ce mois" icon={Users} variant="navy">
          <Sparkline data={[3, 4, 5, 6, 7, 8, 9, 9]} color="#0d2342" />
        </StatCard>
        <StatCard label="Utilisateurs actifs" value={String(activeCount)} unit="" trendType="positive" trendLabel={`${Math.round((activeCount / users.length) * 100)}%`} subLabel={`sur ${users.length} comptes`} icon={CheckCircle} variant="green">
          <div className="progress-track"><div style={{ width: `${(activeCount / users.length) * 100}%` }} /></div>
        </StatCard>
        <StatCard label="Rôles définis" value={String(roleDefs.length)} unit="" subLabel="niveaux d'accès" icon={ShieldCheck} variant="gold" />
        <StatCard label="Comptes inactifs" value={String(users.length - activeCount)} unit="" trendType="warning" trendLabel="À vérifier" subLabel="dernière connexion > 7j" icon={X} variant="red" />
      </section>

      <SectionCard title="Rôles & permissions" subtitle="Cliquez sur un rôle pour voir le détail des permissions">
        <div className="role-grid">
          {roleDefs.map((r) => {
            const Icon = r.icon;
            const count = roleCounts[r.name] || 0;
            return (
              <button
                key={r.name}
                className={`role-card role-${r.color} ${selectedRole === r.name ? 'role-active' : ''}`}
                onClick={() => setSelectedRole(selectedRole === r.name ? null : r.name)}
              >
                <div className="role-card-top">
                  <div className="role-card-icon"><Icon size={18} /></div>
                  <span className="role-count">{count}</span>
                </div>
                <strong>{r.name}</strong>
                <span className="role-perm-count">{r.permissions.length} permissions</span>
              </button>
            );
          })}
        </div>

        {selectedRoleDef && (
          <div className="role-detail-panel">
            <div className="role-detail-header">
              <div className="role-detail-icon">
                <selectedRoleDef.icon size={20} />
              </div>
              <div>
                <h3>{selectedRoleDef.name}</h3>
                <span>{roleCounts[selectedRoleDef.name] || 0} utilisateur(s) avec ce rôle</span>
              </div>
            </div>
            <div className="role-perm-list">
              {selectedRoleDef.permissions.map((p, i) => (
                <div className="role-perm-item" key={i}>
                  <CheckCircle size={15} />
                  <span>{p}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </SectionCard>

      <SectionCard title="Liste des utilisateurs" subtitle="Comptes et dernières connexions" action={
        <ExportButton
          filename="utilisateurs_2026_2027"
          title="Utilisateurs & rôles — 2026/2027"
          subtitle="Liste des comptes utilisateurs"
          sheetName="Utilisateurs"
          columns={[
            { header: 'Nom', accessor: (u) => u.name },
            { header: 'Email', accessor: (u) => u.email },
            { header: 'Rôle', accessor: (u) => u.role },
            { header: 'Statut', accessor: (u) => u.status },
            { header: 'Dernière connexion', accessor: (u) => u.lastLogin },
          ]}
          rows={filtered}
        />
      }>
        <div className="filter-bar">
          <label className="search-box filter-search">
            <Search size={17} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Rechercher un utilisateur..." aria-label="Rechercher" />
          </label>
          <div className="filter-chips">
            {roleFilters.map((f) => (
              <button key={f} className={`filter-chip ${roleFilter === f ? 'active' : ''}`} onClick={() => setRoleFilter(f)}>{f}</button>
            ))}
          </div>
        </div>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Utilisateur</th>
                <th>Email</th>
                <th>Rôle</th>
                <th>Dernière connexion</th>
                <th>Statut</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length ? filtered.map((u, i) => {
                const rd = roleDefs.find((r) => r.name === u.role);
                return (
                  <tr key={i}>
                    <td>
                      <div className="cell-student">
                        <div className="cell-avatar">{u.name.charAt(0)}</div>
                        <div><strong>{u.name}</strong></div>
                      </div>
                    </td>
                    <td style={{ fontSize: '13px', color: 'var(--gray-500)' }}>{u.email}</td>
                    <td><Badge text={u.role} variant={rd?.color || 'blue'} /></td>
                    <td style={{ fontSize: '13px', color: 'var(--gray-400)' }}>{u.lastLogin}</td>
                    <td><Badge text={u.status === 'actif' ? 'Actif' : 'Inactif'} variant={u.status === 'actif' ? 'green' : 'gray'} /></td>
                    <td>
                      <button
                        className="text-button"
                        style={{ fontSize: '12px', padding: '6px 12px' }}
                        onClick={() => handleToggleStatus(users.indexOf(u))}
                      >
                        {u.status === 'actif' ? 'Désactiver' : 'Activer'}
                      </button>
                    </td>
                  </tr>
                );
              }) : (
                <tr><td colSpan={6}><div className="empty-state">Aucun utilisateur trouvé.</div></td></tr>
              )}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* Modal: Ajouter utilisateur */}
      <Modal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Ajouter un utilisateur"
        subtitle="Créer un nouveau compte avec rôle et permissions"
        footer={
          <>
            <button className="modal-btn modal-btn-secondary" onClick={() => setShowAddModal(false)}>Annuler</button>
            <button className="modal-btn modal-btn-primary" onClick={handleAddUser}>
              <Plus size={15} /> Créer le compte
            </button>
          </>
        }
      >
        <div className="modal-form-grid">
          <div className="modal-field full">
            <label htmlFor="csrt-utilisateurs-355">Nom complet</label>
            <input id="csrt-utilisateurs-355"
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="ex: Marie Bockia"
            />
          </div>
          <div className="modal-field full">
            <label htmlFor="csrt-utilisateurs-364">Email</label>
            <input id="csrt-utilisateurs-364"
              type="text"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="ex: m.bockia@csrt.cg"
            />
          </div>
          <div className="modal-field full">
            <label htmlFor="csrt-utilisateurs-373">Rôle</label>
            <select id="csrt-utilisateurs-373" value={form.role} onChange={(e) => { const role = allRoles.find((r) => r === e.target.value); if (role) setForm({ ...form, role }); }}>
              {allRoles.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
        </div>
      </Modal>

      {/* Modal: Journal d'audit */}
      <Modal
        open={showAuditModal}
        onClose={() => setShowAuditModal(false)}
        title="Journal d'audit"
        subtitle="Historique des actions des utilisateurs"
        width={620}
        footer={
          <button className="modal-btn modal-btn-secondary" onClick={() => setShowAuditModal(false)}>Fermer</button>
        }
      >
        <div className="audit-log">
          {auditLog.map((entry, i) => (
            <div className="audit-entry" key={i}>
              <div className={`audit-dot ${entry.action}`}>
                {entry.action === 'create' && <Plus size={16} />}
                {entry.action === 'update' && <UserCog size={16} />}
                {entry.action === 'delete' && <X size={16} />}
                {entry.action === 'login' && <KeyRound size={16} />}
                {entry.action === 'role' && <ShieldCheck size={16} />}
              </div>
              <div className="audit-entry-body">
                <strong>{entry.user}</strong>
                <span>{auditActionLabel[entry.action]} · {entry.detail}</span>
              </div>
              <span className="audit-entry-time">{entry.time}</span>
            </div>
          ))}
        </div>
      </Modal>

      {/* Modal: Gérer les rôles */}
      <Modal
        open={showRolesModal}
        onClose={() => setShowRolesModal(false)}
        title="Gérer les rôles"
        subtitle="Permissions associées à chaque rôle"
        width={600}
        footer={
          <button className="modal-btn modal-btn-secondary" onClick={() => setShowRolesModal(false)}>Fermer</button>
        }
      >
        <div className="audit-log">
          {roleDefs.map((r) => {
            const Icon = r.icon;
            return (
              <div className="audit-entry" key={r.name}>
                <div className={`audit-dot ${r.color === 'red' ? 'delete' : r.color === 'blue' ? 'update' : r.color === 'green' ? 'create' : r.color === 'gold' ? 'login' : r.color === 'purple' ? 'role' : 'update'}`}>
                  <Icon size={16} />
                </div>
                <div className="audit-entry-body">
                  <strong>{r.name}</strong>
                  <span>{r.permissions.join(' · ')}</span>
                </div>
                <Badge text={`${roleCounts[r.name] || 0} user(s)`} variant={r.color} />
              </div>
            );
          })}
        </div>
      </Modal>

      {toast && (
        <div className={`toast toast-${toast.type}`}>
          {toast.type === 'success' && <CheckCircle size={18} />}
          {toast.type === 'error' && <X size={18} />}
          {toast.type === 'info' && <ShieldCheck size={18} />}
          {toast.message}
        </div>
      )}
    </>
  );
}
