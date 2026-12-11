import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BarChart3,
  BellRing,
  BookOpen,
  CalendarCheck,
  Camera,
  CheckCircle2,
  ChevronDown,
  CircleDollarSign,
  ClipboardList,
  FileText,
  GraduationCap,
  Image as ImageIcon,
  Loader2,
  Medal,
  MoreHorizontal,
  Plus,
  Receipt,
  TrendingDown,
  TrendingUp,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { AreaChart, DonutChart, PageHeader, SectionCard, Sparkline, StatCard } from '@/csrt/components/shared';
import { PhotoUpload } from '@/csrt/components/PhotoUpload';
import { supabase } from '@/integrations/supabase/client';

type Activity = { title: string; description: string; time: string; tone: 'blue' | 'green' | 'gold' | 'red' };

const activities: Activity[] = [
  { title: 'Nouvelle inscription validée', description: 'Élève : M. Kabala Prisca · Classe : 6ème A', time: 'Il y a 8 min', tone: 'blue' },
  { title: 'Paiement enregistré', description: 'Parent Tshilumba André · 150 000 FCFA · Scolarité T1', time: 'Il y a 23 min', tone: 'green' },
  { title: 'Absences saisies — 4ème B', description: '12 absences enregistrées par Prof. Ntumba', time: 'Il y a 41 min', tone: 'gold' },
  { title: 'Bulletins générés — CM2 A', description: '34 bulletins T1 générés et verrouillés', time: 'Il y a 1 h 12 min', tone: 'blue' },
  { title: "Dossier d'inscription refusé", description: 'Élève : Ilunga Mutombo Patrick · pièces manquantes', time: 'Il y a 2 h 05 min', tone: 'red' },
];

const enrollmentData = [148, 102, 48, 18, 31, 14, 22, 8, 5];
const enrollmentLabels = ['Sep', 'Oct', 'Nov', 'Déc', 'Jan', 'Fév', 'Mar', 'Avr', 'Mai'];
const revenueData = [6.2, 4.8, 2.1, 0.9, 1.4, 0.7, 1.0, 0.3, 0.2];
const revenueLabels = enrollmentLabels;

const genderSegments = [
  { label: 'Garçons', value: 613, color: '#0d2342' },
  { label: 'Filles', value: 634, color: '#059669' },
];

const levelSegments = [
  { label: 'Maternelle', value: 124, color: '#fbbf24' },
  { label: 'Primaire', value: 486, color: '#2563eb' },
  { label: 'Collège', value: 637, color: '#059669' },
];

const paymentSegments = [
  { label: 'À jour', value: 977, color: '#059669' },
  { label: 'Retard < 30j', value: 228, color: '#fbbf24' },
  { label: 'Retard > 30j', value: 42, color: '#dc2626' },
];

const classDistribution = [
  { level: 'Maternelle', boys: 62, girls: 62 },
  { level: 'CP', boys: 48, girls: 52 },
  { level: 'CE1', boys: 44, girls: 46 },
  { level: 'CE2', boys: 41, girls: 43 },
  { level: 'CM1', boys: 38, girls: 40 },
  { level: 'CM2', boys: 35, girls: 39 },
  { level: '6e', boys: 62, girls: 62 },
  { level: '5e', boys: 58, girls: 60 },
  { level: '4e', boys: 55, girls: 57 },
  { level: '3e', boys: 52, girls: 54 },
];

const monthlyRevenue = [
  { month: 'Sep', amount: 6.2 },
  { month: 'Oct', amount: 4.8 },
  { month: 'Nov', amount: 2.1 },
  { month: 'Déc', amount: 0.9 },
  { month: 'Jan', amount: 1.4 },
  { month: 'Fév', amount: 0.7 },
  { month: 'Mar', amount: 1.0 },
  { month: 'Avr', amount: 0.3 },
  { month: 'Mai', amount: 0.2 },
];

const attendanceTrend = [88.2, 89.5, 90.1, 91.0, 90.8, 91.5, 91.3];

type ClassPhoto = {
  id: string;
  class_name: string;
  photo_url: string;
  caption: string | null;
};

const classList = ['CM1 A', 'CM2 B', '6e A', '6e B', '5e A', '5e B', '4e A', '4e B', '3e A', '3e B'];

const classAverages = [
  { class: 'CM1 A', avg: 13.8, color: '#2563eb' },
  { class: 'CM2 B', avg: 14.2, color: '#059669' },
  { class: '6e A', avg: 12.5, color: '#d97706' },
  { class: '6e B', avg: 11.8, color: '#0ea5e9' },
  { class: '5e A', avg: 12.1, color: '#7c3aed' },
  { class: '5e B', avg: 10.4, color: '#db2777' },
  { class: '4e A', avg: 11.5, color: '#0891b2' },
  { class: '4e B', avg: 10.9, color: '#65a30d' },
  { class: '3e A', avg: 13.2, color: '#c026d3' },
  { class: '3e B', avg: 12.7, color: '#ea580c' },
];

