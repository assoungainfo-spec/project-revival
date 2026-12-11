import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle,
  ClipboardCheck,
  Clock3,
  Download,
  FileText,
  Printer,
  Trash2,
  UserPlus,
  X,
  XCircle,
} from 'lucide-react';
import { Modal, PageHeader, StatCard, SectionCard, Badge, Sparkline } from '@/csrt/components/shared';

import { ExportButton } from '@/csrt/components/ExportButton';

type Inscription = {
  id: string;
  // Élève
  firstName: string;
  lastName: string;
  birthDate: string;
  birthPlace: string;
  gender: 'M' | 'F';
  nationality: string;
  previousSchool: string;
  classRequested: string;
  // Parent / tuteur
  parentName: string;
  parentRelation: string;
  parentProfession: string;
  parentPhone: string;
  parentAddress: string;
  // Pièces jointes
  hasBirthCert: boolean;
  hasPhoto: boolean;
  hasReportCard: boolean;
  hasTransferCert: boolean;
  // Meta
  date: string;
  status: 'en attente' | 'validée' | 'rejetée';
};

const initialInscriptions: Inscription[] = [
  { id: 'INS-001', firstName: 'Grâce', lastName: 'Mavoungou', birthDate: '14/03/2015', birthPlace: 'Pointe-Noire', gender: 'F', nationality: 'Congolaise', previousSchool: 'École Tchiali', classRequested: 'CM2 B', parentName: 'Mme Mavoungou', parentRelation: 'Mère', parentProfession: 'Commerçante', parentPhone: '+242 06 234 56 78', parentAddress: 'Arr. 4 Tondo', hasBirthCert: true, hasPhoto: true, hasReportCard: true, hasTransferCert: true, date: '18 sept.', status: 'validée' },
  { id: 'INS-002', firstName: 'David', lastName: 'Ngoma', birthDate: '22/07/2014', birthPlace: 'Pointe-Noire', gender: 'M', nationality: 'Congolaise', previousSchool: 'Lycée Savorgnan', classRequested: '6e A', parentName: 'M. & Mme Ngoma', parentRelation: 'Parents', parentProfession: 'Fonctionnaire', parentPhone: '+242 06 123 45 67', parentAddress: 'Centre-ville', hasBirthCert: true, hasPhoto: true, hasReportCard: true, hasTransferCert: true, date: '17 sept.', status: 'validée' },
  { id: 'INS-003', firstName: 'Sarah', lastName: 'Loemba', birthDate: '09/11/2013', birthPlace: 'Brazzaville', gender: 'F', nationality: 'Congolaise', previousSchool: '—', classRequested: '5e B', parentName: 'M. Loemba', parentRelation: 'Père', parentProfession: 'Chauffeur', parentPhone: '+242 06 345 67 89', parentAddress: 'Arr. 6 Ngoyo', hasBirthCert: true, hasPhoto: false, hasReportCard: true, hasTransferCert: false, date: '16 sept.', status: 'en attente' },
  { id: 'INS-004', firstName: 'Eric', lastName: 'Bouity', birthDate: '30/01/2012', birthPlace: 'Pointe-Noire', gender: 'M', nationality: 'Congolaise', previousSchool: 'Collège Mafouta', classRequested: '4e A', parentName: 'Mme Bouity', parentRelation: 'Mère', parentProfession: 'Couturière', parentPhone: '+242 06 456 78 90', parentAddress: 'Arr. 3 Tié-Tié', hasBirthCert: true, hasPhoto: true, hasReportCard: true, hasTransferCert: true, date: '15 sept.', status: 'en attente' },
  { id: 'INS-005', firstName: 'Naomi', lastName: 'Mboussi', birthDate: '17/05/2011', birthPlace: 'Pointe-Noire', gender: 'F', nationality: 'Congolaise', previousSchool: 'Collège Libiki', classRequested: '3e B', parentName: 'M. Mboussi', parentRelation: 'Père', parentProfession: 'Mécanicien', parentPhone: '+242 06 567 89 01', parentAddress: 'Arr. 5 Fond Tié', hasBirthCert: true, hasPhoto: false, hasReportCard: false, hasTransferCert: false, date: '14 sept.', status: 'en attente' },
  { id: 'INS-006', firstName: 'Junior', lastName: 'Nganga', birthDate: '03/09/2015', birthPlace: 'Dolisie', gender: 'M', nationality: 'Congolaise', previousSchool: 'École Makosso', classRequested: 'CM1 A', parentName: 'Mme Nganga', parentRelation: 'Mère', parentProfession: 'Infirmière', parentPhone: '+242 06 678 90 12', parentAddress: 'Arr. 2 Lumumba', hasBirthCert: true, hasPhoto: true, hasReportCard: true, hasTransferCert: true, date: '13 sept.', status: 'validée' },
  { id: 'INS-007', firstName: 'Prisca', lastName: 'Malonga', birthDate: '28/12/2014', birthPlace: 'Pointe-Noire', gender: 'F', nationality: 'Congolaise', previousSchool: '—', classRequested: '6e B', parentName: 'Mme Malonga', parentRelation: 'Mère', parentProfession: 'Vendeuse', parentPhone: '+242 06 789 01 23', parentAddress: 'Arr. 4 Tondo', hasBirthCert: false, hasPhoto: true, hasReportCard: false, hasTransferCert: false, date: '12 sept.', status: 'rejetée' },
  { id: 'INS-008', firstName: 'Steve', lastName: 'Tchicaya', birthDate: '15/04/2013', birthPlace: 'Nkayi', gender: 'M', nationality: 'Congolaise', previousSchool: 'Collège Mafouta', classRequested: '5e A', parentName: 'M. Tchicaya', parentRelation: 'Père', parentProfession: 'Électricien', parentPhone: '+242 06 890 12 34', parentAddress: 'Arr. 1 Centre', hasBirthCert: true, hasPhoto: true, hasReportCard: true, hasTransferCert: true, date: '11 sept.', status: 'en attente' },
];

