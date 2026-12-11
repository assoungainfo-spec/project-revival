import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle,
  CreditCard,
  Download,
  Eye,
  IdCard,
  Printer,
  QrCode,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { PageHeader, StatCard, SectionCard, Badge, Modal } from '@/csrt/components/shared';

type CardData = {
  id: string;
  name: string;
  class: string;
  gender: 'M' | 'F';
  birth: string;
  parent: string;
  phone: string;
  status: 'générée' | 'en attente' | 'expirée';
  issued: string;
  expiry: string;
};

const students: CardData[] = [
  { id: 'CSRT-2026-001', name: 'Grâce Mavoungou', class: 'CM2 B', gender: 'F', birth: '14/03/2015', parent: 'Mme Mavoungou', phone: '+242 06 234 56 78', status: 'générée', issued: '05 sept. 2026', expiry: '31 août 2027' },
  { id: 'CSRT-2026-002', name: 'David Ngoma', class: '6e A', gender: 'M', birth: '22/07/2014', parent: 'M. & Mme Ngoma', phone: '+242 06 123 45 67', status: 'générée', issued: '05 sept. 2026', expiry: '31 août 2027' },
  { id: 'CSRT-2026-003', name: 'Sarah Loemba', class: '5e B', gender: 'F', birth: '09/11/2013', parent: 'M. Loemba', phone: '+242 06 345 67 89', status: 'en attente', issued: '—', expiry: '31 août 2027' },
  { id: 'CSRT-2026-004', name: 'Eric Bouity', class: '4e A', gender: 'M', birth: '30/01/2012', parent: 'Mme Bouity', phone: '+242 06 456 78 90', status: 'générée', issued: '06 sept. 2026', expiry: '31 août 2027' },
  { id: 'CSRT-2026-005', name: 'Naomi Mboussi', class: '3e B', gender: 'F', birth: '17/05/2011', parent: 'M. Mboussi', phone: '+242 06 567 89 01', status: 'en attente', issued: '—', expiry: '31 août 2027' },
  { id: 'CSRT-2026-006', name: 'Junior Nganga', class: 'CM1 A', gender: 'M', birth: '03/09/2015', parent: 'Mme Nganga', phone: '+242 06 678 90 12', status: 'générée', issued: '06 sept. 2026', expiry: '31 août 2027' },
  { id: 'CSRT-2026-007', name: 'Prisca Malonga', class: '6e B', gender: 'F', birth: '28/12/2014', parent: 'Mme Malonga', phone: '+242 06 789 01 23', status: 'expirée', issued: '10 sept. 2025', expiry: '31 août 2026' },
  { id: 'CSRT-2026-008', name: 'Steve Tchicaya', class: '5e A', gender: 'M', birth: '15/04/2013', parent: 'M. Tchicaya', phone: '+242 06 890 12 34', status: 'générée', issued: '07 sept. 2026', expiry: '31 août 2027' },
];

const statusFilters = ['Toutes', 'générée', 'en attente', 'expirée'] as const;

type Toast = { message: string; type: 'success' | 'error' | 'info' } | null;

const quickActions = [
  { label: 'Générer en lot', icon: Sparkles, tone: 'blue' as const },
  { label: 'Imprimer', icon: Printer, tone: 'green' as const },
  { label: 'Exporter PDF', icon: Download, tone: 'gold' as const },
  { label: 'Renouveler expirées', icon: IdCard, tone: 'sky' as const },
];

