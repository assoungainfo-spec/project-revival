import { useMemo, useState, useEffect } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle,
  Download,
  FileText,
  GraduationCap,
  Settings,
  TrendingDown,
  TrendingUp,
  X,
} from 'lucide-react';
import { PageHeader, StatCard, SectionCard, Badge, Sparkline, Modal, DonutChart, AreaChart } from '@/csrt/components/shared';
import { ExportButton } from '@/csrt/components/ExportButton';
import { students as allStudents, schoolClasses, type Student } from '@/lib/schoolData';
import { calculateStudentResult, type StudentResult } from '@/lib/gradeCalc';

type Toast = { message: string; type: 'success' | 'error' | 'info' } | null;

type StudentWithResult = { student: Student; result: StudentResult };

function statusBadge(result: StudentResult) {
  if (result.percentage >= 80) return <Badge text="Excellent" variant="green" />;
  if (result.percentage >= 60) return <Badge text="Bien" variant="blue" />;
  if (result.successRate) return <Badge text="Passable" variant="gold" />;
  return <Badge text="Insuffisant" variant="red" />;
}

export default function Notes() {
  const [filter, setFilter] = useState('Toutes');
  const [toast, setToast] = useState<Toast>(null);
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [showSaisieModal, setShowSaisieModal] = useState(false);
  const [showClassementModal, setShowClassementModal] = useState(false);
  const [showBulletin, setShowBulletin] = useState(false);
  const [bulletinStudent, setBulletinStudent] = useState<Student | null>(null);
  const [showNotationModal, setShowNotationModal] = useState(false);
  const [saisieForm, setSaisieForm] = useState({ student: '', subject: 'Mathématiques', note: '' });

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const allResults = useMemo<StudentWithResult[]>(() =>
    allStudents.map((s) => ({ student: s, result: calculateStudentResult(s, allStudents) })),
  []);

  const classFilters = ['Toutes', ...schoolClasses];

  const filtered = useMemo(() => {
    if (filter === 'Toutes') return allResults;
    return allResults.filter((r) => r.student.className === filter);
  }, [filter, allResults]);

  const sortedByRank = useMemo(() =>
    allResults.toSorted((a, b) => b.result.generalAverage - a.result.generalAverage),
  [allResults]);

  const excellentCount = allResults.filter((r) => r.result.percentage >= 80).length;
  const bienCount = allResults.filter((r) => r.result.percentage >= 60 && r.result.percentage < 80).length;
  const insuffisantCount = allResults.filter((r) => !r.result.successRate).length;
  const avg = (allResults.reduce((s, r) => s + r.result.generalAverage, 0) / allResults.length).toFixed(2);
  const successRate = ((allResults.filter((r) => r.result.successRate).length / allResults.length) * 100).toFixed(0);

  const subjects = ['Mathématiques', 'Français', 'Histoire-Géo', 'Sciences (SVT)', 'Anglais', 'EPS', 'Informatique'];


  const handleExport = () => {
    void import('@/lib/export').then(({ exportPDF }) => {
      exportPDF('notes_T1_2026_2027', 'Notes & Bulletins — T1 2026/2027', 'Classement général', [
        { header: 'Rang', accessor: (r: StudentWithResult) => r.result.rank },
        { header: 'Élève', accessor: (r: StudentWithResult) => `${r.student.firstName} ${r.student.lastName}` },
        { header: 'Matricule', accessor: (r: StudentWithResult) => r.student.matricule },
        { header: 'Classe', accessor: (r: StudentWithResult) => r.student.className },
        { header: 'Moyenne /20', accessor: (r: StudentWithResult) => r.result.generalAverage.toFixed(2) },
        { header: 'Pourcentage', accessor: (r: StudentWithResult) => `${r.result.percentage}%` },
        { header: 'Mention', accessor: (r: StudentWithResult) => r.result.mention },
      ], sortedByRank);
    });
    setToast({ message: 'Export PDF généré.', type: 'success' });
  };

  const handlePublish = () => {
    setShowPublishModal(false);
    setToast({ message: `${allStudents.length} bulletins publiés.`, type: 'success' });
  };

  const handleSaveNote = () => {
    if (!saisieForm.student || saisieForm.note === '') {
      setToast({ message: 'Veuillez renseigner l\'élève et la note.', type: 'error' });
      return;
    }
    const noteNum = Number(saisieForm.note);
    if (isNaN(noteNum) || noteNum < 0 || noteNum > 20) {
      setToast({ message: 'La note doit être comprise entre 0 et 20.', type: 'error' });
      return;
    }
    setShowSaisieModal(false);
    setToast({ message: `Note de ${noteNum}/20 enregistrée pour ${saisieForm.student} (${saisieForm.subject}).`, type: 'success' });
    setSaisieForm({ student: '', subject: 'Mathématiques', note: '' });
  };

  const openBulletin = (student: Student) => {
    setBulletinStudent(student);
    setShowBulletin(true);
  };

  const handleGeneratePDF = () => {
    setToast({ message: `Bulletin de ${bulletinStudent?.firstName} généré en PDF.`, type: 'success' });
    setShowBulletin(false);
  };

  const quickActions = [
    { label: 'Publier bulletins', icon: FileText, tone: 'blue', onClick: () => setShowPublishModal(true) },
    { label: 'Saisir notes', icon: BookOpen, tone: 'green', onClick: () => setShowSaisieModal(true) },
    { label: 'Classement général', icon: Award, tone: 'gold', onClick: () => setShowClassementModal(true) },
    { label: 'Paramètres notation', icon: Settings, tone: 'purple', onClick: () => setShowNotationModal(true) },
    { label: 'Exporter', icon: Download, tone: 'sky', onClick: handleExport },
  ];

  const bulletinResult = bulletinStudent ? calculateStudentResult(bulletinStudent, allStudents) : null;

  return (
    <>
      <PageHeader
        title="Notes & Bulletins"
        subtitle="Calcul automatique des moyennes, pourcentages, classements et bulletins — T1 2026–2027"
        date="Lundi 21 septembre 2026"
      />

      <div className="dashboard-actions-row">
        <span className="dashboard-actions-label">Actions rapides :</span>
        <div className="dashboard-actions">
          {quickActions.map((a) => {
            const Icon = a.icon;
            return (
              <button className={`dashboard-action action-${a.tone}`} key={a.label} onClick={a.onClick}>
                <Icon size={14} /> {a.label}
              </button>
            );
          })}
        </div>
        <span className="sync-status"><i /> T1 — {allStudents.length} élèves évalués</span>
      </div>

      <section className="dashboard-kpi-grid">
        <StatCard label="Moyenne générale" value={avg} unit="/20" trendType="positive" trendLabel="+0,3" subLabel="vs. trimestre dernier" icon={TrendingUp} variant="navy">
          <Sparkline data={[11.8, 12.1, 12.5, 12.8, 13.0, 13.2, 13.4, 13.5]} color="#0d2342" />
        </StatCard>
        <StatCard label="Taux de réussite" value={successRate} unit="%" trendType="positive" trendLabel={`${allResults.filter(r => r.result.successRate).length}/${allStudents.length} élèves`} subLabel="Moyenne ≥ 10/20" icon={Award} variant="green">
          <div className="progress-track"><div style={{ width: `${successRate}%` }} /></div>
        </StatCard>
        <StatCard label="Élèves excellents" value={String(excellentCount)} unit="" trendType="positive" trendLabel="≥ 15/20" subLabel="félicitations" icon={Award} variant="gold">
          <Sparkline data={[1, 2, 2, 3, 3, 3, 4, 4]} color="#d97706" />
        </StatCard>
        <StatCard label="Élèves « bien »" value={String(bienCount)} unit="" trendType="positive" trendLabel="12–15/20" subLabel="encouragements" icon={GraduationCap} variant="blue" />
        <StatCard label="Élèves en difficulté" value={String(insuffisantCount)} unit="" trendType="negative" trendLabel="Soutien requis" subLabel="moyenne < 10/20" icon={TrendingDown} variant="red" />
        <StatCard label="Bulletins générés" value={String(allStudents.length)} unit="" trendType="positive" trendLabel="T1 2026/2027" subLabel="génération automatique" icon={FileText} variant="purple" />
      </section>

      {/* Charts */}
      <section className="dashboard-chart-grid">
        <div className="chart-card dashboard-chart-card">
          <div className="chart-card-header"><div><h3>Évolution des moyennes</h3><p>Simulation sur 8 semaines — tous niveaux</p></div><span className="chart-pill chart-pill-green"><TrendingUp size={12} /> +1,5 pts</span></div>
          <AreaChart data={[11.5, 12, 11.8, 12.3, 12.5, 12.8, 13, 13.1]} labels={['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8']} color="#7c3aed" height={200} />
        </div>
        <div className="chart-card dashboard-chart-card">
          <div className="chart-card-header"><div><h3>Distribution des mentions</h3><p>{allStudents.length} élèves — T1 2026/2027</p></div></div>
          <div className="global-results-center">
            <DonutChart segments={[
              { label: 'Félicitations', value: excellentCount, color: '#059669' },
              { label: 'Encouragements', value: bienCount, color: '#2563eb' },
              { label: 'Passable', value: allResults.filter(r => r.result.successRate && r.result.percentage < 60).length, color: '#fbbf24' },
              { label: 'Insuffisant', value: insuffisantCount, color: '#dc2626' },
            ]} size={160} />
            <div className="global-results-stats">
              <div className="gr-stat"><span className="gr-stat-dot" style={{ background: '#059669' }} /><span className="gr-stat-label">Félicitations</span><span className="gr-stat-value">{excellentCount}</span></div>
              <div className="gr-stat"><span className="gr-stat-dot" style={{ background: '#2563eb' }} /><span className="gr-stat-label">Encouragements</span><span className="gr-stat-value">{bienCount}</span></div>
              <div className="gr-stat"><span className="gr-stat-dot" style={{ background: '#fbbf24' }} /><span className="gr-stat-label">Passable</span><span className="gr-stat-value">{allResults.filter(r => r.result.successRate && r.result.percentage < 60).length}</span></div>
              <div className="gr-stat"><span className="gr-stat-dot" style={{ background: '#dc2626' }} /><span className="gr-stat-label">Insuffisant</span><span className="gr-stat-value">{insuffisantCount}</span></div>
            </div>
          </div>
        </div>
      </section>

      {/* Grade Calculation Detail */}
      <SectionCard
        title="Calcul automatique des moyennes"
        subtitle="Moyenne pondérée avec coefficients — détail du calcul pour chaque élève"
      >
        <div className="demo-calc-grid">
          {sortedByRank.slice(0, 3).map(({ student, result }) => (
            <div key={student.id} className="demo-calc-card">
              <div className="demo-calc-header">
                <div
                  className={`demo-calc-avatar ${student.photoUrl ? 'has-photo' : ''}`}
                  style={student.photoUrl ? { backgroundImage: `url(${student.photoUrl})` } : undefined}
                >
                  {!student.photoUrl && student.firstName.charAt(0)}
                </div>
                <div>
                  <strong>{student.firstName} {student.lastName}</strong>
                  <span>{student.matricule}</span>
                </div>
                <div className="demo-calc-result">
                  <strong>{result.generalAverage.toFixed(2)}</strong>
                  <em>/20</em>
                </div>
              </div>
              <div className="demo-calc-body">
                {result.subjectResults.map((sub) => (
                  <div key={sub.name} className="demo-calc-row">
                    <div className="demo-calc-subject">
                      <strong>{sub.name}</strong>
                      <span>Coeff. {sub.coefficient}</span>
                    </div>
                    <div className="demo-calc-values">
                      <span>Moy: {sub.average.toFixed(2)}/{sub.maxScore}</span>
                      <span>{sub.percentage}%</span>
                      <span className="demo-calc-points">{(sub.average * sub.coefficient).toFixed(1)} pts</span>
                    </div>
                  </div>
                ))}
                <div className="demo-calc-total">
                  <div>
                    <span>Total points</span>
                    <strong>{result.totalPoints.toFixed(1)}</strong>
                  </div>
                  <div>
                    <span>Total coeff.</span>
                    <strong>{result.totalCoefficients}</strong>
                  </div>
                  <div>
                    <span>Moyenne</span>
                    <strong>{result.generalAverage.toFixed(2)}/20</strong>
                  </div>
                  <div>
                    <span>Pourcentage</span>
                    <strong>{result.percentage}%</strong>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* Ranking Table */}
      <SectionCard title="Classement général" subtitle="Calcul automatique — moyennes pondérées, pourcentages et rangs" action={
        <ExportButton
          filename="notes_T1_2026_2027"
          title="Notes & Bulletins — Trimestre 1 2026/2027"
          subtitle="Classement général"
          sheetName="Notes"
          columns={[
            { header: 'Rang', accessor: (r: StudentWithResult) => r.result.rank },
            { header: 'Élève', accessor: (r: StudentWithResult) => `${r.student.firstName} ${r.student.lastName}` },
            { header: 'Classe', accessor: (r: StudentWithResult) => r.student.className },
            { header: 'Moyenne /20', accessor: (r: StudentWithResult) => r.result.generalAverage.toFixed(2) },
            { header: 'Pourcentage', accessor: (r: StudentWithResult) => `${r.result.percentage}%` },
            { header: 'Mention', accessor: (r: StudentWithResult) => r.result.mention },
          ]}
          rows={filtered}
        />
      }>
        <div className="filter-chips">
          {classFilters.map((f) => (
            <button key={f} className={`filter-chip ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>{f}</button>
          ))}
        </div>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Rang</th>
                <th>Élève</th>
                <th>Classe</th>
                <th>Moyenne</th>
                <th>Pourcentage</th>
                <th>Mention</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length ? filtered.map(({ student, result }) => (
                <tr key={student.id}>
                  <td><span className={`rank-badge ${result.rank <= 3 ? `rank-${result.rank}` : ''}`}>{result.rank}</span></td>
                  <td>
                    <div className="cell-student">
                      <div
                        className={`cell-avatar ${student.photoUrl ? 'cell-avatar-photo' : ''}`}
                        style={student.photoUrl ? { backgroundImage: `url(${student.photoUrl})` } : undefined}
                      >
                        {!student.photoUrl && student.firstName.charAt(0)}
                      </div>
                      <div><strong>{student.firstName} {student.lastName}</strong><span>{student.matricule}</span></div>
                    </div>
                  </td>
                  <td><span className="cell-class">{student.className}</span></td>
                  <td><strong className="cell-grade">{result.generalAverage.toFixed(2)}<em>/20</em></strong></td>
                  <td>
                    <div className="demo-pct-cell">
                      <div className="demo-pct-bar-wrap"><div className="demo-pct-bar" style={{ width: `${result.percentage}%`, background: result.percentage >= 60 ? 'linear-gradient(90deg, #059669, #10b981)' : result.percentage >= 50 ? 'linear-gradient(90deg, #fbbf24, #f59e0b)' : 'linear-gradient(90deg, #dc2626, #ef4444)' }} /></div>
                      <span>{result.percentage}%</span>
                    </div>
                  </td>
                  <td>{statusBadge(result)}</td>
                  <td>
                    <button className="dashboard-action action-blue" onClick={() => openBulletin(student)}><FileText size={13} /> Bulletin</button>
                  </td>
                </tr>
              )) : (
                <tr><td colSpan={7}><div className="empty-state">Aucun élève dans cette catégorie.</div></td></tr>
              )}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* Modal: Publier bulletins */}
      <Modal
        open={showPublishModal}
        onClose={() => setShowPublishModal(false)}
        title="Publier les bulletins"
        subtitle="Trimestre 1 · 2026–2027"
        width={480}
        footer={
          <>
            <button className="modal-btn modal-btn-secondary" onClick={() => setShowPublishModal(false)}>Annuler</button>
            <button className="modal-btn modal-btn-primary" onClick={handlePublish}>
              <FileText size={15} /> Publier
            </button>
          </>
        }
      >
        <div className="modal-summary">
          <p><strong>{allStudents.length} bulletins seront publiés.</strong></p>
          <p>Les bulletins seront disponibles pour les familles dans l'espace parent. Cette action est irréversible.</p>
        </div>
      </Modal>

      {/* Modal: Saisir notes */}
      <Modal
        open={showSaisieModal}
        onClose={() => setShowSaisieModal(false)}
        title="Saisir une note"
        subtitle="Nouvelle évaluation — Trimestre 1"
        footer={
          <>
            <button className="modal-btn modal-btn-secondary" onClick={() => setShowSaisieModal(false)}>Annuler</button>
            <button className="modal-btn modal-btn-primary" onClick={handleSaveNote}>
              <BookOpen size={15} /> Enregistrer
            </button>
          </>
        }
      >
        <div className="modal-form-grid">
          <div className="modal-field full">
            <label htmlFor="csrt-notes-362">Élève</label>
            <select id="csrt-notes-362" value={saisieForm.student} onChange={(e) => setSaisieForm({ ...saisieForm, student: e.target.value })}>
              <option value="">Sélectionner un élève...</option>
              {allStudents.map((s) => <option key={s.id} value={`${s.firstName} ${s.lastName}`}>{s.firstName} {s.lastName} — {s.className}</option>)}
            </select>
          </div>
          <div className="modal-field">
            <label htmlFor="csrt-notes-369">Matière</label>
            <select id="csrt-notes-369" value={saisieForm.subject} onChange={(e) => setSaisieForm({ ...saisieForm, subject: e.target.value })}>
              {subjects.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="modal-field">
            <label htmlFor="csrt-notes-375">Note /20</label>
            <input id="csrt-notes-375"
              type="number"
              min={0}
              max={20}
              step={0.5}
              value={saisieForm.note}
              onChange={(e) => setSaisieForm({ ...saisieForm, note: e.target.value })}
              placeholder="ex: 14.5"
            />
          </div>
        </div>
      </Modal>

      {/* Modal: Classement général */}
      <Modal
        open={showClassementModal}
        onClose={() => setShowClassementModal(false)}
        title="Classement général"
        subtitle={`Tous les élèves — Trimestre 1 · 2026–2027 · ${allStudents.length} élèves`}
        width={560}
        footer={
          <button className="modal-btn modal-btn-secondary" onClick={() => setShowClassementModal(false)}>Fermer</button>
        }
      >
        <div className="modal-list">
          {sortedByRank.map(({ student, result }, i) => (
            <div className="modal-list-item" key={student.id}>
              <div className="modal-list-icon"><span className={`rank-badge ${i + 1 <= 3 ? `rank-${i + 1}` : ''}`}>{i + 1}</span></div>
              <div style={{ flex: 1 }}>
                <strong>{student.firstName} {student.lastName}</strong>
                <span>{student.className} · {student.matricule}</span>
              </div>
              <strong className="cell-grade">{result.generalAverage.toFixed(2)}<em>/20</em></strong>
              <span style={{ fontSize: 12, color: 'var(--gray-500)', fontWeight: 600 }}>{result.percentage}%</span>
              {statusBadge(result)}
            </div>
          ))}
        </div>
      </Modal>

      {/* Modal: Bulletin */}
      <Modal
        open={showBulletin}
        onClose={() => setShowBulletin(false)}
        title="Bulletin de notes"
        subtitle={bulletinStudent ? `${bulletinStudent.firstName} ${bulletinStudent.lastName} — ${bulletinStudent.className} — T1 2026/2027` : ''}
        width={680}
        footer={
          <>
            <button className="modal-btn modal-btn-secondary" onClick={() => setShowBulletin(false)}>Fermer</button>
            <button className="modal-btn modal-btn-primary" onClick={handleGeneratePDF}><Download size={15} /> Télécharger PDF</button>
          </>
        }
      >
        {bulletinStudent && bulletinResult && (
          <div className="demo-bulletin">
            <div className="demo-bulletin-header">
              <div className="demo-bulletin-school">
                <div className="demo-bulletin-logo"><GraduationCap size={28} /></div>
                <div>
                  <strong>Complexe Scolaire Renaissance · Tondo</strong>
                  <span>Année scolaire 2026–2027 · Bulletin Trimestre 1</span>
                </div>
              </div>
              <div className="demo-bulletin-student">
                <div
                  className={`demo-bulletin-photo ${bulletinStudent.photoUrl ? 'has-photo' : ''}`}
                  style={bulletinStudent.photoUrl ? { backgroundImage: `url(${bulletinStudent.photoUrl})` } : undefined}
                >
                  {!bulletinStudent.photoUrl && bulletinStudent.firstName.charAt(0)}
                </div>
                <div className="demo-bulletin-student-info">
                  <strong>{bulletinStudent.firstName} {bulletinStudent.lastName}</strong>
                  <span>{bulletinStudent.matricule} · {bulletinStudent.className}</span>
                </div>
              </div>
            </div>

            <table className="data-table demo-bulletin-table">
              <thead>
                <tr>
                  <th>Matière</th>
                  <th>Coeff.</th>
                  <th>Moyenne /20</th>
                  <th>Pourcentage</th>
                  <th>Points</th>
                  <th>Appréciation</th>
                </tr>
              </thead>
              <tbody>
                {bulletinResult.subjectResults.map((sub) => (
                  <tr key={sub.name}>
                    <td><strong>{sub.name}</strong></td>
                    <td>{sub.coefficient}</td>
                    <td><strong className="cell-grade">{sub.average.toFixed(2)}<em>/20</em></strong></td>
                    <td>{sub.percentage}%</td>
                    <td>{(sub.average * sub.coefficient).toFixed(1)}</td>
                    <td>{sub.mention}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan={4}><strong>TOTAL / MOYENNE GÉNÉRALE</strong></td>
                  <td><strong>{bulletinResult.totalPoints.toFixed(1)}</strong></td>
                  <td><strong>{bulletinResult.generalAverage.toFixed(2)}/20</strong></td>
                </tr>
              </tfoot>
            </table>

            <div className="demo-bulletin-summary">
              <div className="demo-bulletin-summary-item">
                <span>Moyenne générale</span>
                <strong>{bulletinResult.generalAverage.toFixed(2)}/20</strong>
              </div>
              <div className="demo-bulletin-summary-item">
                <span>Pourcentage</span>
                <strong>{bulletinResult.percentage}%</strong>
              </div>
              <div className="demo-bulletin-summary-item">
                <span>Rang</span>
                <strong>{bulletinResult.rank} / {bulletinResult.totalStudents}</strong>
              </div>
              <div className="demo-bulletin-summary-item">
                <span>Mention</span>
                <strong>{bulletinResult.mention}</strong>
              </div>
              <div className="demo-bulletin-summary-item">
                <span>Absences</span>
                <strong>{bulletinStudent.attendance.absent + bulletinStudent.attendance.late}</strong>
              </div>
            </div>

            <div className="demo-bulletin-decision">
              <strong>Décision du conseil de classe :</strong>
              <span>{bulletinResult.mention === 'Félicitations' ? 'Félicitations du conseil de classe.' : bulletinResult.mention === 'Encouragements' ? 'Encouragements du conseil de classe.' : bulletinResult.mention === 'Tableau d\'honneur' ? 'Tableau d\'honneur.' : 'Doit fournir davantage d\'efforts.'}</span>
            </div>

            <div className="demo-bulletin-footer">
              <div>
                <span>Le Directeur</span>
                <div className="demo-bulletin-sign" />
              </div>
              <div className="demo-bulletin-stamp">
                <div className="demo-bulletin-stamp-circle">
                  <GraduationCap size={22} />
                  <span>C.S.R.T.</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal: Paramètres de notation */}
      <Modal
        open={showNotationModal}
        onClose={() => setShowNotationModal(false)}
        title="Paramètres de notation"
        subtitle="Configuration du système de calcul des moyennes"
        width={560}
        footer={
          <>
            <button className="modal-btn modal-btn-secondary" onClick={() => setShowNotationModal(false)}>Annuler</button>
            <button className="modal-btn modal-btn-primary" onClick={() => { setShowNotationModal(false); setToast({ message: 'Paramètres de notation enregistrés.', type: 'success' }); }}>Enregistrer</button>
          </>
        }
      >
        <div className="modal-form-grid">
          <div className="modal-field">
            <label htmlFor="csrt-notes-546">Note maximale</label>
            <select id="csrt-notes-546" defaultValue="20">
              <option>10</option><option>20</option><option>100</option>
            </select>
          </div>
          <div className="modal-field">
            <label htmlFor="csrt-notes-552">Seuil de réussite</label>
            <input id="csrt-notes-552" type="number" defaultValue={10} min={0} max={20} />
          </div>
          <div className="modal-field">
            <label htmlFor="csrt-notes-556">Pondération compositions</label>
            <select id="csrt-notes-556" defaultValue="2">
              <option>1 (égal aux devoirs)</option><option>2 (double)</option><option>3 (triple)</option>
            </select>
          </div>
          <div className="modal-field">
            <label htmlFor="csrt-notes-562">Période</label>
            <select id="csrt-notes-562" defaultValue="Trimestre">
              <option>Trimestre</option><option>Semestre</option>
            </select>
          </div>
          <div className="modal-field full">
            <label htmlFor="csrt-notes-568">Méthode de classement</label>
            <select id="csrt-notes-568">
              <option>Par moyenne décroissante</option>
              <option>Par pourcentage décroissant</option>
            </select>
          </div>
          <div className="modal-field full">
            <label htmlFor="csrt-notes-575">Seuil « Félicitations »</label>
            <input id="csrt-notes-575" type="number" defaultValue={15} min={0} max={20} step={0.5} />
          </div>
        </div>
      </Modal>

      {toast && (
        <div className={`toast toast-${toast.type}`}>
          {toast.type === 'success' && <CheckCircle size={18} />}
          {toast.type === 'error' && <X size={18} />}
          {toast.type === 'info' && <BookOpen size={18} />}
          {toast.message}
        </div>
      )}
    </>
  );
}