const statusFilters = ['Toutes', 'en attente', 'validée', 'rejetée'] as const;
const classOptions = ['CM2 B', 'CM1 A', '6e A', '6e B', '5e A', '5e B', '4e A', '3e A', '3e B'];
const relationOptions = ['Père', 'Mère', 'Parents', 'Tuteur légal'];

const quickActions = [
  { label: 'Nouvelle demande', icon: UserPlus, tone: 'blue' },
  { label: 'Valider en lot', icon: CheckCircle, tone: 'green' },
  { label: 'Documents manquants', icon: FileText, tone: 'gold' },
  { label: 'Exporter', icon: Download, tone: 'sky' },
];

const emptyForm = {
  firstName: '', lastName: '', birthDate: '', birthPlace: '', gender: 'M' as 'M' | 'F',
  nationality: 'Congolaise', previousSchool: '', classRequested: 'CM2 B',
  parentName: '', parentRelation: 'Père', parentProfession: '', parentPhone: '', parentAddress: '',
  hasBirthCert: false, hasPhoto: false, hasReportCard: false, hasTransferCert: false,
};

type Toast = { message: string; type: 'success' | 'error' | 'info' } | null;

export default function Inscriptions() {
  const [filter, setFilter] = useState<typeof statusFilters[number]>('Toutes');
  const [inscriptions, setInscriptions] = useState<Inscription[]>(initialInscriptions);
  const [modalOpen, setModalOpen] = useState(false);
  const [success, setSuccess] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [detail, setDetail] = useState<Inscription | null>(null);
  const [toast, setToast] = useState<Toast>(null);
  const [showValiderLotModal, setShowValiderLotModal] = useState(false);
  const [showDocsManquantsModal, setShowDocsManquantsModal] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const filtered = useMemo(() => {
    if (filter === 'Toutes') return inscriptions;
    return inscriptions.filter((i) => i.status === filter);
  }, [filter, inscriptions]);

  const pending = inscriptions.filter((i) => i.status === 'en attente').length;
  const validated = inscriptions.filter((i) => i.status === 'validée').length;
  const rejected = inscriptions.filter((i) => i.status === 'rejetée').length;
  const incomplete = inscriptions.filter((i) => !i.hasBirthCert || !i.hasPhoto || !i.hasReportCard).length;

  const docsComplete = (i: Inscription) => i.hasBirthCert && i.hasPhoto && i.hasReportCard;

  const pendingInscriptions = inscriptions.filter((i) => i.status === 'en attente');
  const incompleteInscriptions = inscriptions.filter(
    (i) => !i.hasBirthCert || !i.hasPhoto || !i.hasReportCard || !i.hasTransferCert,
  );

  const openModal = () => {
    setForm(emptyForm);
    setSuccess(false);
    setModalOpen(true);
  };

  const openValiderLotModal = () => {
    setSelectedIds([]);
    setShowValiderLotModal(true);
  };

  const openDocsManquantsModal = () => {
    setShowDocsManquantsModal(true);
  };

  const handleExport = () => {
    void import('@/lib/export').then(({ exportPDF }) => {
      exportPDF('inscriptions_2026_2027', 'Inscriptions scolaires 2026/2027', 'Demandes d\'admission', [
        { header: 'N°', accessor: (i: Inscription) => i.id },
        { header: 'Nom', accessor: (i: Inscription) => `${i.firstName} ${i.lastName}` },
        { header: 'Classe', accessor: (i: Inscription) => i.classRequested },
        { header: 'Parent', accessor: (i: Inscription) => i.parentName },
        { header: 'Téléphone', accessor: (i: Inscription) => i.parentPhone },
        { header: 'Statut', accessor: (i: Inscription) => i.status },
      ], filtered);
    });
    setToast({ message: 'Export PDF généré.', type: 'success' });
  };

  const handleQuickAction = (label: string) => {
    switch (label) {
      case 'Nouvelle demande':
        openModal();
        break;
      case 'Valider en lot':
        openValiderLotModal();
        break;
      case 'Documents manquants':
        openDocsManquantsModal();
        break;
      case 'Exporter':
        handleExport();
        break;
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const selectAll = () => {
    setSelectedIds(pendingInscriptions.map((i) => i.id));
  };

  const validerSelection = () => {
    if (selectedIds.length === 0) return;
    setInscriptions((prev) =>
      prev.map((i) =>
        selectedIds.includes(i.id) ? { ...i, status: 'validée' as const } : i,
      ),
    );
    setToast({ message: `${selectedIds.length} inscription(s) validée(s).`, type: 'success' });
    setSelectedIds([]);
    setShowValiderLotModal(false);
  };

  const handleSubmit = (e?: React.FormEvent | React.MouseEvent) => {
    e?.preventDefault();
    if (!form.firstName.trim() || !form.lastName.trim() || !form.parentName.trim()) return;
    const newInscription: Inscription = {
      id: `INS-${String(inscriptions.length + 1).padStart(3, '0')}`,
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      birthDate: form.birthDate || '—',
      birthPlace: form.birthPlace || '—',
      gender: form.gender,
      nationality: form.nationality || 'Congolaise',
      previousSchool: form.previousSchool || '—',
      classRequested: form.classRequested,
      parentName: form.parentName.trim(),
      parentRelation: form.parentRelation,
      parentProfession: form.parentProfession || '—',
      parentPhone: form.parentPhone.trim() || '—',
      parentAddress: form.parentAddress || '—',
      hasBirthCert: form.hasBirthCert,
      hasPhoto: form.hasPhoto,
      hasReportCard: form.hasReportCard,
      hasTransferCert: form.hasTransferCert,
      date: new Date().toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' }).replace('.', ''),
      status: 'en attente',
    };
    setInscriptions([newInscription, ...inscriptions]);
    setSuccess(true);
    setTimeout(() => { setModalOpen(false); setSuccess(false); }, 1800);
  };

  const handleAction = (item: Inscription, action: 'validée' | 'rejetée') => {
    setInscriptions(inscriptions.map((i) => i.id === item.id ? { ...i, status: action } : i));
  };

  const deleteInscription = (item: Inscription) => {
    setInscriptions(inscriptions.filter((i) => i.id !== item.id));
    setDetail(null);
  };

  const fullName = (i: Inscription) => `${i.firstName} ${i.lastName}`;

  const missingDocs = (i: Inscription) => {
    const docs: { label: string; present: boolean }[] = [
      { label: 'Acte de naissance', present: i.hasBirthCert },
      { label: 'Photo d\'identité', present: i.hasPhoto },
      { label: 'Bulletin précédent', present: i.hasReportCard },
      { label: 'Certificat de transfert', present: i.hasTransferCert },
    ];
    return docs.filter((d) => !d.present);
  };

  return (
    <>
      <PageHeader
        title="Inscriptions"
        subtitle="Gérez les demandes d'admission et le processus d'enrôlement — 2026–2027"
        date="Vendredi 26 septembre 2026"
      />

      <div className="dashboard-actions-row">
        <span className="dashboard-actions-label">Actions rapides :</span>
        <div className="dashboard-actions">
          {quickActions.map((a) => {
            const Icon = a.icon;
            return (
              <button className={`dashboard-action action-${a.tone}`} key={a.label} onClick={() => handleQuickAction(a.label)}>
                <Icon size={14} /> {a.label}
              </button>
            );
          })}
        </div>
        <span className="sync-status"><i /> {pending} dossiers en attente</span>
      </div>

      <section className="dashboard-kpi-grid">
        <StatCard label="Demandes totales" value={String(inscriptions.length)} unit="" trendType="positive" trendLabel={`+${inscriptions.length - 8}`} subLabel="cette semaine" icon={ClipboardCheck} variant="navy">
          <Sparkline data={[4, 6, 7, 8, 9, 10, 11, 12]} color="#0d2342" />
        </StatCard>
        <StatCard label="En attente" value={String(pending)} unit="" trendType="warning" trendLabel="À traiter" subLabel="avant vendredi" icon={Clock3} variant="gold">
          <div className="progress-track"><div style={{ width: `${(pending / inscriptions.length) * 100}%` }} /></div>
        </StatCard>
        <StatCard label="Validées" value={String(validated)} unit="" trendType="positive" trendLabel="+2" subLabel="cette semaine" icon={CheckCircle} variant="green">
          <Sparkline data={[1, 2, 2, 3, 3, 4, 4, 5]} color="#059669" />
        </StatCard>
        <StatCard label="Rejetées" value={String(rejected)} unit="" trendType="negative" trendLabel="Pièces manquantes" subLabel="à revoir" icon={XCircle} variant="red" />
        <StatCard label="Dossiers incomplets" value={String(incomplete)} unit="" trendType="warning" trendLabel="À compléter" subLabel="documents manquants" icon={FileText} variant="purple" />
        <StatCard label="Délai moyen" value="2,3" unit="j" subLabel="depuis dépôt" icon={Clock3} variant="blue" />
      </section>

      <SectionCard title="Demandes d'admission" subtitle="Cliquez sur une demande pour voir la fiche complète" action={
        <ExportButton
          filename="inscriptions_2026_2027"
          title="Inscriptions scolaires 2026/2027"
          subtitle="Demandes d'admission"
          sheetName="Inscriptions"
          columns={[
            { header: 'N°', accessor: (i) => i.id },
            { header: 'Prénom', accessor: (i) => i.firstName },
            { header: 'Nom', accessor: (i) => i.lastName },
            { header: 'Sexe', accessor: (i) => (i.gender === 'F' ? 'Féminin' : 'Masculin') },
            { header: 'Date naissance', accessor: (i) => i.birthDate },
            { header: 'Lieu naissance', accessor: (i) => i.birthPlace },
            { header: 'Nationalité', accessor: (i) => i.nationality },
            { header: 'Ancien établissement', accessor: (i) => i.previousSchool },
            { header: 'Classe demandée', accessor: (i) => i.classRequested },
            { header: 'Parent', accessor: (i) => i.parentName },
            { header: 'Lien', accessor: (i) => i.parentRelation },
            { header: 'Profession', accessor: (i) => i.parentProfession },
            { header: 'Téléphone', accessor: (i) => i.parentPhone },
            { header: 'Adresse', accessor: (i) => i.parentAddress },
            { header: 'Acte naissance', accessor: (i) => (i.hasBirthCert ? 'Oui' : 'Non') },
            { header: 'Photo', accessor: (i) => (i.hasPhoto ? 'Oui' : 'Non') },
            { header: 'Bulletin', accessor: (i) => (i.hasReportCard ? 'Oui' : 'Non') },
            { header: 'Certif. transfert', accessor: (i) => (i.hasTransferCert ? 'Oui' : 'Non') },
            { header: 'Date demande', accessor: (i) => i.date },
            { header: 'Statut', accessor: (i) => i.status },
          ]}
          rows={filtered}
        />
      }>
        <div className="filter-chips">
          {statusFilters.map((f) => (
            <button key={f} className={`filter-chip ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
              {f === 'Toutes' ? 'Toutes' : f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>N°</th>
                <th>Élève</th>
                <th>Classe</th>
                <th>Parent</th>
                <th>Date</th>
                <th>Dossier</th>
                <th>Statut</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length ? filtered.map((item) => (
                <tr key={item.id}>
                  <td><span className="cell-class">{item.id}</span></td>
                  <td>
                    <button className="cell-student-btn" onClick={() => setDetail(item)}>
                      <div className="cell-avatar">{item.firstName.charAt(0)}</div>
                      <div><strong>{fullName(item)}</strong><span>{item.gender === 'F' ? 'Fille' : 'Garçon'} · {item.birthDate}</span></div>
                    </button>
                  </td>
                  <td>{item.classRequested}</td>
                  <td><div><strong style={{ fontSize: '13px' }}>{item.parentName}</strong><span style={{ fontSize: '11px', color: 'var(--gray-400)' }}>{item.parentPhone}</span></div></td>
                  <td style={{ fontSize: '13px', color: 'var(--gray-400)' }}>{item.date}</td>
                  <td><Badge text={docsComplete(item) ? 'Complet' : 'Incomplet'} variant={docsComplete(item) ? 'green' : 'gold'} /></td>
                  <td><Badge text={item.status === 'en attente' ? 'En attente' : item.status === 'validée' ? 'Validée' : 'Rejetée'} variant={item.status === 'validée' ? 'green' : item.status === 'rejetée' ? 'red' : 'gold'} /></td>
                  <td>
                    <div className="row-actions">
                      <button className="action-btn" aria-label="Voir" onClick={() => setDetail(item)}><FileText size={16} /></button>
                      {item.status === 'en attente' && (
                        <>
                          <button className="action-btn approve" aria-label="Valider" onClick={() => handleAction(item, 'validée')}><CheckCircle size={16} /></button>
                          <button className="action-btn reject" aria-label="Rejeter" onClick={() => handleAction(item, 'rejetée')}><XCircle size={16} /></button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              )) : <tr><td colSpan={8}><div className="empty-state">Aucune demande dans cette catégorie.</div></td></tr>}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* New inscription modal */}
      {modalOpen && (
        <div className="modal-overlay" role="presentation" onClick={(e) => { if (e.target === e.currentTarget) setModalOpen(false); }}>
          <div className="modal-card" style={{ maxWidth: '640px' }}>
            <div className="modal-header">
              <div>
                <h3>Fiche d'inscription scolaire — 2026/2027</h3>
                <p>Renseignez les informations de l'élève et du parent/tuteur</p>
              </div>
              <button className="modal-close" onClick={() => setModalOpen(false)} aria-label="Fermer"><X size={18} /></button>
            </div>
            <div className="modal-body">
              {success ? (
                <div className="modal-success"><CheckCircle size={18} /> Demande enregistrée avec succès !</div>
              ) : (
                <form className="settings-form" onSubmit={handleSubmit}>
                  <div className="form-section-title">Informations de l'élève</div>
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="csrt-inscriptions-375" className="form-label">Prénom *</label>
                      <input id="csrt-inscriptions-375" className="form-input" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} placeholder="Ex: Grâce" autoFocus />
                    </div>
                    <div className="form-group">
                      <label htmlFor="csrt-inscriptions-379" className="form-label">Nom *</label>
                      <input id="csrt-inscriptions-379" className="form-input" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} placeholder="Ex: Mavoungou" />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="csrt-inscriptions-385" className="form-label">Date de naissance</label>
                      <input id="csrt-inscriptions-385" className="form-input" value={form.birthDate} onChange={(e) => setForm({ ...form, birthDate: e.target.value })} placeholder="JJ/MM/AAAA" />
                    </div>
                    <div className="form-group">
                      <label htmlFor="csrt-inscriptions-389" className="form-label">Lieu de naissance</label>
                      <input id="csrt-inscriptions-389" className="form-input" value={form.birthPlace} onChange={(e) => setForm({ ...form, birthPlace: e.target.value })} placeholder="Ex: Pointe-Noire" />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="csrt-inscriptions-395" className="form-label">Sexe</label>
                      <select id="csrt-inscriptions-395" className="form-select" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value === 'F' ? 'F' : 'M' })}>
                        <option value="M">Masculin</option>
                        <option value="F">Féminin</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label htmlFor="csrt-inscriptions-402" className="form-label">Nationalité</label>
                      <input id="csrt-inscriptions-402" className="form-input" value={form.nationality} onChange={(e) => setForm({ ...form, nationality: e.target.value })} placeholder="Ex: Congolaise" />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="csrt-inscriptions-408" className="form-label">Ancien établissement</label>
                      <input id="csrt-inscriptions-408" className="form-input" value={form.previousSchool} onChange={(e) => setForm({ ...form, previousSchool: e.target.value })} placeholder="Ex: École Tchiali (si applicable)" />
                    </div>
                    <div className="form-group">
                      <label htmlFor="csrt-inscriptions-412" className="form-label">Classe demandée *</label>
                      <select id="csrt-inscriptions-412" className="form-select" value={form.classRequested} onChange={(e) => setForm({ ...form, classRequested: e.target.value })}>
                        {classOptions.map((c) => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                  </div>

                  <div className="form-section-title">Parent / Tuteur</div>
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="csrt-inscriptions-422" className="form-label">Nom du parent *</label>
                      <input id="csrt-inscriptions-422" className="form-input" value={form.parentName} onChange={(e) => setForm({ ...form, parentName: e.target.value })} placeholder="Ex: Mme Mavoungou" />
                    </div>
                    <div className="form-group">
                      <label htmlFor="csrt-inscriptions-426" className="form-label">Lien de parenté</label>
                      <select id="csrt-inscriptions-426" className="form-select" value={form.parentRelation} onChange={(e) => setForm({ ...form, parentRelation: e.target.value })}>
                        {relationOptions.map((r) => <option key={r} value={r}>{r}</option>)}
                      </select>
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="csrt-inscriptions-434" className="form-label">Profession</label>
                      <input id="csrt-inscriptions-434" className="form-input" value={form.parentProfession} onChange={(e) => setForm({ ...form, parentProfession: e.target.value })} placeholder="Ex: Commerçante" />
                    </div>
                    <div className="form-group">
                      <label htmlFor="csrt-inscriptions-438" className="form-label">Téléphone</label>
                      <input id="csrt-inscriptions-438" className="form-input" value={form.parentPhone} onChange={(e) => setForm({ ...form, parentPhone: e.target.value })} placeholder="+242 06 ..." />
                    </div>
                  </div>
                  <div className="form-group">
                    <label htmlFor="csrt-inscriptions-443" className="form-label">Adresse</label>
                    <input id="csrt-inscriptions-443" className="form-input" value={form.parentAddress} onChange={(e) => setForm({ ...form, parentAddress: e.target.value })} placeholder="Ex: Arrondissement 4 Tondo" />
                  </div>

                  <div className="form-section-title">Pièces jointes</div>
                  <div className="checkbox-grid">
                    {([
                      { key: 'hasBirthCert', label: 'Acte de naissance' },
                      { key: 'hasPhoto', label: "Photo d'identité" },
                      { key: 'hasReportCard', label: 'Bulletin précédent' },
                      { key: 'hasTransferCert', label: 'Certificat de transfert' },
                    ] as const).map((doc) => (
                      <label key={doc.key} className="checkbox-pill">
                        <input type="checkbox" checked={form[doc.key]} onChange={(e) => setForm({ ...form, [doc.key]: e.target.checked })} />
                        <span>{form[doc.key] ? <CheckCircle size={15} /> : <X size={15} />}</span>
                        {doc.label}
                      </label>
                    ))}
                  </div>
                </form>
              )}
            </div>
            {!success && (
              <div className="modal-footer">
                <button className="dashboard-action" onClick={() => setModalOpen(false)}>Annuler</button>
                <button className="send-button" onClick={handleSubmit} disabled={!form.firstName.trim() || !form.lastName.trim() || !form.parentName.trim()}><CheckCircle size={16} /> Enregistrer la demande</button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Detail modal */}
      {detail && (
        <div className="modal-overlay" role="presentation" onClick={(e) => { if (e.target === e.currentTarget) setDetail(null); }}>
          <div className="modal-card" style={{ maxWidth: '600px' }}>
            <div className="modal-header">
              <div>
                <h3>Fiche d'inscription — {detail.id}</h3>
                <p>{fullName(detail)} · {detail.classRequested}</p>
              </div>
              <button className="modal-close" onClick={() => setDetail(null)} aria-label="Fermer"><X size={18} /></button>
            </div>
            <div className="modal-body">
              <div className="fiche-detail">
                <div className="fiche-section">
                  <div className="fiche-section-title">Informations de l'élève</div>
                  <div className="fiche-grid">
                    <div><dt>Prénom</dt><dd>{detail.firstName}</dd></div>
                    <div><dt>Nom</dt><dd>{detail.lastName}</dd></div>
                    <div><dt>Date de naissance</dt><dd>{detail.birthDate}</dd></div>
                    <div><dt>Lieu de naissance</dt><dd>{detail.birthPlace}</dd></div>
                    <div><dt>Sexe</dt><dd>{detail.gender === 'F' ? 'Féminin' : 'Masculin'}</dd></div>
                    <div><dt>Nationalité</dt><dd>{detail.nationality}</dd></div>
                    <div><dt>Ancien établissement</dt><dd>{detail.previousSchool}</dd></div>
                    <div><dt>Classe demandée</dt><dd>{detail.classRequested}</dd></div>
                  </div>
                </div>
                <div className="fiche-section">
                  <div className="fiche-section-title">Parent / Tuteur</div>
                  <div className="fiche-grid">
                    <div><dt>Nom</dt><dd>{detail.parentName}</dd></div>
                    <div><dt>Lien</dt><dd>{detail.parentRelation}</dd></div>
                    <div><dt>Profession</dt><dd>{detail.parentProfession}</dd></div>
                    <div><dt>Téléphone</dt><dd>{detail.parentPhone}</dd></div>
                    <div><dt>Adresse</dt><dd>{detail.parentAddress}</dd></div>
                  </div>
                </div>
                <div className="fiche-section">
                  <div className="fiche-section-title">Pièces jointes</div>
                  <div className="fiche-docs">
                    <span className={`fiche-doc ${detail.hasBirthCert ? 'doc-ok' : 'doc-missing'}`}>{detail.hasBirthCert ? <CheckCircle size={14} /> : <X size={14} />} Acte de naissance</span>
                    <span className={`fiche-doc ${detail.hasPhoto ? 'doc-ok' : 'doc-missing'}`}>{detail.hasPhoto ? <CheckCircle size={14} /> : <X size={14} />} Photo d'identité</span>
                    <span className={`fiche-doc ${detail.hasReportCard ? 'doc-ok' : 'doc-missing'}`}>{detail.hasReportCard ? <CheckCircle size={14} /> : <X size={14} />} Bulletin précédent</span>
                    <span className={`fiche-doc ${detail.hasTransferCert ? 'doc-ok' : 'doc-missing'}`}>{detail.hasTransferCert ? <CheckCircle size={14} /> : <X size={14} />} Certificat de transfert</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="dashboard-action" onClick={() => deleteInscription(detail)}><Trash2 size={15} /> Supprimer</button>
              <button className="dashboard-action" onClick={() => window.print()}><Printer size={15} /> Imprimer</button>
              {detail.status === 'en attente' && (
                <>
                  <button className="dashboard-action action-red" onClick={() => { handleAction(detail, 'rejetée'); setDetail(null); }}><XCircle size={15} /> Rejeter</button>
                  <button className="send-button" onClick={() => { handleAction(detail, 'validée'); setDetail(null); }}><CheckCircle size={15} /> Valider</button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Valider en lot modal */}
      <Modal
        open={showValiderLotModal}
        onClose={() => setShowValiderLotModal(false)}
        title="Valider en lot"
        subtitle="Sélectionnez les demandes en attente à valider"
        width={620}
        footer={
          <>
            <button className="dashboard-action" onClick={() => setShowValiderLotModal(false)}>Annuler</button>
            <button className="dashboard-action" onClick={selectAll} disabled={pendingInscriptions.length === 0}>Tout sélectionner</button>
            <button className="send-button" onClick={validerSelection} disabled={selectedIds.length === 0}>
              <CheckCircle size={16} /> Valider la sélection{selectedIds.length ? ` (${selectedIds.length})` : ''}
            </button>
          </>
        }
      >
        {pendingInscriptions.length === 0 ? (
          <div className="empty-state">Aucune demande en attente à valider.</div>
        ) : (
          <div className="modal-list">
            {pendingInscriptions.map((item) => (
              <label key={item.id} className="modal-list-item">
                <input
                  type="checkbox"
                  checked={selectedIds.includes(item.id)}
                  onChange={() => toggleSelect(item.id)}
                />
                <div className="modal-list-item-main">
                  <strong>{fullName(item)}</strong>
                  <span>{item.id} · {item.classRequested} · {item.parentName}</span>
                </div>
                <Badge text="En attente" variant="gold" />
              </label>
            ))}
          </div>
        )}
      </Modal>

      {/* Documents manquants modal */}
      <Modal
        open={showDocsManquantsModal}
        onClose={() => setShowDocsManquantsModal(false)}
        title="Documents manquants"
        subtitle="Dossiers avec pièces incomplètes"
        width={640}
        footer={
          <button className="send-button" onClick={() => setShowDocsManquantsModal(false)}>Fermer</button>
        }
      >
        {incompleteInscriptions.length === 0 ? (
          <div className="empty-state">Tous les dossiers sont complets.</div>
        ) : (
          <div className="modal-list">
            {incompleteInscriptions.map((item) => {
              const missing = missingDocs(item);
              return (
                <div key={item.id} className="modal-list-item modal-list-item-stacked">
                  <div className="modal-list-item-main">
                    <strong>{fullName(item)}</strong>
                    <span>{item.id} · {item.classRequested} · {item.parentName}</span>
                  </div>
                  <div className="modal-docs-status">
                    {[
                      { label: 'Acte de naissance', present: item.hasBirthCert },
                      { label: 'Photo d\'identité', present: item.hasPhoto },
                      { label: 'Bulletin précédent', present: item.hasReportCard },
                      { label: 'Certificat de transfert', present: item.hasTransferCert },
                    ].map((doc) => (
                      <span key={doc.label} className={`modal-doc-pill ${doc.present ? 'doc-ok' : 'doc-missing'}`}>
                        {doc.present ? <CheckCircle size={14} /> : <X size={14} />}
                        {doc.label}
                      </span>
                    ))}
                  </div>
                  <Badge text={`${missing.length} manquant(s)`} variant="gold" />
                </div>
              );
            })}
          </div>
        )}
      </Modal>

      {/* Toast */}
      {toast && (
        <div className={`toast toast-${toast.type}`}>
          {toast.type === 'success' && <CheckCircle size={18} />}
          {toast.type === 'error' && <XCircle size={18} />}
          {toast.type === 'info' && <FileText size={18} />}
          {toast.message}
        </div>
      )}
    </>
  );
}