export default function CartesScolaires() {
  const [filter, setFilter] = useState<typeof statusFilters[number]>('Toutes');
  const [query, setQuery] = useState('');
  const [cards, setCards] = useState<CardData[]>(students);
  const [preview, setPreview] = useState<CardData | null>(null);
  const [generated, setGenerated] = useState<string | null>(null);
  const [toast, setToast] = useState<Toast>(null);
  const [showRenewModal, setShowRenewModal] = useState(false);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const filtered = useMemo(() => {
    return cards.filter((c) => {
      const matchesFilter = filter === 'Toutes' || c.status === filter;
      const q = query.trim().toLowerCase();
      const matchesQuery = !q || `${c.name} ${c.id} ${c.class}`.toLowerCase().includes(q);
      return matchesFilter && matchesQuery;
    });
  }, [cards, filter, query]);

  const generatedCount = cards.filter((c) => c.status === 'générée').length;
  const pendingCount = cards.filter((c) => c.status === 'en attente').length;
  const expiredCount = cards.filter((c) => c.status === 'expirée').length;

  const generateCard = (card: CardData) => {
    setCards(cards.map((c) => c.id === card.id ? { ...c, status: 'générée', issued: '25 sept. 2026' } : c));
    setGenerated(card.id);
    setTimeout(() => setGenerated(null), 2000);
  };

  const generateAll = () => {
    setCards(cards.map((c) => c.status === 'en attente' ? { ...c, status: 'générée', issued: '25 sept. 2026' } : c));
    setToast({ message: `${pendingCount} carte(s) générée(s) en lot.`, type: 'success' });
  };

  const handlePrint = () => {
    window.print();
    setToast({ message: 'Impression lancée.', type: 'success' });
  };

  const handleExportPDF = () => {
    void import('@/lib/export').then(({ exportPDF }) => {
      exportPDF('cartes_scolaires_2026_2027', 'Cartes scolaires — 2026/2027', 'Cartes d\'identité scolaires', [
        { header: 'Matricule', accessor: (c: CardData) => c.id },
        { header: 'Nom', accessor: (c: CardData) => c.name },
        { header: 'Classe', accessor: (c: CardData) => c.class },
        { header: 'Émission', accessor: (c: CardData) => c.issued },
        { header: 'Expiration', accessor: (c: CardData) => c.expiry },
        { header: 'Statut', accessor: (c: CardData) => c.status },
      ], filtered);
    });
    setToast({ message: 'Export PDF généré.', type: 'success' });
  };

  const handleRenewExpired = () => {
    const expiredCount = cards.filter((c) => c.status === 'expirée').length;
    setCards(cards.map((c) => c.status === 'expirée' ? { ...c, status: 'générée', issued: '25 sept. 2026', expiry: '31 août 2027' } : c));
    setShowRenewModal(false);
    setToast({ message: `${expiredCount} carte(s) expirée(s) renouvelée(s).`, type: 'success' });
  };

  const handleQuickAction = (label: string) => {
    if (label === 'Générer en lot') generateAll();
    else if (label === 'Imprimer') handlePrint();
    else if (label === 'Exporter PDF') handleExportPDF();
    else if (label === 'Renouveler expirées') setShowRenewModal(true);
  };

  return (
    <>
      <PageHeader
        title="Cartes scolaires"
        subtitle="Générez, imprimez et gérez les cartes d'identité scolaires — 2026–2027"
        date="Vendredi 25 septembre 2026"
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
                onClick={() => handleQuickAction(a.label)}
              >
                <Icon size={14} /> {a.label}
              </button>
            );
          })}
        </div>
        <span className="sync-status"><i /> {pendingCount} cartes à générer</span>
      </div>

      <section className="dashboard-kpi-grid">
        <StatCard label="Cartes totales" value={String(cards.length)} unit="" trendType="positive" trendLabel={`${generatedCount} actives`} subLabel="année 2026–2027" icon={IdCard} variant="navy" />
        <StatCard label="Générées" value={String(generatedCount)} unit="" trendType="positive" trendLabel="Prêtes à imprimer" subLabel="avec QR code" icon={CheckCircle} variant="green">
          <div className="progress-track"><div style={{ width: `${(generatedCount / cards.length) * 100}%` }} /></div>
        </StatCard>
        <StatCard label="En attente" value={String(pendingCount)} unit="" trendType="warning" trendLabel="À générer" subLabel="dossiers incomplets" icon={CreditCard} variant="gold" />
        <StatCard label="Expirées" value={String(expiredCount)} unit="" trendType="negative" trendLabel="À renouveler" subLabel="année 2025–2026" icon={IdCard} variant="red" />
      </section>

      <SectionCard
        title="Cartes d'identité scolaires"
        subtitle="Recherchez, générez et prévisualisez les cartes élèves"
        action={<button className="text-button"><Download size={14} /> Exporter <span>↗</span></button>}
      >
        <div className="filter-bar">
          <label className="search-box filter-search">
            <Search size={17} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Rechercher par nom, matricule, classe..." aria-label="Rechercher" />
          </label>
          <div className="filter-chips">
            {statusFilters.map((f) => (
              <button key={f} className={`filter-chip ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
                {f === 'Toutes' ? 'Toutes' : f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Matricule</th>
                <th>Élève</th>
                <th>Classe</th>
                <th>Date émission</th>
                <th>Expiration</th>
                <th>Statut</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length ? filtered.map((c) => (
                <tr key={c.id}>
                  <td><span className="cell-class">{c.id}</span></td>
                  <td>
                    <div className="cell-student">
                      <div className="cell-avatar">{c.name.charAt(0)}</div>
                      <div><strong>{c.name}</strong><span>{c.gender === 'F' ? 'Fille' : 'Garçon'} · né(e) le {c.birth}</span></div>
                    </div>
                  </td>
                  <td>{c.class}</td>
                  <td>{c.issued}</td>
                  <td>{c.expiry}</td>
                  <td>
                    <Badge
                      text={c.status === 'générée' ? 'Générée' : c.status === 'en attente' ? 'En attente' : 'Expirée'}
                      variant={c.status === 'générée' ? 'green' : c.status === 'en attente' ? 'gold' : 'red'}
                    />
                  </td>
                  <td>
                    <div className="row-actions">
                      <button className="action-btn approve" aria-label="Aperçu" onClick={() => setPreview(c)}><Eye size={16} /></button>
                      {c.status !== 'générée' && (
                        <button className="action-btn approve" aria-label="Générer" onClick={() => generateCard(c)}>
                          {generated === c.id ? <CheckCircle size={16} /> : <Sparkles size={16} />}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )) : (
                <tr><td colSpan={7}><div className="empty-state">Aucune carte trouvée.</div></td></tr>
              )}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {preview && (
        <div className="modal-overlay" role="presentation" onClick={(e) => { if (e.target === e.currentTarget) setPreview(null); }}>
          <div className="modal-card" style={{ maxWidth: '480px' }}>
            <div className="modal-header">
              <div>
                <h3>Aperçu de la carte scolaire</h3>
                <p>Carte d'identité — {preview.id}</p>
              </div>
              <button className="modal-close" onClick={() => setPreview(null)} aria-label="Fermer">×</button>
            </div>
            <div className="modal-body">
              <div className="school-card-preview">
                <div className="school-card-front">
                  <div className="school-card-header">
                    <div className="school-card-logo">CR</div>
                    <div>
                      <strong>Complexe Scolaire</strong>
                      <span>Renaissance de Tondo</span>
                    </div>
                  </div>
                  <div className="school-card-body">
                    <div className="school-card-photo">{preview.name.charAt(0)}</div>
                    <div className="school-card-info">
                      <h4>{preview.name}</h4>
                      <dl>
                        <dt>Matricule</dt><dd>{preview.id}</dd>
                        <dt>Classe</dt><dd>{preview.class}</dd>
                        <dt>Né(e) le</dt><dd>{preview.birth}</dd>
                        <dt>Parent</dt><dd>{preview.parent}</dd>
                        <dt>Contact</dt><dd>{preview.phone}</dd>
                      </dl>
                    </div>
                  </div>
                  <div className="school-card-footer">
                    <div className="school-card-qr"><QrCode size={48} /></div>
                    <div>
                      <span>Année scolaire</span>
                      <strong>2026–2027</strong>
                      <small>Valide jusqu'au {preview.expiry}</small>
                    </div>
                  </div>
                  <div className="school-card-stripe" />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="dashboard-action" onClick={() => setPreview(null)}>Fermer</button>
              <button className="send-button" onClick={() => window.print()}><Printer size={16} /> Imprimer</button>
            </div>
          </div>
        </div>
      )}

      <Modal
        open={showRenewModal}
        onClose={() => setShowRenewModal(false)}
        title="Renouveler les cartes expirées"
        subtitle={`${expiredCount} carte(s) à renouveler`}
        width={480}
        footer={
          <>
            <button className="modal-btn modal-btn-secondary" onClick={() => setShowRenewModal(false)}>Annuler</button>
            <button className="modal-btn modal-btn-primary" onClick={handleRenewExpired}><IdCard size={15} /> Renouveler</button>
          </>
        }
      >
        <div className="modal-list">
          {cards.filter((c) => c.status === 'expirée').map((c) => (
            <div className="modal-list-item" key={c.id}>
              <div className="modal-list-icon" style={{ background: 'rgba(220,38,38,.1)', color: '#dc2626' }}><IdCard size={18} /></div>
              <div style={{ flex: 1 }}>
                <strong>{c.name}</strong>
                <span>{c.id} · expirée le {c.expiry}</span>
              </div>
              <Badge text="Expirée" variant="red" />
            </div>
          ))}
          {cards.filter((c) => c.status === 'expirée').length === 0 && (
            <div className="empty-state">Aucune carte expirée.</div>
          )}
        </div>
      </Modal>

      {toast && (
        <div className={`toast toast-${toast.type}`}>
          {toast.type === 'success' && <CheckCircle size={18} />}
          {toast.type === 'error' && <X size={18} />}
          {toast.type === 'info' && <IdCard size={18} />}
          {toast.message}
        </div>
      )}
    </>
  );
}
