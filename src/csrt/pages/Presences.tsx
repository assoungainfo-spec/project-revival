import { useEffect, useMemo, useState } from 'react';
import {
  CalendarCheck,
  Check,
  CheckCircle,
  Clock3,
  Download,
  X,
  XCircle,
} from 'lucide-react';
import { PageHeader, StatCard, SectionCard, Badge, Sparkline, Modal } from '@/csrt/components/shared';
import { ExportButton } from '@/csrt/components/ExportButton';

type AttendanceStatus = 'présent' | 'absent' | 'retard' | 'justifié';

type ClassStudent = {
  name: string;
  status: AttendanceStatus;
};

type ClassData = {
  name: string;
  level: string;
  teacher: string;
  total: number;
  students: ClassStudent[];
};

const classData: ClassData[] = [
  {
    name: 'CM2 B', level: 'Primaire', teacher: 'Mme Bockia', total: 34,
    students: [
      { name: 'Grâce Mavoungou', status: 'présent' },
      { name: 'Junior Nganga', status: 'présent' },
      { name: 'Divine Nkaya', status: 'absent' },
      { name: 'Yannick Bouissa', status: 'retard' },
      { name: 'Naomi Mboussi', status: 'présent' },
      { name: 'Steve Tchicaya', status: 'justifié' },
    ],
  },
  {
    name: '6e A', level: 'Collège', teacher: 'M. Malonga', total: 42,
    students: [
      { name: 'David Ngoma', status: 'présent' },
      { name: 'Prisca Malonga', status: 'présent' },
      { name: 'Eric Bouity', status: 'absent' },
      { name: 'Sarah Loemba', status: 'présent' },
    ],
  },
  {
    name: '5e B', level: 'Collège', teacher: 'M. Tchicaya', total: 38,
    students: [
      { name: 'Sarah Loemba', status: 'absent' },
      { name: 'Rosine Mavoungou', status: 'présent' },
      { name: 'Albert Nkaya', status: 'retard' },
    ],
  },
  {
    name: '4e A', level: 'Collège', teacher: 'Mme Bockia', total: 35,
    students: [
      { name: 'Eric Bouity', status: 'présent' },
      { name: 'Naomi Mboussi', status: 'présent' },
      { name: 'Junior Nganga', status: 'justifié' },
    ],
  },
  {
    name: '3e B', level: 'Collège', teacher: 'M. Malonga', total: 31,
    students: [
      { name: 'Naomi Mboussi', status: 'présent' },
      { name: 'Steve Tchicaya', status: 'absent' },
    ],
  },
];

const weekDays = ['Lun 21', 'Mar 22', 'Mer 23', 'Jeu 24', 'Ven 25'];
const weekRates = [94.6, 95.1, 93.8, 96.2, 94.0];
const monthRates = [88, 90, 89, 92, 91, 93, 91, 91.3];

const statusOrder: AttendanceStatus[] = ['présent', 'retard', 'justifié', 'absent'];

const atRiskStudents = [
  { name: 'Divine Nkaya', class: 'CM2 B', absences: 5, risk: 'élevé' as const },
  { name: 'Eric Bouity', class: '6e A', absences: 4, risk: 'élevé' as const },
  { name: 'Sarah Loemba', class: '5e B', absences: 3, risk: 'moyen' as const },
  { name: 'Steve Tchicaya', class: '3e B', absences: 6, risk: 'critique' as const },
];

type Toast = { message: string; type: 'success' | 'error' | 'info' } | null;

const quickActions = [
  { label: "Faire l'appel", icon: CalendarCheck, tone: 'blue' as const },
  { label: 'Justifier absence', icon: CheckCircle, tone: 'green' as const },
  { label: 'Absences à risque', icon: XCircle, tone: 'red' as const },
  { label: 'Exporter', icon: Download, tone: 'sky' as const },
];

const statusBadge = (s: AttendanceStatus) => {
  switch (s) {
    case 'présent': return <Badge text="Présent" variant="green" />;
    case 'retard': return <Badge text="En retard" variant="gold" />;
    case 'justifié': return <Badge text="Absence justifiée" variant="blue" />;
    case 'absent': return <Badge text="Absent" variant="red" />;
  }
};

const statusIcon = (s: AttendanceStatus) => {
  switch (s) {
    case 'présent': return <Check size={15} />;
    case 'retard': return <Clock3 size={15} />;
    case 'justifié': return <CheckCircle size={15} />;
    case 'absent': return <X size={15} />;
  }
};

function classRate(c: ClassData) {
  if (!c.students.length) return 0;
  return Math.round((c.students.filter((s) => s.status === 'présent').length / c.students.length) * 100);
}

