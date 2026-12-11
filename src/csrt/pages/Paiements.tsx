import { useMemo, useState, useEffect } from 'react';
import {
  AlertTriangle,
  CheckCircle,
  Clock3,
  Download,
  Receipt,
  WalletCards,
  X,
} from 'lucide-react';
import { PageHeader, StatCard, SectionCard, Badge, Sparkline, AreaChart, Modal } from '@/csrt/components/shared';
import { ExportButton } from '@/csrt/components/ExportButton';

type Payment = {
  student: string;
  class: string;
  parent: string;
  tranche: string;
  amount: string;
  date: string;
  status: 'payé' | 'partiel' | 'en retard';
};

const initialPayments: Payment[] = [
  { student: 'David Ngoma', class: '6e A', parent: 'M. & Mme Ngoma', tranche: 'Tranche 2', amount: '185 000', date: '19 sept.', status: 'payé' },
  { student: 'Grâce Mavoungou', class: 'CM2 B', parent: 'Mme Mavoungou', tranche: 'Tranche 1', amount: '250 000', date: '15 sept.', status: 'payé' },
  { student: 'Eric Bouity', class: '4e A', parent: 'Mme Bouity', tranche: 'Tranche 2', amount: '120 000', date: '—', status: 'partiel' },
  { student: 'Steve Tchicaya', class: '5e A', parent: 'M. Tchicaya', tranche: 'Tranche 1', amount: '0', date: '—', status: 'en retard' },
  { student: 'Sarah Loemba', class: '5e B', parent: 'M. Loemba', tranche: 'Tranche 1', amount: '250 000', date: '10 sept.', status: 'payé' },
  { student: 'Naomi Mboussi', class: '3e B', parent: 'M. Mboussi', tranche: 'Tranche 2', amount: '250 000', date: '08 sept.', status: 'payé' },
  { student: 'Prisca Malonga', class: '6e B', parent: 'Mme Malonga', tranche: 'Tranche 1', amount: '50 000', date: '—', status: 'partiel' },
];

const revenueData = [6.2, 4.8, 2.1, 0.9, 1.4, 0.7, 1.0, 0.3, 0.2];
const revenueLabels = ['Sep', 'Oct', 'Nov', 'Déc', 'Jan', 'Fév', 'Mar', 'Avr', 'Mai'];
const collectionData = [62, 68, 71, 74, 76, 78, 79, 78.4];
const collectionLabels = ['Sep', 'Oct', 'Nov', 'Déc', 'Jan', 'Fév', 'Mar', 'Avr'];

const statusFilters = ['Tous', 'payé', 'partiel', 'en retard'] as const;
const tranches = ['Tranche 1', 'Tranche 2', 'Tranche 3', 'Scolarité annuelle', 'Frais inscription', 'Cantine', 'Transport'];
const studentOptions = [
  'David Ngoma', 'Grâce Mavoungou', 'Eric Bouity', 'Steve Tchicaya',
  'Sarah Loemba', 'Naomi Mboussi', 'Prisca Malonga', 'Junior Nganga',
];
const studentClassMap: Record<string, string> = {
  'David Ngoma': '6e A', 'Grâce Mavoungou': 'CM2 B', 'Eric Bouity': '4e A',
  'Steve Tchicaya': '5e A', 'Sarah Loemba': '5e B', 'Naomi Mboussi': '3e B',
  'Prisca Malonga': '6e B', 'Junior Nganga': 'CM1 A',
};

type Toast = { message: string; type: 'success' | 'error' | 'info' } | null;

