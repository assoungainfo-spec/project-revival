import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle,
  Download,
  FileBarChart,
  FileText,
  TrendingDown,
  TrendingUp,
  WalletCards,
} from 'lucide-react';
import { PageHeader, StatCard, SectionCard, Badge, Sparkline, AreaChart, Modal } from '@/csrt/components/shared';

const revenueData = [6.2, 4.8, 2.1, 0.9, 1.4, 0.7, 1.0, 0.3, 0.2];
const revenueLabels = ['Sep', 'Oct', 'Nov', 'Déc', 'Jan', 'Fév', 'Mar', 'Avr', 'Mai'];
const expenseData = [3.1, 2.8, 2.5, 2.2, 2.6, 2.3, 2.5, 2.1, 1.8];
const expenseLabels = ['Sep', 'Oct', 'Nov', 'Déc', 'Jan', 'Fév', 'Mar', 'Avr', 'Mai'];

const reports = [
  { title: 'Rapport mensuel — Septembre 2026', type: 'Financier', date: '21 sept. 2026', status: 'généré', size: '2,4 Mo' },
  { title: 'Bilan trimestriel — T1 2026–2027', type: 'Trimestriel', date: '18 sept. 2026', status: 'généré', size: '5,1 Mo' },
  { title: 'Rapport paiements — Septembre', type: 'Recouvrement', date: '15 sept. 2026', status: 'généré', size: '1,2 Mo' },
  { title: 'Rapport cantine — Septembre', type: 'Logistique', date: '14 sept. 2026', status: 'brouillon', size: '0,8 Mo' },
  { title: 'Rapport présences — Semaine 38', type: 'Assiduité', date: '12 sept. 2026', status: 'généré', size: '0,5 Mo' },
];

type Toast = { message: string; type: 'success' | 'error' | 'info' } | null;

const quickActions = [
  { label: 'Générer rapport', icon: FileBarChart, tone: 'blue' as const },
  { label: 'Bilan trimestriel', icon: FileText, tone: 'green' as const },
  { label: 'Rapport impayés', icon: AlertTriangle, tone: 'red' as const },
  { label: 'Exporter PDF', icon: Download, tone: 'sky' as const },
];