export default function Presences() {
  const [view, setView] = useState<'aujourd\'hui' | 'semaine'>("aujourd'hui");
  const [activeClass, setActiveClass] = useState(0);
  const [classes, setClasses] = useState(classData);
  const [callInProgress, setCallInProgress] = useState(false);
  const [showJustifierModal, setShowJustifierModal] = useState(false);
  const [showRisqueModal, setShowRisqueModal] = useState(false);
  const [toast, setToast] = useState<Toast>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const currentClass = classes[activeClass] ?? classes[0]!;

  const allStudents = classes.flatMap((c) => c.students);
  const presentCount = allStudents.filter((s) => s.status === 'présent').length;
  const absentCount = allStudents.filter((s) => s.status === 'absent').length;
  const lateCount = allStudents.filter((s) => s.status === 'retard').length;
  const justifiedCount = allStudents.filter((s) => s.status === 'justifié').length;
  const totalRecorded = allStudents.length;
  const rate = totalRecorded > 0 ? ((presentCount / totalRecorded) * 100).toFixed(1) : '0';

  const weekData = useMemo(() => weekDays.map((day, i) => ({ day, rate: weekRates[i] ?? 0 })), []);


  const setStatus = (studentIndex: number, status: AttendanceStatus) => {
    setClasses(classes.map((c, ci) => {
      if (ci !== activeClass) return c;
      return { ...c, students: c.students.map((s, si) => si === studentIndex ? { ...s, status } : s) };
    }));
  };

  const startCall = () => {
    setCallInProgress(true);
  };

  const absentStudents = classes.flatMap((c) =>
    c.students.filter((s) => s.status === 'absent').map((s) => ({ ...s, class: c.name, classIndex: classes.indexOf(c) }))
  );

  const justifyAbsence = (classIdx: number, studentIdx: number) => {
    setClasses(classes.map((c, ci) => {
      if (ci !== classIdx) return c;
      return { ...c, students: c.students.map((s, si) => si === studentIdx ? { ...s, status: 'justifié' as const } : s) };
    }));
    setToast({ message: `Absence justifiée pour ${classes[classIdx]?.students[studentIdx]?.name ?? ''}.`, type: 'success' });
  };

  const handleExport = () => {
    const rows = classes.flatMap((c) => c.students.map((s) => ({ class: c.name, student: s.name, status: s.status })));
    void import('@/lib/export').then(({ exportPDF }) => {
      exportPDF('presences_2026_2027', 'Présences — 2026/2027', 'Présences du jour', [
        { header: 'Classe', accessor: (r: { class: string; student: string; status: string }) => r.class },
        { header: 'Élève', accessor: (r: { class: string; student: string; status: string }) => r.student },
        { header: 'Statut', accessor: (r: { class: string; student: string; status: string }) => r.status },
      ], rows);
    });
    setToast({ message: 'Export PDF généré.', type: 'success' });
  };

  const handleQuickAction = (label: string) => {
    if (label === "Faire l'appel") startCall();
    else if (label === 'Justifier absence') setShowJustifierModal(true);
    else if (label === 'Absences à risque') setShowRisqueModal(true);
    else if (label === 'Exporter') handleExport();
  };

  const classAbsentCount = currentClass.students.filter((s) => s.status === 'absent' || s.status === 'justifié').length;
  const classPresentCount = currentClass.students.filter((s) => s.status === 'présent').length;
  const classLateCount = currentClass.students.filter((s) => s.status === 'retard').length;

  return (
    <>
      <PageHeader
        title="Absences & Présences"
        subtitle="Suivi des absences et retards par classe et par jour — 2026–2027"
        date="Vendredi 26 septembre 2026"
      />

      <div className="dashboard-actions-row">
        <span className="dashboard-actions-label">Actions rapides :</span>
        <div className="dashboard-actions">
          {quickActions.map((a) => {
            const Icon = a.icon;
            return <button className={`dashboard-action action-${a.tone}`} key={a.label} onClick={() => handleQuickAction(a.label)}><Icon size={14} /> {a.label}</button>;
          })}
        </div>
        <span className="sync-status"><i /> Appel fait à 08:12</span>
      </div>

      <section className="dashboard-kpi-grid">
        <StatCard label="Taux de présence" value={rate} unit="%" trendType="positive" trendLabel="+2,1%" subLabel="vs. lundi dernier" icon={CheckCircle} variant="green">
          <Sparkline data={weekRates} color="#059669" />
        </StatCard>
        <StatCard label="Présents aujourd'hui" value={String(presentCount)} unit="" trendType="positive" trendLabel={`${rate}%`} subLabel={`sur ${totalRecorded} enregistrés`} icon={CheckCircle} variant="navy">
          <div className="progress-track"><div style={{ width: `${rate}%` }} /></div>
        </StatCard>
        <StatCard label="Absents" value={String(absentCount)} unit="" trendType="warning" trendLabel="À justifier" subLabel={`dont ${justifiedCount} justifiées`} icon={X} variant="gold" />
        <StatCard label="Retards" value={String(lateCount)} unit="" trendType="warning" trendLabel="À surveiller" subLabel="ce matin" icon={Clock3} variant="purple" />
        <StatCard label="Absences à risque" value="12" unit="" trendType="negative" trendLabel="> 3 jours" subLabel="à convoquer" icon={XCircle} variant="red" />
        <StatCard label="Tendance mensuelle" value="91,3" unit="%" trendType="positive" trendLabel="+1,8%" subLabel="8 dernières semaines" icon={CalendarCheck} variant="blue">
          <Sparkline data={monthRates} color="#2563eb" />
        </StatCard>
      </section>

      <SectionCard
        title="Présences par classe"
        subtitle="Sélectionnez une classe pour faire l'appel ou consulter les présences"
        action={
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            {view === "aujourd'hui" ? (
              <ExportButton
                filename="presences_2026_2027"
                title="Présences — 2026/2027"
                subtitle={`Présences du jour — ${currentClass.name}`}
                sheetName="Présences"
                columns={[
                  { header: 'Classe', accessor: (r: { class: string; student: string; status: string }) => r.class },
                  { header: 'Élève', accessor: (r: { class: string; student: string; status: string }) => r.student },
                  { header: 'Statut', accessor: (r: { class: string; student: string; status: string }) => r.status },
                ]}
                rows={classes.flatMap((c) => c.students.map((s) => ({ class: c.name, student: s.name, status: s.status })))}
              />
            ) : (
              <ExportButton
                filename="presences_2026_2027"
                title="Présences — 2026/2027"
                subtitle="Taux de présence hebdomadaire"
                sheetName="Présences"
                columns={[
                  { header: 'Jour', accessor: (r: { day: string; rate: number }) => r.day },
                  { header: 'Taux (%)', accessor: (r: { day: string; rate: number }) => r.rate },
                ]}
                rows={weekData}
              />
            )}
            <div className="chart-tabs">
              <button className={`chart-tab ${view === "aujourd'hui" ? 'active' : ''}`} onClick={() => setView("aujourd'hui")}>Aujourd'hui</button>
              <button className={`chart-tab ${view === 'semaine' ? 'active' : ''}`} onClick={() => setView('semaine')}>Semaine</button>
            </div>
          </div>
        }
      >
        {view === "aujourd'hui" ? (
          <>
            <div className="class-selector-grid">
              {classes.map((c, i) => {
                const r = classRate(c);
                return (
                  <button
                    key={c.name}
                    className={`class-selector-card ${i === activeClass ? 'class-active' : ''}`}
                    onClick={() => setActiveClass(i)}
                  >
                    <div className="class-selector-top">
                      <strong>{c.name}</strong>
                      <span className={`class-rate-pill ${r >= 90 ? 'rate-green' : r >= 75 ? 'rate-gold' : 'rate-red'}`}>{r}%</span>
                    </div>
                    <div className="class-selector-meta">
                      <span>{c.level}</span>
                      <span>· {c.teacher}</span>
                    </div>
                    <div className="class-selector-stats">
                      <span className="cs-present"><Check size={12} /> {c.students.filter((s) => s.status === 'présent').length}</span>
                      <span className="cs-absent"><X size={12} /> {c.students.filter((s) => s.status === 'absent').length}</span>
                      <span className="cs-late"><Clock3 size={12} /> {c.students.filter((s) => s.status === 'retard').length}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="class-attendance-detail">
              <div className="class-detail-header">
                <div>
                  <h3>{currentClass.name} — {currentClass.teacher}</h3>
                  <span>{currentClass.students.length} élèves · {classPresentCount} présents · {classLateCount} retards · {classAbsentCount} absents</span>
                </div>
                {callInProgress && <Badge text="Appel en cours" variant="green" />}
              </div>

              {callInProgress && (
                <div className="call-legend">
                  {statusOrder.map((s) => (
                    <span key={s} className="call-legend-item">
                      <span className={`call-legend-dot call-dot-${s}`}>{statusIcon(s)}</span>
                      {s === 'présent' ? 'Présent' : s === 'retard' ? 'Retard' : s === 'justifié' ? 'Justifié' : 'Absent'}
                    </span>
                  ))}
                </div>
              )}

              <div className="data-table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Élève</th>
                      <th>Statut</th>
                      {callInProgress && <th>Marquer</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {currentClass.students.map((s, i) => (
                      <tr key={i}>
                        <td>
                          <div className="cell-student">
                            <div className="cell-avatar">{s.name.charAt(0)}</div>
                            <div><strong>{s.name}</strong></div>
                          </div>
                        </td>
                        <td>{statusBadge(s.status)}</td>
                        {callInProgress && (
                          <td>
                            <div className="call-actions">
                              {statusOrder.map((st) => (
                                <button
                                  key={st}
                                  className={`call-btn call-btn-${st} ${s.status === st ? 'call-btn-active' : ''}`}
                                  onClick={() => setStatus(i, st)}
                                  aria-label={st}
                                >
                                  {statusIcon(st)}
                                </button>
                              ))}
                            </div>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {callInProgress && (
                <div className="call-footer">
                  <button className="dashboard-action" onClick={() => setCallInProgress(false)}>Terminer l'appel</button>
                  <span className="call-summary">
                    {classPresentCount} présents · {classLateCount} retards · {classAbsentCount} absents sur {currentClass.students.length}
                  </span>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="week-presence-grid">
            {weekData.map((d) => (
              <div className="week-presence-card" key={d.day}>
                <strong>{d.day}</strong>
                <div className="week-presence-ring">
                  <svg viewBox="0 0 80 80" width="80" height="80">
                    <circle cx="40" cy="40" r="32" fill="none" stroke="#f3f4f6" strokeWidth="7" />
                    <circle
                      cx="40" cy="40" r="32" fill="none" stroke={d.rate >= 95 ? '#059669' : d.rate >= 90 ? '#d97706' : '#dc2626'}
                      strokeWidth="7" strokeLinecap="round"
                      strokeDasharray={`${(d.rate / 100) * 201} 201`}
                      transform="rotate(-90 40 40)"
                    />
                    <text x="40" y="44" textAnchor="middle" fontSize="16" fontWeight="800" fill="#111827" fontFamily="Plus Jakarta Sans, sans-serif">{d.rate}%</text>
                  </svg>
                </div>
                <span>{d.rate >= 95 ? 'Excellent' : d.rate >= 90 ? 'Correct' : 'À surveiller'}</span>
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      <Modal
        open={showJustifierModal}
        onClose={() => setShowJustifierModal(false)}
        title="Justifier une absence"
        subtitle={`${absentStudents.length} élève(s) absent(s) aujourd'hui`}
        width={520}
        footer={<button className="modal-btn modal-btn-secondary" onClick={() => setShowJustifierModal(false)}>Fermer</button>}
      >
        {absentStudents.length ? (
          <div className="modal-list">
            {absentStudents.map((s, i) => (
              <div className="modal-list-item" key={i}>
                <div className="modal-list-icon" style={{ background: 'rgba(220,38,38,.1)', color: '#dc2626' }}><X size={18} /></div>
                <div style={{ flex: 1 }}>
                  <strong>{s.name}</strong>
                  <span>{s.class}</span>
                </div>
                <button className="modal-btn modal-btn-primary" onClick={() => justifyAbsence(s.classIndex, (classes[s.classIndex]?.students ?? []).findIndex((st) => st.name === s.name))}>
                  <CheckCircle size={15} /> Justifier
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">Aucune absence à justifier.</div>
        )}
      </Modal>

      <Modal
        open={showRisqueModal}
        onClose={() => setShowRisqueModal(false)}
        title="Absences à risque"
        subtitle="Élèves avec un nombre d'absences préoccupant"
        width={560}
        footer={<button className="modal-btn modal-btn-secondary" onClick={() => setShowRisqueModal(false)}>Fermer</button>}
      >
        <div className="modal-list">
          {atRiskStudents.map((s, i) => (
            <div className="modal-list-item" key={i}>
              <div className="modal-list-icon" style={{ background: s.risk === 'critique' ? 'rgba(220,38,38,.15)' : 'rgba(217,119,6,.12)', color: s.risk === 'critique' ? '#dc2626' : '#d97706' }}>
                <XCircle size={18} />
              </div>
              <div style={{ flex: 1 }}>
                <strong>{s.name}</strong>
                <span>{s.class} · {s.absences} absences</span>
              </div>
              <Badge text={s.risk} variant={s.risk === 'critique' ? 'red' : s.risk === 'élevé' ? 'red' : 'gold'} />
            </div>
          ))}
        </div>
      </Modal>

      {toast && (
        <div className={`toast toast-${toast.type}`}>
          {toast.type === 'success' && <CheckCircle size={18} />}
          {toast.type === 'error' && <X size={18} />}
          {toast.type === 'info' && <CalendarCheck size={18} />}
          {toast.message}
        </div>
      )}
    </>
  );
}
