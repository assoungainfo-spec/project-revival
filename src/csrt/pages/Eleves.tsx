import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarCheck,
  Camera,
  CheckCircle,
  ChevronRight,
  CircleDollarSign,
  Clock3,
  Download,
  Eye,
  FileText,
  Filter,
  GraduationCap,
  Mail,
  Phone,
  Search,
  TrendingUp,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { PageHeader, StatCard, SectionCard, Badge, Sparkline, Modal } from '@/csrt/components/shared';
import { ExportButton } from '@/csrt/components/ExportButton';
import { PhotoUpload } from '@/csrt/components/PhotoUpload';
import { supabase } from '@/integrations/supabase/client';
import { students as allStudents, schoolClasses, type Student } from '@/lib/schoolData';
import { calculateStudentResult, calculateSubjectAverage, formatFCFA, formatDate } from '@/lib/gradeCalc';

type Toast = { message: string; type: 'success' | 'error' | 'info' } | null;
type FicheTab = 'informations' | 'parents' | 'notes' | 'moyennes' | 'presences' | 'paiements' | 'documents' | 'historique';

const classFilters = ['Toutes', 'Maternelle', 'Primaire', 'Collège'] as const;

const levelMap: Record<string, string> = {
  'CM2 B': 'Primaire', 'CM1 A': 'Primaire',
  '6e A': 'Collège', '6e B': 'Collège', '5e A': 'Collège', '5e B': 'Collège',
  '4e A': 'Collège', '4e B': 'Collège', '3e A': 'Collège', '3e B': 'Collège',
};