export default function Rapports() {
  const [toast, setToast] = useState<Toast>(null);
  const [showGenRapportModal, setShowGenRapportModal] = useState(false);
  const [rapportForm, setRapportForm] = useState({ type: 'Financier', period: 'T1 2026-2027' });

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const totalRevenue = revenueData.reduce((s, v) => s + v, 0);
  const totalExpenses = expenseData.reduce((s, v) => s + v, 0);
  const balance = totalRevenue - totalExpenses;

  const handleGenRapport = () => {
    const mockData = [
      { category: 'Recettes', amount: totalRevenue.toFixed(1) + ' M FCFA' },
      { category: 'Dépenses', amount: totalExpenses.toFixed(1) + ' M FCFA' },
      { category: 'Solde net', amount: balance.toFixed(1) + ' M FCFA' },
      { category: 'Taux recouvrement', amount: '78,4%' },
      { category: 'Coût par élève', amount: '14 200 FCFA' },
      { category: 'Coût par repas', amount: '850 FCFA' },
      { category: 'Taux présence', amount: '91,3%' },
      { category: 'Effectif total', amount: '1 247 élèves' },
      { category: 'Classes actives', amount: '8 classes' },
      { category: 'Enseignants', amount: '12 actifs' },
    ];
    void import('@/lib/export').then(({ exportPDF }) => {
      exportPDF(`rapport_${rapportForm.type.toLowerCase()}_${rapportForm.period}`, `Rapport ${rapportForm.type} — ${rapportForm.period}`, 'C.S.R.T. — Complexe Scolaire Renaissance Tondo', [
        { header: 'Indicateur', accessor: (r: { category: string; amount: string }) => r.category },
        { header: 'Valeur', accessor: (r: { category: string; amount: string }) => r.amount },
      ], mockData);
    });
    setShowGenRapportModal(false);
    setToast({ message: `Rapport ${rapportForm.type} généré en PDF.`, type: 'success' });
  };

  const handleBilanTrimestriel = () => {
    const bilanData = [
      { category: 'Recettes T1', amount: totalRevenue.toFixed(1) + ' M FCFA' },
      { category: 'Dépenses T1', amount: totalExpenses.toFixed(1) + ' M FCFA' },
      { category: 'Solde net T1', amount: balance.toFixed(1) + ' M FCFA' },
      { category: 'Taux recouvrement', amount: '78,4%' },
      { category: 'Familles à jour', amount: '977 / 1247' },
      { category: 'Impayés cumulés', amount: '4,38 M FCFA' },
      { category: 'Élèves inscrits', amount: '1247' },
      { category: 'Taux présence moyen', amount: '91,3%' },
    ];
    void import('@/lib/export').then(({ exportPDF }) => {
      exportPDF('bilan_trimestriel_T1_2026_2027', 'Bilan trimestriel — T1 2026/2027', 'C.S.R.T. — Complexe Scolaire Renaissance Tondo', [
        { header: 'Indicateur', accessor: (r: { category: string; amount: string }) => r.category },
        { header: 'Valeur', accessor: (r: { category: string; amount: string }) => r.amount },
      ], bilanData);
    });
    setToast({ message: 'Bilan trimestriel généré en PDF.', type: 'success' });
  };

  const handleRapportImpayes = () => {
    const impayesData = [
      { student: 'Steve Tchicaya', class: '5e A', amount: '250 000 FCFA', status: 'en retard', days: '42 jours' },
      { student: 'Eric Bouity', class: '4e A', amount: '130 000 FCFA', status: 'partiel', days: '15 jours' },
      { student: 'Prisca Malonga', class: '6e B', amount: '200 000 FCFA', status: 'partiel', days: '8 jours' },
      { student: 'Sarah Loemba', class: '5e B', amount: '0 FCFA', status: 'en retard', days: '35 jours' },
      { student: 'Junior Nganga', class: 'CM1 A', amount: '50 000 FCFA', status: 'partiel', days: '5 jours' },
    ];
    void import('@/lib/export').then(({ exportPDF }) => {
      exportPDF('rapport_impayes_2026_2027', 'Rapport des impayés — 2026/2027', 'Total impayés: 4,38 M FCFA — 270 élèves concernés', [
        { header: 'Élève', accessor: (r: { student: string; class: string; amount: string; status: string; days: string }) => r.student },
        { header: 'Classe', accessor: (r: { student: string; class: string; amount: string; status: string; days: string }) => r.class },
        { header: 'Montant dû', accessor: (r: { student: string; class: string; amount: string; status: string; days: string }) => r.amount },
        { header: 'Statut', accessor: (r: { student: string; class: string; amount: string; status: string; days: string }) => r.status },
        { header: 'Retard', accessor: (r: { student: string; class: string; amount: string; status: string; days: string }) => r.days },
      ], impayesData);
    });
    setToast({ message: 'Rapport des impayés généré en PDF.', type: 'success' });
  };

  const handleExporterPDF = () => {
    void import('@/lib/export').then(({ exportPDF }) => {
      exportPDF('rapports_disponibles_2026_2027', 'Rapports disponibles — 2026/2027', 'Documents générés et brouillons', [
        { header: 'Document', accessor: (r: typeof reports[0]) => r.title },
        { header: 'Type', accessor: (r: typeof reports[0]) => r.type },
        { header: 'Date', accessor: (r: typeof reports[0]) => r.date },
        { header: 'Taille', accessor: (r: typeof reports[0]) => r.size },
        { header: 'Statut', accessor: (r: typeof reports[0]) => r.status },
      ], reports);
    });
    setToast({ message: 'Liste des rapports exportée en PDF.', type: 'success' });
  };

  const handleQuickAction = (label: string) => {
    if (label === 'Générer rapport') setShowGenRapportModal(true);
    else if (label === 'Bilan trimestriel') handleBilanTrimestriel();
    else if (label === 'Rapport impayés') handleRapportImpayes();
    else if (label === 'Exporter PDF') handleExporterPDF();
  };

  return (
    <>
      <PageHeader
        title="Rapports financiers"
        subtitle="Synthèse des recettes, dépenses et bilans — 2026–2027"
        date="Lundi 21 septembre 2026"
      />

      <div className="dashboard-actions-row">
        <span className="dashboard-actions-label">Actions rapides :</span>
        <div className="dashboard-actions">
          {quickActions.map((a) => {
            const Icon = a.icon;
            return <button className={`dashboard-action action-${a.tone}`} key={a.label} onClick={() => handleQuickAction(a.label)}><Icon size={14} /> {a.label}</button>;
          })}
        </div>
        <span className="sync-status"><i /> 5 rapports disponibles</span>
      </div>

      <section className="dashboard-kpi-grid">
        <StatCard label="Recettes cumulées" value={totalRevenue.toFixed(1)} unit="M FCFA" trendType="positive" trendLabel="+12,8%" subLabel="année scolaire" icon={TrendingUp} variant="green">
          <Sparkline data={revenueData} color="#059669" />
        </StatCard>
        <StatCard label="Dépenses cumulées" value={totalExpenses.toFixed(1)} unit="M FCFA" trendType="negative" trendLabel="+3,2%" subLabel="fonctionnement" icon={TrendingDown} variant="red">
          <Sparkline data={expenseData} color="#dc2626" />
        </StatCard>
        <StatCard label="Solde net" value={balance.toFixed(1)} unit="M FCFA" trendType="positive" trendLabel="Excédent" subLabel="trésorerie positive" icon={WalletCards} variant="navy">
          <div className="progress-track"><div style={{ width: '68%' }} /></div>
        </StatCard>
        <StatCard label="Taux de recouvrement" value="78,4" unit="%" trendType="positive" trendLabel="+4,2%" subLabel="977 / 1 247 à jour" icon={FileBarChart} variant="blue" />
        <StatCard label="Coût par élève" value="14 200" unit="FCFA" trendType="negative" trendLabel="+2,1%" subLabel="par mois" icon={WalletCards} variant="gold" />
        <StatCard label="Rapports générés" value="5" unit="" trendType="positive" trendLabel="2 brouillons" subLabel="ce mois-ci" icon={FileText} variant="purple" />
      </section>

      <section className="dashboard-chart-grid">
        <div className="chart-card dashboard-chart-card">
          <div className="chart-card-header">
            <div><h3>Recettes vs Dépenses</h3><p>Évolution mensuelle (M FCFA)</p></div>
            <span className="chart-pill chart-pill-green"><TrendingUp size={12} /> +{balance.toFixed(1)}M</span>
          </div>
          <AreaChart data={revenueData} labels={revenueLabels} color="#059669" height={210} />
        </div>
        <div className="chart-card dashboard-chart-card">
          <div className="chart-card-header">
            <div><h3>Dépenses opérationnelles</h3><p>Charges mensuelles (M FCFA)</p></div>
            <span className="chart-pill"><TrendingDown size={12} /> {totalExpenses.toFixed(1)}M</span>
          </div>
          <AreaChart data={expenseData} labels={expenseLabels} color="#dc2626" height={210} />
        </div>
      </section>

      <SectionCard title="Rapports disponibles" subtitle="Documents générés et brouillons" action={<button className="text-button" onClick={handleExporterPDF}><Download size={14} /> Tout exporter <span>↗</span></button>}>
        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Document</th>
                <th>Type</th>
                <th>Date</th>
                <th>Taille</th>
                <th>Statut</th>
              </tr>
            </thead>
            <tbody>
              {reports.map((r, i) => (
                <tr key={i}>
                  <td>
                    <div className="cell-student">
                      <div className="cell-avatar"><FileText size={14} /></div>
                      <div><strong>{r.title}</strong></div>
                    </div>
                  </td>
                  <td><Badge text={r.type} variant="blue" /></td>
                  <td>{r.date}</td>
                  <td>{r.size}</td>
                  <td><Badge text={r.status === 'généré' ? 'Généré' : 'Brouillon'} variant={r.status === 'généré' ? 'green' : 'gold'} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      <Modal
        open={showGenRapportModal}
        onClose={() => setShowGenRapportModal(false)}
        title="Générer un rapport"
        subtitle="Choisissez le type et la période"
        width={480}
        footer={
          <>
            <button className="modal-btn modal-btn-secondary" onClick={() => setShowGenRapportModal(false)}>Annuler</button>
            <button className="modal-btn modal-btn-primary" onClick={handleGenRapport}><FileBarChart size={15} /> Générer le PDF</button>
          </>
        }
      >
        <div className="modal-form-grid">
          <div className="modal-field full">
            <label htmlFor="csrt-rapports-232">Type de rapport</label>
            <select id="csrt-rapports-232" value={rapportForm.type} onChange={(e) => setRapportForm({ ...rapportForm, type: e.target.value })}>
              <option>Financier</option>
              <option>Trimestriel</option>
              <option>Recouvrement</option>
              <option>Assiduité</option>
              <option>Logistique</option>
            </select>
          </div>
          <div className="modal-field full">
            <label htmlFor="csrt-rapports-242">Période</label>
            <select id="csrt-rapports-242" value={rapportForm.period} onChange={(e) => setRapportForm({ ...rapportForm, period: e.target.value })}>
              <option>T1 2026-2027</option>
              <option>T2 2026-2027</option>
              <option>T3 2026-2027</option>
              <option>Année complète 2026-2027</option>
            </select>
          </div>
        </div>
      </Modal>

      {toast && (
        <div className={`toast toast-${toast.type}`}>
          {toast.type === 'success' && <CheckCircle size={18} />}
          {toast.type === 'error' && <AlertTriangle size={18} />}
          {toast.type === 'info' && <FileText size={18} />}
          {toast.message}
        </div>
      )}
    </>
  );
}