const subjectAverages = [
  { subject: 'Mathématiques', avg: 11.4, coeff: 4 },
  { subject: 'Français', avg: 13.1, coeff: 4 },
  { subject: 'Histoire-Géo', avg: 12.8, coeff: 2 },
  { subject: 'Sciences (SVT)', avg: 12.2, coeff: 2 },
  { subject: 'Anglais', avg: 14.5, coeff: 2 },
  { subject: 'EPS', avg: 15.8, coeff: 1 },
  { subject: 'Informatique', avg: 15.2, coeff: 1 },
];

const topStudents = [
  { name: 'Grâce Mavoungou', class: 'CM2 B', avg: 16.5, rank: 1, trend: 'up' as const },
  { name: 'Naomi Mboussi', class: '3e B', avg: 15.7, rank: 2, trend: 'up' as const },
  { name: 'David Ngoma', class: '6e A', avg: 14.2, rank: 3, trend: 'up' as const },
  { name: 'Sarah Loemba', class: '5e B', avg: 13.8, rank: 4, trend: 'stable' as const },
  { name: 'Junior Nganga', class: 'CM1 A', avg: 12.3, rank: 5, trend: 'stable' as const },
];

const mentionSegments = [
  { label: 'Félicitations (≥15)', value: 184, color: '#059669' },
  { label: 'Encouragements (12–15)', value: 562, color: '#2563eb' },
  { label: 'Tableau (10–12)', value: 310, color: '#fbbf24' },
  { label: 'Insuffisant (<10)', value: 191, color: '#dc2626' },
];

const gradeTrendData = [11.8, 12.1, 12.5, 12.8, 13.0, 13.2, 13.4, 13.5];
const gradeTrendLabels = ['Sep', 'Oct', 'Nov', 'Déc', 'Jan', 'Fév', 'Mar', 'Avr'];

const quickActions = [
  { label: 'Nouvelle inscription', icon: UserPlus, tone: 'blue', page: 'Inscriptions' },
  { label: 'Enregistrer paiement', icon: Receipt, tone: 'green', page: 'Paiements & Reçus' },
  { label: 'Saisir absences', icon: CalendarCheck, tone: 'gold', page: 'Absences & Présences' },
  { label: 'Générer bulletins', icon: FileText, tone: 'purple', page: 'Notes & Bulletins' },
  { label: 'Rapport financier', icon: BarChart3, tone: 'sky', page: 'Rapports financiers' },
];

function EnrollmentBars() {
  const max = Math.max(...enrollmentData);
  return (
    <div className="bar-chart-wrap">
      <div className="bar-chart-grid">
        {[0, 40, 80, 120, 160].map((value) => <span key={value}>{value}</span>)}
      </div>
      <div className="bar-chart-area">
        <div className="bar-grid-lines"><i /><i /><i /><i /><i /></div>
        <div className="bar-columns">
          {enrollmentData.map((value, index) => (
            <div className="bar-column" key={enrollmentLabels[index]}>
              <div className="bar-pair">
                <span className="bar boys" style={{ height: `${(value / max) * 100}%` }} />
                <span className="bar girls" style={{ height: `${((value * (index % 2 ? 1.08 : .94)) / max) * 100}%` }} />
              </div>
              <small>{enrollmentLabels[index]}</small>
            </div>
          ))}
        </div>
      </div>
      <div className="chart-legend"><span><i className="legend-navy" /> Garçons</span><span><i className="legend-green" /> Filles</span></div>
    </div>
  );
}