export default function Eleves() {
  const [query, setQuery] = useState('');
  const [classFilter, setClassFilter] = useState('Toutes');
  const [toast, setToast] = useState<Toast>(null);
  const [showInscrireModal, setShowInscrireModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [inscrireForm, setInscrireForm] = useState({ name: '', class: '6e A', parent: '', phone: '' });
  const [students, setStudents] = useState<Student[]>(allStudents);
  const [photoStudent, setPhotoStudent] = useState<Student | null>(null);
  const [ficheStudent, setFicheStudent] = useState<Student | null>(null);
  const [ficheTab, setFicheTab] = useState<FicheTab>('informations');

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const handleQuickAction = (label: string) => {
    if (label === 'Inscrire un élève') setShowInscrireModal(true);
    else if (label === 'Importer (CSV)') setShowImportModal(true);
    else if (label === 'Liste par classe') {
      setClassFilter('Collège');
      setToast({ message: 'Filtre: classe de Collège.', type: 'info' });
    } else if (label === 'Familles') {
      setToast({ message: `${new Set(students.map((s) => s.parentName)).size} familles enregistrées.`, type: 'info' });
    }
  };

  const handleInscrire = () => {
    if (!inscrireForm.name.trim() || !inscrireForm.parent.trim()) {
      setToast({ message: 'Veuillez renseigner le nom et le parent.', type: 'error' });
      return;
    }
    setShowInscrireModal(false);
    setToast({ message: `Élève ${inscrireForm.name} inscrit en ${inscrireForm.class}.`, type: 'success' });
    setInscrireForm({ name: '', class: '6e A', parent: '', phone: '' });
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return students.filter((s) => {
      const matchesQuery = !q || `${s.firstName} ${s.lastName} ${s.parentName} ${s.className} ${s.matricule}`.toLowerCase().includes(q);
      const matchesLevel = classFilter === 'Toutes' || levelMap[s.className] === classFilter;
      return matchesQuery && matchesLevel;
    });
  }, [query, classFilter, students]);

  const handlePhotoUploaded = (url: string) => {
    if (!photoStudent) return;
    setStudents((prev) => prev.map((s) => s.id === photoStudent.id ? { ...s, photoUrl: url || null } : s));
    if (url) {
      setToast({ message: `Photo de ${photoStudent.firstName} mise à jour.`, type: 'success' });
      supabase.from('students').update({ photo_url: url }).eq('matricule', photoStudent.matricule).then(() => {});
    } else {
      setToast({ message: `Photo de ${photoStudent.firstName} retirée.`, type: 'info' });
    }
  };

  const activeCount = students.filter((s) => s.status === 'actif').length;
  const suspendedCount = students.filter((s) => s.status === 'suspendu').length;
  const transferredCount = students.filter((s) => s.status === 'transféré').length;
  const unpaidCount = students.filter((s) => s.payments.some((p) => p.status !== 'payé')).length;

  const allResults = useMemo(() =>
    students.map((s) => ({ student: s, result: calculateStudentResult(s, students) })),
  [students]);

  const sortedByRank = useMemo(() =>
    allResults.toSorted((a, b) => b.result.generalAverage - a.result.generalAverage),
  [allResults]);

  const generalAvg = (allResults.reduce((sum, r) => sum + r.result.generalAverage, 0) / allResults.length).toFixed(1);
  const successCount = allResults.filter((r) => r.result.successRate).length;

  const quickActions = [
    { label: 'Inscrire un élève', icon: UserPlus, tone: 'blue' as const },
    { label: 'Importer (CSV)', icon: Download, tone: 'green' as const },
    { label: 'Liste par classe', icon: Filter, tone: 'gold' as const },
    { label: 'Familles', icon: Users, tone: 'sky' as const },
  ];

  const ficheResult = ficheStudent ? calculateStudentResult(ficheStudent, students) : null;

  return (
    <>
      <PageHeader
        title="Élèves"
        subtitle="Annuaire complet des élèves, fiches détaillées et résultats — 2026–2027"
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
        <span className="sync-status"><i /> {students.length} élèves synchronisés</span>
      </div>

      <section className="dashboard-kpi-grid">
        <StatCard label="Effectif total" value={String(students.length)} unit="élèves" trendType="positive" trendLabel={`${students.filter(s => s.gender === 'F').length} filles · ${students.filter(s => s.gender === 'M').length} garçons`} subLabel="Année 2026-2027" icon={Users} variant="navy">
          <Sparkline data={[6, 7, 7, 8, 9, 10]} color="#0d2342" />
        </StatCard>
        <StatCard label="Élèves actifs" value={String(activeCount)} unit="" trendType="positive" trendLabel={`${Math.round((activeCount / students.length) * 100)}%`} subLabel="effectif actuel" icon={GraduationCap} variant="green">
          <div className="progress-track"><div style={{ width: `${(activeCount / students.length) * 100}%` }} /></div>
        </StatCard>
        <StatCard label="Moyenne générale" value={generalAvg} unit="/20" trendType="positive" trendLabel={`Taux réussite: ${Math.round((successCount / students.length) * 100)}%`} subLabel="Moyenne pondérée" icon={TrendingUp} variant="blue">
          <Sparkline data={[11.5, 12, 12.3, 12.5, 12.8, 13]} color="#2563eb" />
        </StatCard>
        <StatCard label="Soldes impayés" value={String(unpaidCount)} unit="" trendType="warning" trendLabel="À relancer" subLabel="familles concernées" icon={AlertTriangle} variant="red" />
        <StatCard label="Élèves suspendus" value={String(suspendedCount)} unit="" trendType="negative" trendLabel="Action requise" subLabel="à régulariser" icon={AlertTriangle} variant="purple" />
        <StatCard label="Transferts sortants" value={String(transferredCount)} unit="" subLabel="cette année" icon={Filter} variant="gold" />
      </section>

      <SectionCard title="Annuaire des élèves" subtitle="Cliquez sur un élève pour voir sa fiche complète" action={
        <ExportButton
          filename="eleves_2026_2027"
          title="Annuaire des élèves — 2026/2027"
          subtitle="Liste complète des élèves"
          sheetName="Élèves"
          columns={[
            { header: 'Matricule', accessor: (s: Student) => s.matricule },
            { header: 'Nom', accessor: (s: Student) => `${s.lastName} ${s.firstName}` },
            { header: 'Classe', accessor: (s: Student) => s.className },
            { header: 'Sexe', accessor: (s: Student) => (s.gender === 'F' ? 'Fille' : 'Garçon') },
            { header: 'Parent', accessor: (s: Student) => s.parentName },
            { header: 'Téléphone', accessor: (s: Student) => s.parentPhone },
            { header: 'Statut', accessor: (s: Student) => s.status },
          ]}
          rows={filtered}
        />
      }>
        <div className="filter-bar">
          <label className="search-box filter-search">
            <Search size={17} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Rechercher un élève, un parent, une classe, un matricule..." aria-label="Rechercher" />
          </label>
          <div className="filter-chips">
            {classFilters.map((f) => (
              <button key={f} className={`filter-chip ${classFilter === f ? 'active' : ''}`} onClick={() => setClassFilter(f)}>{f}</button>
            ))}
          </div>
        </div>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Élève</th>
                <th>Matricule</th>
                <th>Classe</th>
                <th>Moyenne</th>
                <th>Rang</th>
                <th>Statut</th>
                <th>Photo</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length ? filtered.map((s) => {
                const result = allResults.find((r) => r.student.id === s.id)?.result;
                return (
                  <tr key={s.id} className="demo-row" onClick={() => { setFicheStudent(s); setFicheTab('informations'); }}>
                    <td>
                      <div className="cell-student">
                        <div
                          className={`cell-avatar ${s.photoUrl ? 'cell-avatar-photo' : ''}`}
                          style={s.photoUrl ? { backgroundImage: `url(${s.photoUrl})` } : undefined}
                        >
                          {!s.photoUrl && s.firstName.charAt(0)}
                        </div>
                        <div><strong>{s.firstName} {s.lastName}</strong><span>{s.gender === 'F' ? 'Fille' : 'Garçon'}</span></div>
                      </div>
                    </td>
                    <td><span className="cell-class">{s.matricule}</span></td>
                    <td><span className="cell-class">{s.className}</span></td>
                    <td>{result && <strong className="cell-grade">{result.generalAverage.toFixed(2)}<em>/20</em></strong>}</td>
                    <td>{result && <span className={`rank-badge ${result.rank <= 3 ? `rank-${result.rank}` : ''}`}>{result.rank}</span>}</td>
                    <td>
                      <Badge text={s.status === 'actif' ? 'Actif' : s.status === 'transféré' ? 'Transféré' : 'Suspendu'} variant={s.status === 'actif' ? 'green' : s.status === 'transféré' ? 'gray' : 'red'} />
                    </td>
                    <td>
                      <button
                        className={`student-photo-btn ${s.photoUrl ? 'has-photo' : ''}`}
                        onClick={(e) => { e.stopPropagation(); setPhotoStudent(s); }}
                        style={s.photoUrl ? { backgroundImage: `url(${s.photoUrl})` } : undefined}
                      >
                        {!s.photoUrl && <Camera size={15} />}
                      </button>
                    </td>
                  </tr>
                );
              }) : (
                <tr><td colSpan={7}><div className="empty-state">Aucun élève trouvé.</div></td></tr>
              )}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* Student Cards Grid with Photos */}
      <SectionCard
        title="Cartes élèves"
        subtitle="Photos, moyennes et rangs — cliquez pour ouvrir la fiche"
      >
        <div className="demo-student-grid">
          {sortedByRank.map(({ student, result }) => (
            <div
              key={student.id}
              className={`demo-student-card ${result.successRate ? '' : 'demo-student-warn'}`}
              role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setFicheStudent(student); setFicheTab('informations'); } }}
              onClick={() => { setFicheStudent(student); setFicheTab('informations'); }}
            >
              <div className={`demo-student-rank-badge rank-${result.rank <= 3 ? result.rank : 'default'}`}>
                <span>{result.rank}</span>
              </div>
              <div
                className={`demo-student-avatar ${student.photoUrl ? 'has-photo' : ''}`}
                style={student.photoUrl ? { backgroundImage: `url(${student.photoUrl})` } : undefined}
              >
                {!student.photoUrl && student.firstName.charAt(0)}
              </div>
              <div className="demo-student-info">
                <strong>{student.firstName} {student.lastName}</strong>
                <span>{student.matricule} · {student.className}</span>
                <div className="demo-student-stats">
                  <span className="demo-stat-avg">{result.generalAverage.toFixed(2)}/20</span>
                  <span className="demo-stat-pct">{result.percentage}%</span>
                </div>
                <div className="demo-student-mention">{result.mention}</div>
              </div>
              <ChevronRight size={18} className="demo-student-chevron" />
            </div>
          ))}
        </div>
      </SectionCard>

      {/* Student Fiche Modal */}
      <Modal
        open={!!ficheStudent}
        onClose={() => setFicheStudent(null)}
        title={ficheStudent ? `Fiche élève — ${ficheStudent.firstName} ${ficheStudent.lastName}` : ''}
        subtitle={ficheStudent ? `${ficheStudent.matricule} · ${ficheStudent.className} · ${ficheStudent.schoolYear}` : ''}
        width={720}
        footer={
          <>
            <button className="modal-btn modal-btn-secondary" onClick={() => setFicheStudent(null)}>Fermer</button>
          </>
        }
      >
        {ficheStudent && ficheResult && (
          <div className="demo-fiche">
            <div className="demo-fiche-header">
              <div
                className={`demo-fiche-photo ${ficheStudent.photoUrl ? 'has-photo' : ''}`}
                style={ficheStudent.photoUrl ? { backgroundImage: `url(${ficheStudent.photoUrl})` } : undefined}
              >
                {!ficheStudent.photoUrl && ficheStudent.firstName.charAt(0)}
              </div>
              <div className="demo-fiche-identity">
                <h4>{ficheStudent.firstName} {ficheStudent.lastName}</h4>
                <div className="demo-fiche-meta">
                  <span>{ficheStudent.matricule}</span>
                  <span>{ficheStudent.className}</span>
                  <span>{ficheStudent.schoolYear}</span>
                </div>
                <div className="demo-fiche-quick-stats">
                  <div className="demo-fiche-quick-stat">
                    <strong>{ficheResult.generalAverage.toFixed(2)}/20</strong>
                    <span>Moyenne générale</span>
                  </div>
                  <div className="demo-fiche-quick-stat">
                    <strong>{ficheResult.percentage}%</strong>
                    <span>Réussite</span>
                  </div>
                  <div className="demo-fiche-quick-stat">
                    <strong>{ficheResult.rank}/{ficheResult.totalStudents}</strong>
                    <span>Rang</span>
                  </div>
                  <div className="demo-fiche-quick-stat">
                    <strong>{ficheResult.mention}</strong>
                    <span>Mention</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="demo-fiche-tabs">
              {(['informations', 'parents', 'notes', 'moyennes', 'presences', 'paiements', 'documents', 'historique'] as FicheTab[]).map((tab) => (
                <button
                  key={tab}
                  className={`demo-fiche-tab ${ficheTab === tab ? 'active' : ''}`}
                  onClick={() => setFicheTab(tab)}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>

            <div className="demo-fiche-content">
              {ficheTab === 'informations' && (
                <div className="fiche-grid">
                  <div><dt>Matricule</dt><dd>{ficheStudent.matricule}</dd></div>
                  <div><dt>Nom</dt><dd>{ficheStudent.lastName}</dd></div>
                  <div><dt>Prénom</dt><dd>{ficheStudent.firstName}</dd></div>
                  <div><dt>Sexe</dt><dd>{ficheStudent.gender === 'F' ? 'Fille' : 'Garçon'}</dd></div>
                  <div><dt>Date de naissance</dt><dd>{formatDate(ficheStudent.birthDate)}</dd></div>
                  <div><dt>Classe</dt><dd>{ficheStudent.className}</dd></div>
                  <div><dt>Année scolaire</dt><dd>{ficheStudent.schoolYear}</dd></div>
                  <div><dt>Statut</dt><dd>{ficheStudent.status === 'actif' ? 'Actif' : ficheStudent.status === 'transféré' ? 'Transféré' : 'Suspendu'}</dd></div>
                </div>
              )}

              {ficheTab === 'parents' && (
                <div className="fiche-grid">
                  <div><dt>Parent / Tuteur</dt><dd>{ficheStudent.parentName}</dd></div>
                  <div><dt>Téléphone</dt><dd>{ficheStudent.parentPhone}</dd></div>
                  <div className="full-row">
                    <div className="demo-contact-actions">
                      <button className="dashboard-action action-green" onClick={() => setToast({ message: `Appel lancé à ${ficheStudent.parentPhone}`, type: 'info' })}><Phone size={14} /> Appeler</button>
                      <button className="dashboard-action action-blue" onClick={() => setToast({ message: `SMS envoyé à ${ficheStudent.parentName}`, type: 'success' })}><Mail size={14} /> Envoyer SMS</button>
                    </div>
                  </div>
                </div>
              )}

              {ficheTab === 'notes' && (
                <div className="demo-notes-detail">
                  {ficheStudent.subjects.map((sub) => {
                    const subResult = calculateSubjectAverage(sub);
                    return (
                      <div key={sub.name} className="demo-subject-block">
                        <div className="demo-subject-header">
                          <strong>{sub.name}</strong>
                          <span>Coefficient {sub.coefficient}</span>
                        </div>
                        <div className="demo-grades-row">
                          {sub.grades.map((g) => (
                            <div key={g.label} className="demo-grade-pill">
                              <span>{g.label}</span>
                              <strong>{g.score}/{g.max}</strong>
                            </div>
                          ))}
                        </div>
                        <div className="demo-subject-summary">
                          <span>Moyenne: <strong>{subResult.average.toFixed(2)}/20</strong></span>
                          <span>Pourcentage: <strong>{subResult.percentage}%</strong></span>
                          <span>{subResult.mention}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {ficheTab === 'moyennes' && (
                <div className="demo-moyennes-detail">
                  <div className="demo-calc-total demo-calc-total-inline">
                    <div><span>Total points</span><strong>{ficheResult.totalPoints.toFixed(1)}</strong></div>
                    <div><span>Total coeff.</span><strong>{ficheResult.totalCoefficients}</strong></div>
                    <div><span>Moyenne pondérée</span><strong>{ficheResult.generalAverage.toFixed(2)}/20</strong></div>
                    <div><span>Pourcentage</span><strong>{ficheResult.percentage}%</strong></div>
                    <div><span>Rang</span><strong>{ficheResult.rank}/{ficheResult.totalStudents}</strong></div>
                  </div>
                  <div className="subject-avg-list" style={{ marginTop: 16 }}>
                    {ficheResult.subjectResults.map((sub) => (
                      <div className="subject-avg-row" key={sub.name}>
                        <div className="subject-avg-info">
                          <strong>{sub.name}</strong>
                          <span>Coeff. {sub.coefficient}</span>
                        </div>
                        <div className="subject-avg-bar-wrap">
                          <div className="subject-avg-bar" style={{ width: `${(sub.average / 20) * 100}%`, background: sub.average >= 14 ? 'linear-gradient(90deg, #059669, #10b981)' : sub.average >= 10 ? 'linear-gradient(90deg, #2563eb, #3b82f6)' : 'linear-gradient(90deg, #dc2626, #ef4444)' }} />
                        </div>
                        <span className={`subject-avg-value ${sub.average >= 14 ? 'sa-good' : sub.average >= 10 ? 'sa-ok' : 'sa-bad'}`}>{sub.average.toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {ficheTab === 'presences' && (
                <div className="demo-presences-detail">
                  <div className="demo-presences-grid">
                    <div className="demo-presence-stat demo-presence-ok"><CalendarCheck size={20} /><strong>{ficheStudent.attendance.present}</strong><span>Présents</span></div>
                    <div className="demo-presence-stat demo-presence-bad"><X size={20} /><strong>{ficheStudent.attendance.absent}</strong><span>Absents</span></div>
                    <div className="demo-presence-stat demo-presence-late"><Clock3 size={20} /><strong>{ficheStudent.attendance.late}</strong><span>Retards</span></div>
                    <div className="demo-presence-stat demo-presence-just"><FileText size={20} /><strong>{ficheStudent.attendance.justified}</strong><span>Justifiés</span></div>
                  </div>
                  <div className="demo-presence-rate">
                    <span>Taux de présence</span>
                    <strong>{((ficheStudent.attendance.present / (ficheStudent.attendance.present + ficheStudent.attendance.absent + ficheStudent.attendance.late + ficheStudent.attendance.justified)) * 100).toFixed(1)}%</strong>
                  </div>
                </div>
              )}

              {ficheTab === 'paiements' && (
                <div className="demo-paiements-detail">
                  {ficheStudent.payments.length ? ficheStudent.payments.map((p, i) => (
                    <div key={i} className="breakdown-item">
                      <div className={`breakdown-icon ${p.status === 'payé' ? 'paid' : p.status === 'partiel' ? 'partial' : 'late'}`}>
                        <CircleDollarSign size={18} />
                      </div>
                      <div style={{ flex: 1 }}>
                        <strong>{formatFCFA(p.paid)} / {formatFCFA(p.amount)}</strong>
                        <span>{p.label}{p.date ? ` · ${formatDate(p.date)}` : ''}</span>
                      </div>
                      <Badge text={p.status === 'payé' ? 'Payé' : p.status === 'partiel' ? 'Partiel' : 'Impayé'} variant={p.status === 'payé' ? 'green' : p.status === 'partiel' ? 'gold' : 'red'} />
                    </div>
                  )) : <div className="empty-state">Aucun paiement enregistré.</div>}
                </div>
              )}

              {ficheTab === 'documents' && (
                <div className="demo-docs-detail">
                  {ficheStudent.documents.map((doc, i) => (
                    <div key={i} className="demo-doc-item">
                      <div className="demo-doc-icon"><FileText size={18} /></div>
                      <div style={{ flex: 1 }}>
                        <strong>{doc.name}</strong>
                        <span>{doc.type} · {formatDate(doc.date)}</span>
                      </div>
                      <div className="row-actions">
                        <button className="action-btn approve" title="Consulter" onClick={() => setToast({ message: `Aperçu de « ${doc.name} »`, type: 'info' })}><Eye size={14} /></button>
                        <button className="action-btn" title="Télécharger" style={{ background: 'rgba(37,99,235,.08)', color: '#2563eb' }} onClick={() => setToast({ message: `Téléchargement de « ${doc.name} »`, type: 'success' })}><Download size={14} /></button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {ficheTab === 'historique' && (
                <div className="audit-log">
                  <div className="audit-entry"><div className="audit-dot create">+</div><div className="audit-entry-body"><strong>Inscription</strong><span>Élève inscrit en {ficheStudent.className} pour {ficheStudent.schoolYear}</span></div><span className="audit-entry-time">{formatDate(ficheStudent.birthDate)}</span></div>
                  <div className="audit-entry"><div className="audit-dot update">↻</div><div className="audit-entry-body"><strong>Notes saisies</strong><span>Trimestre 1 — {ficheStudent.subjects.length} matières, {ficheStudent.subjects.reduce((s, sub) => s + sub.grades.length, 0)} notes</span></div><span className="audit-entry-time">15 sept. 2026</span></div>
                  {ficheStudent.payments[0] && (
                    <div className="audit-entry"><div className="audit-dot login">$</div><div className="audit-entry-body"><strong>Paiement</strong><span>{formatFCFA(ficheStudent.payments[0].paid)} encaissé — {ficheStudent.payments[0].label}</span></div><span className="audit-entry-time">{formatDate(ficheStudent.payments[0].date)}</span></div>
                  )}
                  <div className="audit-entry"><div className="audit-dot create">+</div><div className="audit-entry-body"><strong>Bulletin généré</strong><span>Bulletin T1 généré automatiquement</span></div><span className="audit-entry-time">21 sept. 2026</span></div>
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={showInscrireModal}
        onClose={() => setShowInscrireModal(false)}
        title="Inscrire un élève"
        subtitle="Nouvelle inscription — 2026/2027"
        width={500}
        footer={
          <>
            <button className="modal-btn modal-btn-secondary" onClick={() => setShowInscrireModal(false)}>Annuler</button>
            <button className="modal-btn modal-btn-primary" onClick={handleInscrire}><UserPlus size={15} /> Inscrire</button>
          </>
        }
      >
        <div className="modal-form-grid">
          <div className="modal-field full">
            <label htmlFor="csrt-eleves-506">Nom de l'élève *</label>
            <input id="csrt-eleves-506" type="text" value={inscrireForm.name} onChange={(e) => setInscrireForm({ ...inscrireForm, name: e.target.value })} placeholder="ex: Grâce Mavoungou" autoFocus />
          </div>
          <div className="modal-field">
            <label htmlFor="csrt-eleves-510">Classe</label>
            <select id="csrt-eleves-510" value={inscrireForm.class} onChange={(e) => setInscrireForm({ ...inscrireForm, class: e.target.value })}>
              {schoolClasses.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="modal-field">
            <label htmlFor="csrt-eleves-516">Téléphone</label>
            <input id="csrt-eleves-516" type="text" value={inscrireForm.phone} onChange={(e) => setInscrireForm({ ...inscrireForm, phone: e.target.value })} placeholder="+242 06 ..." />
          </div>
          <div className="modal-field full">
            <label htmlFor="csrt-eleves-520">Parent / Tuteur *</label>
            <input id="csrt-eleves-520" type="text" value={inscrireForm.parent} onChange={(e) => setInscrireForm({ ...inscrireForm, parent: e.target.value })} placeholder="ex: Mme Mavoungou" />
          </div>
        </div>
      </Modal>

      <Modal
        open={showImportModal}
        onClose={() => setShowImportModal(false)}
        title="Importer des élèves (CSV)"
        subtitle="Importez une liste d'élèves depuis un fichier"
        width={480}
        footer={
          <>
            <button className="modal-btn modal-btn-secondary" onClick={() => setShowImportModal(false)}>Annuler</button>
            <button className="modal-btn modal-btn-primary" onClick={() => { setShowImportModal(false); setToast({ message: 'Import CSV lancé.', type: 'success' }); }}><Download size={15} /> Importer</button>
          </>
        }
      >
        <div className="modal-form-grid">
          <div className="modal-field full">
            <label htmlFor="csrt-eleves-541">Fichier CSV</label>
            <input id="csrt-eleves-541" type="file" accept=".csv" style={{ padding: '8px', fontSize: '13px' }} />
          </div>
          <div className="modal-field full">
            <p style={{ fontSize: '13px', color: 'var(--gray-500)' }}>Format: nom, classe, sexe, parent, téléphone. Une ligne par élève.</p>
          </div>
        </div>
      </Modal>

      <Modal
        open={!!photoStudent}
        onClose={() => setPhotoStudent(null)}
        title="Photo de l'élève"
        subtitle={photoStudent ? `${photoStudent.firstName} ${photoStudent.lastName}` : ''}
        width={380}
        footer={
          <button className="modal-btn modal-btn-secondary" onClick={() => setPhotoStudent(null)}>Fermer</button>
        }
      >
        {photoStudent && (
          <div className="student-photo-modal">
            <PhotoUpload
              path={`students/${photoStudent.id}`}
              currentUrl={photoStudent.photoUrl}
              onUploaded={handlePhotoUploaded}
              label="Photo de l'élève"
              variant="avatar"
            />
            <div className="student-photo-info">
              <strong>{photoStudent.firstName} {photoStudent.lastName}</strong>
              <span>{photoStudent.className} · {photoStudent.gender === 'F' ? 'Fille' : 'Garçon'}</span>
              <p>Cliquez sur le cercle pour téléverser ou remplacer la photo. Formats acceptés : JPG, PNG, WEBP (max 5 Mo).</p>
            </div>
          </div>
        )}
      </Modal>

      {toast && (
        <div className={`toast toast-${toast.type}`}>
          {toast.type === 'success' && <CheckCircle size={18} />}
          {toast.type === 'error' && <X size={18} />}
          {toast.type === 'info' && <Users size={18} />}
          {toast.message}
        </div>
      )}
    </>
  );
}