export default function Paiements() {
  const [filter, setFilter] = useState<typeof statusFilters[number]>('Tous');
  const [payments, setPayments] = useState<Payment[]>(initialPayments);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showRelanceModal, setShowRelanceModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [toast, setToast] = useState<Toast>(null);

  const [form, setForm] = useState({
    student: '',
    tranche: 'Tranche 1',
    amount: '',
    method: 'Espèces',
  });

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const filtered = useMemo(() => {
    if (filter === 'Tous') return payments;
    return payments.filter((p) => p.status === filter);
  }, [filter, payments]);

  const paidCount = payments.filter((p) => p.status === 'payé').length;
  const lateCount = payments.filter((p) => p.status === 'en retard').length;
  const partialCount = payments.filter((p) => p.status === 'partiel').length;

  const unpaidPayments = payments.filter((p) => p.status === 'en retard' || p.status === 'partiel');

  const handleSavePayment = () => {
    if (!form.student || !form.amount) {
      setToast({ message: 'Veuillez renseigner l\'élève et le montant.', type: 'error' });
      return;
    }
    const amountNum = parseInt(form.amount.replace(/\s/g, ''), 10);
    if (isNaN(amountNum) || amountNum <= 0) {
      setToast({ message: 'Le montant doit être un nombre valide.', type: 'error' });
      return;
    }
    const newPayment: Payment = {
      student: form.student,
      class: studentClassMap[form.student] || '—',
      parent: '—',
      tranche: form.tranche,
      amount: amountNum.toLocaleString('fr-FR'),
      date: new Date().toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' }) + '.',
      status: 'payé',
    };
    setPayments([newPayment, ...payments]);
    setForm({ student: '', tranche: 'Tranche 1', amount: '', method: 'Espèces' });
    setShowPaymentModal(false);
    setToast({ message: `Paiement de ${amountNum.toLocaleString('fr-FR')} FCFA enregistré pour ${form.student}.`, type: 'success' });
  };

  const handleRelance = () => {
    setShowRelanceModal(false);
    setToast({ message: `${unpaidPayments.length} relance(s) envoyée(s) aux familles concernées.`, type: 'info' });
  };

  const handleGenerateRecus = () => {
    const paidPayments = payments.filter((p) => p.status === 'payé');
    void import('@/lib/export').then(({ exportPDF }) => {
      exportPDF(
        'recus_paiements_2026_2027',
        'Reçus de paiement — 2026/2027',
        'C.S.R.T. — Complexe Scolaire Renaissance Tondo',
        [
          { header: 'Élève', accessor: (p) => p.student },
          { header: 'Classe', accessor: (p) => p.class },
          { header: 'Tranche', accessor: (p) => p.tranche },
          { header: 'Montant (FCFA)', accessor: (p) => p.amount },
          { header: 'Date', accessor: (p) => p.date },
        ],
        paidPayments,
      );
    });
    setToast({ message: `${paidPayments.length} reçu(s) généré(s) en PDF.`, type: 'success' });
  };

  const handleReport = () => {
    const totalRevenue = payments
      .filter((p) => p.status === 'payé')
      .reduce((sum, p) => sum + parseInt(p.amount.replace(/\s/g, ''), 10), 0);
    const totalUnpaid = payments
      .filter((p) => p.status !== 'payé')
      .reduce((sum, p) => sum + parseInt(p.amount.replace(/\s/g, '') || '0', 10), 0);

    void import('@/lib/export').then(({ exportPDF }) => {
      exportPDF(
        'rapport_financier_2026_2027',
        'Rapport financier — 2026/2027',
        `Total encaissé: ${totalRevenue.toLocaleString('fr-FR')} FCFA | Impayés: ${totalUnpaid.toLocaleString('fr-FR')} FCFA`,
        [
          { header: 'Élève', accessor: (p) => p.student },
          { header: 'Classe', accessor: (p) => p.class },
          { header: 'Tranche', accessor: (p) => p.tranche },
          { header: 'Montant (FCFA)', accessor: (p) => p.amount },
          { header: 'Date', accessor: (p) => p.date },
          { header: 'Statut', accessor: (p) => p.status },
        ],
        payments,
      );
    });
    setShowReportModal(false);
    setToast({ message: 'Rapport financier généré en PDF.', type: 'success' });
  };

  const quickActions = [
    { label: 'Enregistrer paiement', icon: Receipt, tone: 'green', onClick: () => setShowPaymentModal(true) },
    { label: 'Relancer impayés', icon: AlertTriangle, tone: 'red', onClick: () => setShowRelanceModal(true) },
    { label: 'Générer reçus', icon: Download, tone: 'blue', onClick: handleGenerateRecus },
    { label: 'Rapport financier', icon: WalletCards, tone: 'sky', onClick: () => setShowReportModal(true) },
  ];

  return (
    <>
      <PageHeader
        title="Paiements & Reçus"
        subtitle="Suivi des frais de scolarité, tranches et reçus — 2026–2027"
        date="Lundi 21 septembre 2026"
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
        </div>
        <span className="sync-status"><i /> 18,2M FCFA encaissés</span>
      </div>

      <section className="dashboard-kpi-grid">
        <StatCard label="Recettes du mois" value="8,42" unit="M FCFA" trendType="positive" trendLabel="+12,8%" subLabel="vs. mois dernier" icon={WalletCards} variant="green">
          <Sparkline data={revenueData} color="#059669" />
        </StatCard>
        <StatCard label="Taux de recouvrement" value="78,4" unit="%" trendType="positive" trendLabel="+4,2%" subLabel="977 / 1 247 à jour" icon={CheckCircle} variant="blue">
          <div className="progress-track"><div style={{ width: '78.4%' }} /></div>
        </StatCard>
        <StatCard label="Familles à jour" value={String(paidCount)} unit="" subLabel="sur 7 suivies" icon={CheckCircle} variant="navy">
          <Sparkline data={collectionData} color="#0d2342" />
        </StatCard>
        <StatCard label="Paiements partiels" value={String(partialCount)} unit="" trendType="warning" trendLabel="À relancer" subLabel="familles concernées" icon={Clock3} variant="gold" />
        <StatCard label="En retard (>30j)" value={String(lateCount)} unit="" trendType="negative" trendLabel="Action requise" subLabel="1 860 000 FCFA" icon={X} variant="red" />
        <StatCard label="Impayés cumulés" value="4,38" unit="M FCFA" trendType="negative" trendLabel="270 élèves" subLabel="dont 42 > 30 jours" icon={AlertTriangle} variant="purple" />
      </section>

      <section className="dashboard-chart-grid">
        <div className="chart-card dashboard-chart-card">
          <div className="chart-card-header">
            <div><h3>Recettes scolaires</h3><p>Paiements encaissés en FCFA (millions)</p></div>
            <span className="chart-pill chart-pill-green"><WalletCards size={12} /> 18,2M FCFA</span>
          </div>
          <AreaChart data={revenueData} labels={revenueLabels} color="#16a765" height={210} />
        </div>
        <div className="chart-card dashboard-chart-card">
          <div className="chart-card-header">
            <div><h3>Taux de recouvrement</h3><p>Évolution mensuelle (%)</p></div>
            <span className="chart-pill"><CheckCircle size={12} /> 78,4%</span>
          </div>
          <AreaChart data={collectionData} labels={collectionLabels} color="#2563eb" height={210} />
        </div>
      </section>

      <SectionCard title="Historique des paiements" subtitle="Dernières transactions enregistrées" action={
        <ExportButton
          filename="paiements_2026_2027"
          title="Paiements & Reçus — 2026/2027"
          subtitle="Historique des transactions"
          sheetName="Paiements"
          columns={[
            { header: 'Élève', accessor: (p) => p.student },
            { header: 'Classe', accessor: (p) => p.class },
            { header: 'Parent', accessor: (p) => p.parent },
            { header: 'Tranche', accessor: (p) => p.tranche },
            { header: 'Montant (FCFA)', accessor: (p) => p.amount },
            { header: 'Date', accessor: (p) => p.date },
            { header: 'Statut', accessor: (p) => p.status },
          ]}
          rows={filtered}
        />
      }>
        <div className="filter-chips">
          {statusFilters.map((f) => (
            <button key={f} className={`filter-chip ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
              {f === 'Tous' ? 'Tous' : f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Élève</th>
                <th>Tranche</th>
                <th>Montant</th>
                <th>Date</th>
                <th>Statut</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length ? filtered.map((p, i) => (
                <tr key={i}>
                  <td>
                    <div className="cell-student">
                      <div className="cell-avatar">{p.student.charAt(0)}</div>
                      <div><strong>{p.student}</strong><span>{p.class} · {p.parent}</span></div>
                    </div>
                  </td>
                  <td><span className="cell-class">{p.tranche}</span></td>
                  <td><strong className="cell-amount">{p.amount === '0' ? '—' : `${p.amount} FCFA`}</strong></td>
                  <td>{p.date}</td>
                  <td>
                    <Badge text={p.status === 'payé' ? 'Payé' : p.status === 'partiel' ? 'Partiel' : 'En retard'} variant={p.status === 'payé' ? 'green' : p.status === 'partiel' ? 'gold' : 'red'} />
                  </td>
                </tr>
              )) : (
                <tr><td colSpan={5}><div className="empty-state">Aucun paiement dans cette catégorie.</div></td></tr>
              )}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* Modal: Enregistrer paiement */}
      <Modal
        open={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        title="Enregistrer un paiement"
        subtitle="Nouvelle transaction de frais de scolarité"
        footer={
          <>
            <button className="modal-btn modal-btn-secondary" onClick={() => setShowPaymentModal(false)}>Annuler</button>
            <button className="modal-btn modal-btn-primary" onClick={handleSavePayment}>
              <Receipt size={15} /> Enregistrer
            </button>
          </>
        }
      >
        <div className="modal-form-grid">
          <div className="modal-field full">
            <label htmlFor="csrt-paiements-307">Élève</label>
            <select id="csrt-paiements-307" value={form.student} onChange={(e) => setForm({ ...form, student: e.target.value })}>
              <option value="">Sélectionner un élève...</option>
              {studentOptions.map((s) => <option key={s} value={s}>{s} — {studentClassMap[s]}</option>)}
            </select>
          </div>
          <div className="modal-field">
            <label htmlFor="csrt-paiements-314">Tranche / Type de frais</label>
            <select id="csrt-paiements-314" value={form.tranche} onChange={(e) => setForm({ ...form, tranche: e.target.value })}>
              {tranches.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div className="modal-field">
            <label htmlFor="csrt-paiements-320">Mode de paiement</label>
            <select id="csrt-paiements-320" value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })}>
              <option>Espèces</option>
              <option>Virement bancaire</option>
              <option>Mobile Money</option>
              <option>Chèque</option>
            </select>
          </div>
          <div className="modal-field full">
            <label htmlFor="csrt-paiements-329">Montant (FCFA)</label>
            <input id="csrt-paiements-329"
              type="text"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              placeholder="ex: 250000"
            />
          </div>
        </div>
      </Modal>

      {/* Modal: Relancer impayés */}
      <Modal
        open={showRelanceModal}
        onClose={() => setShowRelanceModal(false)}
        title="Relancer les impayés"
        subtitle={`${unpaidPayments.length} famille(s) concernée(s)`}
        width={560}
        footer={
          <>
            <button className="modal-btn modal-btn-secondary" onClick={() => setShowRelanceModal(false)}>Annuler</button>
            <button className="modal-btn modal-btn-danger" onClick={handleRelance}>
              <AlertTriangle size={15} /> Envoyer les relances
            </button>
          </>
        }
      >
        {unpaidPayments.length ? (
          <div className="modal-list">
            {unpaidPayments.map((p, i) => (
              <div className="modal-list-item" key={i}>
                <div className="modal-list-icon"><AlertTriangle size={18} /></div>
                <div style={{ flex: 1 }}>
                  <strong>{p.student}</strong>
                  <span>{p.class} · {p.tranche} · {p.amount === '0' ? 'Aucun paiement' : `${p.amount} FCFA payé`}</span>
                </div>
                <Badge text={p.status === 'partiel' ? 'Partiel' : 'En retard'} variant={p.status === 'partiel' ? 'gold' : 'red'} />
              </div>
            ))}
          </div>
        ) : (
            <div className="empty-state">Aucun impayé à relancer.</div>
        )}
      </Modal>

      {/* Modal: Rapport financier */}
      <Modal
        open={showReportModal}
        onClose={() => setShowReportModal(false)}
        title="Rapport financier"
        subtitle="Générer un rapport PDF détaillé"
        width={480}
        footer={
          <>
            <button className="modal-btn modal-btn-secondary" onClick={() => setShowReportModal(false)}>Annuler</button>
            <button className="modal-btn modal-btn-primary" onClick={handleReport}>
              <Download size={15} /> Générer le PDF
            </button>
          </>
        }
      >
        <div className="modal-form-grid">
          <div className="modal-field full">
            <label htmlFor="csrt-paiements-392">Période</label>
            <select id="csrt-paiements-392" defaultValue="T1 2026-2027">
              <option>T1 2026-2027</option>
              <option>T2 2026-2027</option>
              <option>T3 2026-2027</option>
              <option>Année complète 2026-2027</option>
            </select>
          </div>
          <div className="modal-field full">
            <label htmlFor="csrt-paiements-401">Inclure</label>
            <select id="csrt-paiements-401" defaultValue="Tous les paiements">
              <option>Tous les paiements</option>
              <option>Paiements payés uniquement</option>
              <option>Impayés uniquement</option>
            </select>
          </div>
        </div>
      </Modal>

      {toast && (
        <div className={`toast toast-${toast.type}`}>
          {toast.type === 'success' && <CheckCircle size={18} />}
          {toast.type === 'error' && <X size={18} />}
          {toast.type === 'info' && <AlertTriangle size={18} />}
          {toast.message}
        </div>
      )}
    </>
  );
}