export default function Dashboard({ selectPage, search, setSearch }: {
  selectPage: (page: string) => void;
  search: string;
  setSearch: (value: string) => void;
}) {
  const [resultsTab, setResultsTab] = useState('Aperçu');
  const [classPhotos, setClassPhotos] = useState<ClassPhoto[]>([]);
  const [photoClass, setPhotoClass] = useState<string | null>(null);
  const [loadingPhotos, setLoadingPhotos] = useState(true);

  const filteredActivities = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return activities;
    return activities.filter((activity) => `${activity.title} ${activity.description}`.toLowerCase().includes(query));
  }, [search]);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from('class_photos').select('*').order('uploaded_at', { ascending: false });
      if (data) setClassPhotos(data as ClassPhoto[]);
      setLoadingPhotos(false);
    })();
  }, []);

  const handleClassPhotoUploaded = (url: string) => {
    if (!photoClass) return;
    if (url) {
      const existing = classPhotos.find((p) => p.class_name === photoClass);
      if (existing) {
        setClassPhotos((prev) => prev.map((p) => p.id === existing.id ? { ...p, photo_url: url } : p));
        supabase.from('class_photos').update({ photo_url: url }).eq('id', existing.id).then(() => {});
      } else {
        const newPhoto: ClassPhoto = { id: crypto.randomUUID(), class_name: photoClass, photo_url: url, caption: null };
        setClassPhotos((prev) => [newPhoto, ...prev]);
        supabase.from('class_photos').insert({ class_name: photoClass, photo_url: url }).then(() => {});
      }
    } else {
      const existing = classPhotos.find((p) => p.class_name === photoClass);
      if (existing) {
        setClassPhotos((prev) => prev.filter((p) => p.id !== existing.id));
        supabase.from('class_photos').delete().eq('id', existing.id).then(() => {});
      }
    }
  };

  return (
    <>
      <PageHeader
        title="Tableau de bord"
        subtitle="Vue d'ensemble — Année scolaire 2026–2027"
        date="Lundi 21 septembre 2026"
        action={<button className="period-selector"><CalendarCheck size={15} /> 2026–2027 <ChevronDown size={14} /></button>}
      />

      <div className="dashboard-actions-row">
        <span className="dashboard-actions-label">Actions rapides :</span>
        <div className="dashboard-actions">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return <button className={`dashboard-action action-${action.tone}`} key={action.label} onClick={() => selectPage(action.page)}><Icon size={14} /> {action.label}</button>;
          })}
        </div>
        <span className="sync-status"><i /> Mis à jour à 05:08</span>
      </div>

      <section className="dashboard-kpi-grid" aria-label="Indicateurs clés">
        <StatCard label="Effectif total" value="1 247" unit="élèves" trendType="positive" trendLabel="+3,1%" subLabel="634 filles · 613 garçons" icon={Users} variant="navy">
          <div className="kpi-footnote">+38 ce mois</div>
        </StatCard>
        <StatCard label="Inscriptions en attente" value="7" unit="dossiers" trendType="warning" trendLabel="3 urgents ce jour" subLabel="À valider par la direction" icon={ClipboardList} variant="gold" />
        <StatCard label="Taux de paiement" value="78,4" unit="%" trendType="positive" trendLabel="+4,2%" subLabel="977 / 1 247 élèves à jour" icon={CircleDollarSign} variant="green">
          <div className="progress-track"><div style={{ width: '78.4%' }} /></div>
        </StatCard>
        <StatCard label="Impayés cumulés" value="4 380 000" unit="FCFA" trendType="negative" trendLabel="270 élèves concernés" subLabel="Dont 42 en retard > 30j" icon={AlertTriangle} variant="red" />
        <StatCard label="Présences aujourd'hui" value="91,3" unit="%" trendType="positive" trendLabel="+1,8%" subLabel="1 139 / 1 247 présents" icon={CalendarCheck} variant="blue">
          <Sparkline data={[88, 90, 89, 92, 91, 93, 91, 91.3]} color="#2563eb" />
        </StatCard>
        <StatCard label="Bulletins publiés T1" value="312" unit="/ 1 247" trendType="positive" trendLabel="25% générés" subLabel="Trimestre 1 — 2026–2027" icon={BookOpen} variant="purple">
          <div className="progress-track"><div style={{ width: '25%' }} /></div>
        </StatCard>
      </section>

      {/* Global Results Section */}
      <section className="global-results-section">
        <div className="global-results-header">
          <div>
            <h2>Résultats globaux</h2>
            <p>Vue d'ensemble de l'établissement — Année 2026–2027</p>
          </div>
          <div className="global-results-tabs">
            {['Aperçu', 'Académique', 'Financier', 'Présences'].map((tab) => (
              <button key={tab} className={`global-results-tab ${resultsTab === tab ? 'active' : ''}`} onClick={() => setResultsTab(tab)}>{tab}</button>
            ))}
          </div>
        </div>

        <div className="global-results-grid">
          {resultsTab === 'Aperçu' && (
            <>
              {/* Gender distribution donut */}
              <div className="global-results-card">
                <h3>Répartition par genre</h3>
                <p>Effectif total : 1 247 élèves</p>
                <div className="global-results-center">
                  <DonutChart segments={genderSegments} size={150} />
                  <div className="global-results-stats">
                    {genderSegments.map((seg) => (
                      <div className="gr-stat" key={seg.label}>
                        <span className="gr-stat-dot" style={{ background: seg.color }} />
                        <span className="gr-stat-label">{seg.label}</span>
                        <span className="gr-stat-value">{seg.value}</span>
                      </div>
                    ))}
                    <div className="gr-stat">
                      <span className="gr-stat-dot" style={{ background: 'var(--gray-200)' }} />
                      <span className="gr-stat-label">Ratio</span>
                      <span className="gr-stat-value">49,2% / 50,8%</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Level distribution donut */}
              <div className="global-results-card">
                <h3>Répartition par niveau</h3>
                <p>Maternelle · Primaire · Collège</p>
                <div className="global-results-center">
                  <DonutChart segments={levelSegments} size={150} />
                  <div className="global-results-stats">
                    {levelSegments.map((seg) => (
                      <div className="gr-stat" key={seg.label}>
                        <span className="gr-stat-dot" style={{ background: seg.color }} />
                        <span className="gr-stat-label">{seg.label}</span>
                        <span className="gr-stat-value">{seg.value}</span>
                      </div>
                    ))}
                    <div className="gr-stat">
                      <span className="gr-stat-dot" style={{ background: 'var(--gray-200)' }} />
                      <span className="gr-stat-label">Total</span>
                      <span className="gr-stat-value">1 247</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Payment status donut */}
              <div className="global-results-card">
                <h3>Statut des paiements</h3>
                <p>Scolarité 2026–2027 — Tranche 1</p>
                <div className="global-results-center">
                  <DonutChart segments={paymentSegments} size={150} />
                  <div className="global-results-stats">
                    {paymentSegments.map((seg) => (
                      <div className="gr-stat" key={seg.label}>
                        <span className="gr-stat-dot" style={{ background: seg.color }} />
                        <span className="gr-stat-label">{seg.label}</span>
                        <span className="gr-stat-value">{seg.value}</span>
                      </div>
                    ))}
                    <div className="gr-stat">
                      <span className="gr-stat-dot" style={{ background: 'var(--gray-200)' }} />
                      <span className="gr-stat-label">Taux</span>
                      <span className="gr-stat-value">78,4%</span>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {resultsTab === 'Académique' && (
            <>
              <div className="global-results-card">
                <h3>Moyennes par classe</h3>
                <p>Trimestre 1 — 2026/2027</p>
                <div className="global-results-center">
                  <DonutChart segments={[
                    { label: '≥ 14/20', value: 384, color: '#059669' },
                    { label: '10–14/20', value: 672, color: '#fbbf24' },
                    { label: '< 10/20', value: 191, color: '#dc2626' },
                  ]} size={150} />
                  <div className="global-results-stats">
                    <div className="gr-stat"><span className="gr-stat-dot" style={{ background: '#059669' }} /><span className="gr-stat-label">≥ 14/20</span><span className="gr-stat-value">384</span></div>
                    <div className="gr-stat"><span className="gr-stat-dot" style={{ background: '#fbbf24' }} /><span className="gr-stat-label">10–14/20</span><span className="gr-stat-value">672</span></div>
                    <div className="gr-stat"><span className="gr-stat-dot" style={{ background: '#dc2626' }} /><span className="gr-stat-label">&lt; 10/20</span><span className="gr-stat-value">191</span></div>
                    <div className="gr-stat"><span className="gr-stat-dot" style={{ background: 'var(--gray-200)' }} /><span className="gr-stat-label">Moyenne gén.</span><span className="gr-stat-value">13,5/20</span></div>
                  </div>
                </div>
              </div>
              <div className="global-results-card">
                <h3>Bulletins publiés</h3>
                <p>312 / 1 247 — T1 2026/2027</p>
                <div className="global-results-center">
                  <DonutChart segments={[
                    { label: 'Publiés', value: 312, color: '#2563eb' },
                    { label: 'En attente', value: 935, color: '#e5e7eb' },
                  ]} size={150} />
                  <div className="global-results-stats">
                    <div className="gr-stat"><span className="gr-stat-dot" style={{ background: '#2563eb' }} /><span className="gr-stat-label">Publiés</span><span className="gr-stat-value">312</span></div>
                    <div className="gr-stat"><span className="gr-stat-dot" style={{ background: '#e5e7eb' }} /><span className="gr-stat-label">En attente</span><span className="gr-stat-value">935</span></div>
                    <div className="gr-stat"><span className="gr-stat-dot" style={{ background: 'var(--gray-200)' }} /><span className="gr-stat-label">Progression</span><span className="gr-stat-value">25%</span></div>
                  </div>
                </div>
              </div>
              <div className="global-results-card">
                <h3>Conseils de classe</h3>
                <p>Planifiés cette semaine</p>
                <div className="global-results-center">
                  <DonutChart segments={[
                    { label: 'Planifiés', value: 4, color: '#d97706' },
                    { label: 'Terminés', value: 2, color: '#059669' },
                    { label: 'À planifier', value: 2, color: '#e5e7eb' },
                  ]} size={150} />
                  <div className="global-results-stats">
                    <div className="gr-stat"><span className="gr-stat-dot" style={{ background: '#d97706' }} /><span className="gr-stat-label">Planifiés</span><span className="gr-stat-value">4</span></div>
                    <div className="gr-stat"><span className="gr-stat-dot" style={{ background: '#059669' }} /><span className="gr-stat-label">Terminés</span><span className="gr-stat-value">2</span></div>
                    <div className="gr-stat"><span className="gr-stat-dot" style={{ background: '#e5e7eb' }} /><span className="gr-stat-label">À planifier</span><span className="gr-stat-value">2</span></div>
                  </div>
                </div>
              </div>
            </>
          )}

          {resultsTab === 'Financier' && (
            <>
              <div className="global-results-card">
                <h3>Recettes encaissées</h3>
                <p>18,2M FCFA — 2026/2027</p>
                <div className="global-results-center">
                  <DonutChart segments={[
                    { label: 'Scolarité', value: 14200, color: '#059669' },
                    { label: 'Cantine', value: 2400, color: '#fbbf24' },
                    { label: 'Transport', value: 1200, color: '#2563eb' },
                    { label: 'Activités', value: 400, color: '#7c3aed' },
                  ]} size={150} />
                  <div className="global-results-stats">
                    <div className="gr-stat"><span className="gr-stat-dot" style={{ background: '#059669' }} /><span className="gr-stat-label">Scolarité</span><span className="gr-stat-value">14,2M</span></div>
                    <div className="gr-stat"><span className="gr-stat-dot" style={{ background: '#fbbf24' }} /><span className="gr-stat-label">Cantine</span><span className="gr-stat-value">2,4M</span></div>
                    <div className="gr-stat"><span className="gr-stat-dot" style={{ background: '#2563eb' }} /><span className="gr-stat-label">Transport</span><span className="gr-stat-value">1,2M</span></div>
                    <div className="gr-stat"><span className="gr-stat-dot" style={{ background: '#7c3aed' }} /><span className="gr-stat-label">Activités</span><span className="gr-stat-value">0,4M</span></div>
                  </div>
                </div>
              </div>
              <div className="global-results-card">
                <h3>Impayés par tranche</h3>
                <p>4 380 000 FCFA — 270 élèves</p>
                <div className="global-results-center">
                  <DonutChart segments={[
                    { label: 'Retard < 30j', value: 228, color: '#fbbf24' },
                    { label: 'Retard 30–60j', value: 98, color: '#d97706' },
                    { label: 'Retard > 60j', value: 42, color: '#dc2626' },
                  ]} size={150} />
                  <div className="global-results-stats">
                    <div className="gr-stat"><span className="gr-stat-dot" style={{ background: '#fbbf24' }} /><span className="gr-stat-label">&lt; 30j</span><span className="gr-stat-value">228</span></div>
                    <div className="gr-stat"><span className="gr-stat-dot" style={{ background: '#d97706' }} /><span className="gr-stat-label">30–60j</span><span className="gr-stat-value">98</span></div>
                    <div className="gr-stat"><span className="gr-stat-dot" style={{ background: '#dc2626' }} /><span className="gr-stat-label">&gt; 60j</span><span className="gr-stat-value">42</span></div>
                  </div>
                </div>
              </div>
              <div className="global-results-card">
                <h3>Taux de recouvrement</h3>
                <p>78,4% — 977/1 247 à jour</p>
                <div className="global-results-center">
                  <DonutChart segments={[
                    { label: 'À jour', value: 977, color: '#059669' },
                    { label: 'Retard', value: 270, color: '#dc2626' },
                  ]} size={150} />
                  <div className="global-results-stats">
                    <div className="gr-stat"><span className="gr-stat-dot" style={{ background: '#059669' }} /><span className="gr-stat-label">À jour</span><span className="gr-stat-value">977</span></div>
                    <div className="gr-stat"><span className="gr-stat-dot" style={{ background: '#dc2626' }} /><span className="gr-stat-label">En retard</span><span className="gr-stat-value">270</span></div>
                    <div className="gr-stat"><span className="gr-stat-dot" style={{ background: 'var(--gray-200)' }} /><span className="gr-stat-label">Taux</span><span className="gr-stat-value">78,4%</span></div>
                  </div>
                </div>
              </div>
            </>
          )}

          {resultsTab === 'Présences' && (
            <>
              <div className="global-results-card">
                <h3>Présences aujourd'hui</h3>
                <p>91,3% — 1 139/1 247 présents</p>
                <div className="global-results-center">
                  <DonutChart segments={[
                    { label: 'Présents', value: 1139, color: '#059669' },
                    { label: 'Absents', value: 73, color: '#dc2626' },
                    { label: 'Retards', value: 35, color: '#fbbf24' },
                  ]} size={150} />
                  <div className="global-results-stats">
                    <div className="gr-stat"><span className="gr-stat-dot" style={{ background: '#059669' }} /><span className="gr-stat-label">Présents</span><span className="gr-stat-value">1 139</span></div>
                    <div className="gr-stat"><span className="gr-stat-dot" style={{ background: '#dc2626' }} /><span className="gr-stat-label">Absents</span><span className="gr-stat-value">73</span></div>
                    <div className="gr-stat"><span className="gr-stat-dot" style={{ background: '#fbbf24' }} /><span className="gr-stat-label">Retards</span><span className="gr-stat-value">35</span></div>
                    <div className="gr-stat"><span className="gr-stat-dot" style={{ background: 'var(--gray-200)' }} /><span className="gr-stat-label">Taux</span><span className="gr-stat-value">91,3%</span></div>
                  </div>
                </div>
              </div>
              <div className="global-results-card">
                <h3>Tendance hebdomadaire</h3>
                <p>7 derniers jours — moyenne 90,2%</p>
                <div className="global-results-center">
                  <DonutChart segments={[
                    { label: 'Jours ≥ 90%', value: 5, color: '#059669' },
                    { label: 'Jours < 90%', value: 2, color: '#fbbf24' },
                  ]} size={150} />
                  <div className="global-results-stats">
                    <div className="gr-stat"><span className="gr-stat-dot" style={{ background: '#059669' }} /><span className="gr-stat-label">Jours ≥ 90%</span><span className="gr-stat-value">5</span></div>
                    <div className="gr-stat"><span className="gr-stat-dot" style={{ background: '#fbbf24' }} /><span className="gr-stat-label">Jours &lt; 90%</span><span className="gr-stat-value">2</span></div>
                    <div className="gr-stat"><span className="gr-stat-dot" style={{ background: 'var(--gray-200)' }} /><span className="gr-stat-label">Meilleur jour</span><span className="gr-stat-value">91,5%</span></div>
                  </div>
                </div>
              </div>
              <div className="global-results-card">
                <h3>Absences par niveau</h3>
                <p>Ce matin — toutes classes</p>
                <div className="global-results-center">
                  <DonutChart segments={[
                    { label: 'Primaire', value: 18, color: '#2563eb' },
                    { label: 'Collège', value: 55, color: '#fbbf24' },
                    { label: 'Maternelle', value: 6, color: '#7c3aed' },
                  ]} size={150} />
                  <div className="global-results-stats">
                    <div className="gr-stat"><span className="gr-stat-dot" style={{ background: '#2563eb' }} /><span className="gr-stat-label">Primaire</span><span className="gr-stat-value">18</span></div>
                    <div className="gr-stat"><span className="gr-stat-dot" style={{ background: '#fbbf24' }} /><span className="gr-stat-label">Collège</span><span className="gr-stat-value">55</span></div>
                    <div className="gr-stat"><span className="gr-stat-dot" style={{ background: '#7c3aed' }} /><span className="gr-stat-label">Maternelle</span><span className="gr-stat-value">6</span></div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </section>

      {/* Global Grades Section */}
      <section className="global-grades-section">
        <div className="global-results-header">
          <div>
            <h2>Notes globales</h2>
            <p>Performance académique — Trimestre 1 · 2026–2027</p>
          </div>
          <div className="chart-pill chart-pill-green"><TrendingUp size={12} /> Moyenne générale : 13,5/20</div>
        </div>

        {/* Grade KPIs */}
        <div className="dashboard-kpi-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: '20px' }}>
          <StatCard label="Moyenne générale" value="13,5" unit="/20" trendType="positive" trendLabel="+0,3 vs T3" subLabel="Tous niveaux confondus" icon={TrendingUp} variant="navy">
            <Sparkline data={gradeTrendData} color="#0d2342" />
          </StatCard>
          <StatCard label="Meilleure moyenne" value="16,5" unit="/20" trendType="positive" trendLabel="G. Mavoungou" subLabel="CM2 B — 1er rang" icon={Award} variant="green" />
          <StatCard label="Mentions Félicitations" value="184" unit="élèves" trendType="positive" trendLabel="14,8%" subLabel="Moyenne ≥ 15/20" icon={Medal} variant="gold">
            <div className="progress-track"><div style={{ width: '14.8%' }} /></div>
          </StatCard>
          <StatCard label="Élèves en difficulté" value="191" unit="élèves" trendType="negative" trendLabel="-12 vs T3" subLabel="Moyenne < 10/20" icon={TrendingDown} variant="red">
            <div className="progress-track"><div style={{ width: '15.3%' }} /></div>
          </StatCard>
        </div>

        {/* Charts row: class averages bar chart + mentions donut */}
        <div className="dashboard-chart-grid">
          <div className="chart-card dashboard-chart-card">
            <div className="chart-card-header"><div><h3>Moyennes par classe</h3><p>Trimestre 1 — comparaison inter-classes</p></div></div>
            <div className="class-avg-chart">
              {classAverages.map((c) => (
                <div className="class-avg-row" key={c.class}>
                  <span className="class-avg-label">{c.class}</span>
                  <div className="class-avg-bar-wrap">
                    <div className="class-avg-bar" style={{ width: `${(c.avg / 20) * 100}%`, background: `linear-gradient(90deg, ${c.color}, ${c.color}cc)` }} />
                    <span className="class-avg-threshold" style={{ left: `${(10 / 20) * 100}%` }} />
                  </div>
                  <span className="class-avg-value">{c.avg.toFixed(1)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="chart-card dashboard-chart-card">
            <div className="chart-card-header"><div><h3>Distribution des mentions</h3><p>1 247 élèves — T1 2026/2027</p></div></div>
            <div className="global-results-center">
              <DonutChart segments={mentionSegments} size={160} />
              <div className="global-results-stats">
                {mentionSegments.map((seg) => (
                  <div className="gr-stat" key={seg.label}>
                    <span className="gr-stat-dot" style={{ background: seg.color }} />
                    <span className="gr-stat-label">{seg.label}</span>
                    <span className="gr-stat-value">{seg.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Subject averages + Top students */}
        <div className="dashboard-bottom-grid">
          <div className="chart-card dashboard-chart-card" style={{ marginBottom: 0 }}>
            <div className="chart-card-header"><div><h3>Moyennes par matière</h3><p>Trimestre 1 — pondéré par coefficient</p></div></div>
            <div className="subject-avg-list">
              {subjectAverages.map((s) => (
                <div className="subject-avg-row" key={s.subject}>
                  <div className="subject-avg-info">
                    <strong>{s.subject}</strong>
                    <span>Coeff. {s.coeff}</span>
                  </div>
                  <div className="subject-avg-bar-wrap">
                    <div
                      className="subject-avg-bar"
                      style={{
                        width: `${(s.avg / 20) * 100}%`,
                        background: s.avg >= 14 ? 'linear-gradient(90deg, #059669, #10b981)' : s.avg >= 10 ? 'linear-gradient(90deg, #2563eb, #3b82f6)' : 'linear-gradient(90deg, #dc2626, #ef4444)',
                      }}
                    />
                  </div>
                  <span className={`subject-avg-value ${s.avg >= 14 ? 'sa-good' : s.avg >= 10 ? 'sa-ok' : 'sa-bad'}`}>{s.avg.toFixed(1)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="chart-card dashboard-chart-card" style={{ marginBottom: 0 }}>
            <div className="chart-card-header"><div><h3>Top 5 — Meilleurs élèves</h3><p>Classement général — T1 2026/2027</p></div><span className="chart-pill"><Award size={12} /> Excellence</span></div>
            <div className="top-students-list">
              {topStudents.map((s) => (
                <div className="top-student-row" key={s.name}>
                  <div className={`top-student-rank rank-${s.rank}`}>
                    <span>{s.rank}</span>
                  </div>
                  <div className="top-student-avatar">{s.name.charAt(0)}</div>
                  <div className="top-student-info">
                    <strong>{s.name}</strong>
                    <span>{s.class}</span>
                  </div>
                  <div className="top-student-grade">
                    <strong>{s.avg.toFixed(1)}</strong><em>/20</em>
                  </div>
                  <div className={`top-student-trend ${s.trend}`}>
                    {s.trend === 'up' ? <TrendingUp size={15} /> : '—'}
                  </div>
                </div>
              ))}
            </div>
            <button className="full-calendar-button" onClick={() => selectPage('Notes & Bulletins')} style={{ marginTop: '16px' }}>
              Voir le classement complet <span>→</span>
            </button>
          </div>
        </div>

        {/* Grade trend area chart */}
        <div className="chart-card" style={{ marginTop: '20px' }}>
          <div className="chart-card-header"><div><h3>Évolution de la moyenne générale</h3><p>Mois par mois — année scolaire 2026–2027</p></div><span className="chart-pill chart-pill-green"><TrendingUp size={12} /> +1,7 pts</span></div>
          <AreaChart data={gradeTrendData} labels={gradeTrendLabels} color="#7c3aed" height={200} />
        </div>
      </section>

      {/* Class Photo Gallery */}
      <section className="class-photo-gallery-section">
        <div className="global-results-header">
          <div>
            <h2>Photos de classes</h2>
            <p>Galerie des photos de groupe par classe — 2026–2027</p>
          </div>
          <span className="chart-pill"><Camera size={12} /> {classPhotos.length} photo{classPhotos.length > 1 ? 's' : ''}</span>
        </div>

        {loadingPhotos ? (
          <div className="class-photo-loading"><Loader2 size={24} className="spin" /> Chargement des photos...</div>
        ) : (
          <div className="class-photo-grid">
            {classList.map((cls) => {
              const photo = classPhotos.find((p) => p.class_name === cls);
              return (
                <div key={cls} className={`class-photo-card ${photo ? 'has-photo' : ''}`}>
                  {photo ? (
                    <div className="class-photo-image" style={{ backgroundImage: `url(${photo.photo_url})` }}>
                      <div className="class-photo-overlay">
                        <span className="class-photo-label">{cls}</span>
                        <button className="class-photo-edit" onClick={() => setPhotoClass(cls)}><Camera size={14} /> Changer</button>
                      </div>
                    </div>
                  ) : (
                    <div className="class-photo-empty" onClick={() => setPhotoClass(cls)}>
                      <Camera size={24} />
                      <strong>{cls}</strong>
                      <span>Cliquer pour ajouter</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="dashboard-chart-grid">
        <div className="chart-card dashboard-chart-card">
          <div className="chart-card-header"><div><h3>Inscriptions par mois</h3><p>Année scolaire 2026–2027</p></div><span className="chart-pill"><Users size={12} /> Total : 1 247</span></div>
          <EnrollmentBars />
        </div>
        <div className="chart-card dashboard-chart-card">
          <div className="chart-card-header"><div><h3>Recettes scolaires</h3><p>Paiements encaissés en FCFA</p></div><span className="chart-pill chart-pill-green"><CircleDollarSign size={12} /> 18.2M FCFA</span></div>
          <AreaChart data={revenueData} labels={revenueLabels} color="#16a765" height={210} />
        </div>
      </section>

      <section className="dashboard-bottom-grid">
        <SectionCard title="Alertes actives" subtitle="Nécessitent votre attention" action={<span className="alert-count">4</span>}>
          <div className="alert-list">
            <div className="alert-item alert-red"><AlertTriangle size={15} /><div><strong>42 impayés &gt; 30 jours</strong><span>Montant total : 1 860 000 FCFA</span><b onClick={() => selectPage('Paiements & Reçus')}>Voir impayés →</b></div></div>
            <div className="alert-item alert-gold"><ClipboardList size={15} /><div><strong>7 dossiers à valider</strong><span>Inscriptions en attente depuis &gt; 48h</span><b onClick={() => selectPage('Inscriptions')}>Valider maintenant →</b></div></div>
            <div className="alert-item alert-gold"><Users size={15} /><div><strong>Classe 5ème B — 38% absences</strong><span>Taux anormalement élevé ce matin</span><b onClick={() => selectPage('Absences & Présences')}>Voir la classe →</b></div></div>
            <div className="alert-item alert-blue"><FileText size={15} /><div><strong>Bulletins T1 : 75% en attente</strong><span>935 bulletins non encore générés</span><b onClick={() => selectPage('Notes & Bulletins')}>Lancer génération →</b></div></div>
          </div>
        </SectionCard>

        <SectionCard title="Activités récentes" subtitle="Dernières actions enregistrées" action={<button className="text-button">Voir tout le journal</button>}>
          <div className="activity-card dashboard-activity-card">
            {filteredActivities.map((activity) => <div className="activity-row" key={activity.title}><div className={`activity-dot ${activity.tone}`} /><div className="activity-copy"><strong>{activity.title}</strong><span>{activity.description}</span></div><time>{activity.time}</time></div>)}
            {!filteredActivities.length && <div className="empty-state">Aucune activité trouvée.</div>}
          </div>
        </SectionCard>
      </section>

      {photoClass && (
        <div className="modal-overlay" onClick={() => setPhotoClass(null)}>
          <div className="modal-box" style={{ maxWidth: 400 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header-row">
              <div>
                <h3>Photo de classe — {photoClass}</h3>
                <p>Téléversez la photo de groupe</p>
              </div>
              <button className="modal-close" onClick={() => setPhotoClass(null)}><X size={18} /></button>
            </div>
            <div className="student-photo-modal">
              <PhotoUpload
                path={`classes/${photoClass}`}
                currentUrl={classPhotos.find((p) => p.class_name === photoClass)?.photo_url ?? null}
                onUploaded={handleClassPhotoUploaded}
                label="Photo de groupe"
                variant="avatar"
              />
              <div className="student-photo-info">
                <strong>Classe {photoClass}</strong>
                <p>Cliquez sur le cercle pour téléverser la photo de groupe. Formats : JPG, PNG (max 5 Mo).</p>
              </div>
            </div>
            <div className="modal-footer-row">
              <button className="modal-btn modal-btn-secondary" onClick={() => setPhotoClass(null)}>Fermer</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
