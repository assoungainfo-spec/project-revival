import { useEffect, useState } from 'react';
import {
  BookOpen,
  CheckCircle,
  Download,
  GraduationCap,
  Layers,
  Pencil,
  Plus,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { Modal, PageHeader, StatCard, SectionCard, Badge, Sparkline } from '@/csrt/components/shared';

import { ExportButton } from '@/csrt/components/ExportButton';

type ClassInfo = {
  id: string;
  name: string;
  level: string;
  students: number;
  teacher: string;
  room: string;
  subjects: number;
};

type Subject = {
  id: string;
  name: string;
  classes: number;
  teacher: string;
  coeff: number;
};

type Toast = { message: string; type: 'success' | 'error' | 'info' } | null;

const initialClasses: ClassInfo[] = [
  { id: 'C1', name: 'CM2 B', level: 'Primaire', students: 32, teacher: 'Mme Okouo', room: 'Salle 12', subjects: 8 },
  { id: 'C2', name: 'CM1 A', level: 'Primaire', students: 28, teacher: 'M. Malonga', room: 'Salle 11', subjects: 8 },
  { id: 'C3', name: '6e A', level: 'Collège', students: 35, teacher: 'Mme Bockia', room: 'Salle 21', subjects: 10 },
  { id: 'C4', name: '6e B', level: 'Collège', students: 30, teacher: 'M. Ngoma', room: 'Salle 22', subjects: 10 },
  { id: 'C5', name: '5e A', level: 'Collège', students: 33, teacher: 'Mme Loemba', room: 'Salle 23', subjects: 10 },
  { id: 'C6', name: '5e B', level: 'Collège', students: 31, teacher: 'M. Bouity', room: 'Salle 24', subjects: 10 },
  { id: 'C7', name: '4e A', level: 'Collège', students: 29, teacher: 'Mme Nkaya', room: 'Salle 25', subjects: 11 },
  { id: 'C8', name: '3e A', level: 'Collège', students: 27, teacher: 'M. Bouissa', room: 'Salle 31', subjects: 12 },
];

const initialSubjects: Subject[] = [
  { id: 'S1', name: 'Mathématiques', classes: 8, teacher: 'M. Malonga', coeff: 4 },
  { id: 'S2', name: 'Français', classes: 8, teacher: 'Mme Okouo', coeff: 4 },
  { id: 'S3', name: 'Histoire-Géo', classes: 6, teacher: 'M. Bouity', coeff: 2 },
  { id: 'S4', name: 'Sciences (SVT)', classes: 6, teacher: 'Mme Bockia', coeff: 2 },
  { id: 'S5', name: 'Anglais', classes: 8, teacher: 'M. Ngoma', coeff: 2 },
  { id: 'S6', name: 'EPS', classes: 8, teacher: 'M. Bouissa', coeff: 1 },
  { id: 'S7', name: 'Informatique', classes: 4, teacher: 'M. Loemba', coeff: 1 },
];

const levelFilters = ['Toutes', 'Maternelle', 'Primaire', 'Collège', 'Lycée'];
const levelOptions = ['Maternelle', 'Primaire', 'Collège', 'Lycée'];

const emptyClassForm = { name: '', level: 'Primaire', students: 0, teacher: '', room: '' };
const emptySubjectForm = { name: '', teacher: '', coeff: 1 };
const emptyAssignForm = { classId: '', subjectId: '', teacher: '' };

export default function Classes() {
  const [filter, setFilter] = useState('Toutes');
  const [classes, setClasses] = useState<ClassInfo[]>(initialClasses);
  const [subjects, setSubjects] = useState<Subject[]>(initialSubjects);

  const [classModalOpen, setClassModalOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<ClassInfo | null>(null);
  const [classForm, setClassForm] = useState(emptyClassForm);

  const [subjectModalOpen, setSubjectModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [subjectForm, setSubjectForm] = useState(emptySubjectForm);

  const [showAssignProfModal, setShowAssignProfModal] = useState(false);
  const [assignForm, setAssignForm] = useState(emptyAssignForm);

  const [toast, setToast] = useState<Toast>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const filteredClasses = filter === 'Toutes' ? classes : classes.filter((c) => c.level === filter);
  const totalStudents = classes.reduce((s, c) => s + c.students, 0);

  const openNewClass = () => {
    setEditingClass(null);
    setClassForm(emptyClassForm);
    setClassModalOpen(true);
  };

  const openEditClass = (c: ClassInfo) => {
    setEditingClass(c);
    setClassForm({ name: c.name, level: c.level, students: c.students, teacher: c.teacher, room: c.room });
    setClassModalOpen(true);
  };

  const saveClass = (e?: React.FormEvent | React.MouseEvent) => {
    e?.preventDefault();
    if (!classForm.name.trim()) return;
    if (editingClass) {
      setClasses(classes.map((c) => c.id === editingClass.id ? { ...c, ...classForm } : c));
    } else {
      setClasses([...classes, { id: `C${classes.length + 1}`, ...classForm, subjects: 0 }]);
    }
    setClassModalOpen(false);
  };

  const deleteClass = (id: string) => {
    setClasses(classes.filter((c) => c.id !== id));
  };

  const openNewSubject = () => {
    setEditingSubject(null);
    setSubjectForm(emptySubjectForm);
    setSubjectModalOpen(true);
  };

  const openEditSubject = (s: Subject) => {
    setEditingSubject(s);
    setSubjectForm({ name: s.name, teacher: s.teacher, coeff: s.coeff });
    setSubjectModalOpen(true);
  };

  const saveSubject = (e?: React.FormEvent | React.MouseEvent) => {
    e?.preventDefault();
    if (!subjectForm.name.trim()) return;
    if (editingSubject) {
      setSubjects(subjects.map((s) => s.id === editingSubject.id ? { ...s, ...subjectForm } : s));
    } else {
      setSubjects([...subjects, { id: `S${subjects.length + 1}`, classes: 0, ...subjectForm }]);
    }
    setSubjectModalOpen(false);
  };

  const deleteSubject = (id: string) => {
    setSubjects(subjects.filter((s) => s.id !== id));
  };

  const handleExport = () => {
    void import('@/lib/export').then(({ exportPDF }) => {
      exportPDF('classes_2026_2027', 'Classes — Année 2026/2027', 'Liste des classes et effectifs', [
        { header: 'Classe', accessor: (c: ClassInfo) => c.name },
        { header: 'Niveau', accessor: (c: ClassInfo) => c.level },
        { header: 'Effectif', accessor: (c: ClassInfo) => c.students },
        { header: 'Enseignant', accessor: (c: ClassInfo) => c.teacher },
        { header: 'Salle', accessor: (c: ClassInfo) => c.room },
      ], filteredClasses);
    });
    setToast({ message: 'Export PDF généré.', type: 'success' });
  };

  const handleAssignProf = (e?: React.FormEvent | React.MouseEvent) => {
    e?.preventDefault();
    if (!assignForm.classId || !assignForm.subjectId) {
      setToast({ message: 'Veuillez sélectionner une classe et une matière.', type: 'error' });
      return;
    }
    const cls = classes.find((c) => c.id === assignForm.classId);
    const subj = subjects.find((s) => s.id === assignForm.subjectId);
    const teacherName = assignForm.teacher.trim() || '—';
    setToast({
      message: `${teacherName} assigné(e) à ${cls?.name ?? ''} — ${subj?.name ?? ''}.`,
      type: 'success',
    });
    setAssignForm(emptyAssignForm);
    setShowAssignProfModal(false);
  };

  return (
    <>
      <PageHeader
        title="Classes & Matières"
        subtitle="Organisation pédagogique, classes, matières et coefficients — 2026–2027"
        date="Vendredi 26 septembre 2026"
      />

      <div className="dashboard-actions-row">
        <span className="dashboard-actions-label">Actions rapides :</span>
        <div className="dashboard-actions">
          <button className="dashboard-action action-blue" onClick={openNewClass}><Plus size={14} /> Nouvelle classe</button>
          <button className="dashboard-action action-green" onClick={openNewSubject}><BookOpen size={14} /> Nouvelle matière</button>
          <button className="dashboard-action action-gold" onClick={() => setShowAssignProfModal(true)}><GraduationCap size={14} /> Assigner prof</button>
          <button className="dashboard-action action-sky" onClick={handleExport}><Download size={14} /> Exporter</button>
        </div>
        <span className="sync-status"><i /> {classes.length} classes · {subjects.length} matières</span>
      </div>

      <section className="dashboard-kpi-grid">
        <StatCard label="Classes actives" value={String(classes.length)} unit="" trendType="positive" trendLabel="+1" subLabel="niveau primaire + collège" icon={Layers} variant="navy">
          <Sparkline data={[5, 6, 6, 7, 7, 8, 8, 8]} color="#0d2342" />
        </StatCard>
        <StatCard label="Élèves répartis" value={String(totalStudents)} unit="" trendType="positive" trendLabel="+54" subLabel="toutes classes" icon={Users} variant="green">
          <Sparkline data={[180, 195, 210, 220, 228, 235, 242, 245]} color="#059669" />
        </StatCard>
        <StatCard label="Matières enseignées" value={String(subjects.length)} unit="" subLabel="coefficients définis" icon={BookOpen} variant="blue" />
        <StatCard label="Enseignants actifs" value="12" unit="" trendType="positive" trendLabel="+2" subLabel="ce trimestre" icon={GraduationCap} variant="gold">
          <div className="progress-track"><div style={{ width: '80%' }} /></div>
        </StatCard>
        <StatCard label="Moyenne / classe" value={String(Math.round(totalStudents / classes.length))} unit="élèves" subLabel="taille moyenne" icon={Users} variant="purple" />
        <StatCard label="Salles utilisées" value={String(classes.length)} unit="/ 12" trendType="warning" trendLabel={`${12 - classes.length} dispo`} subLabel="capacité restante" icon={Layers} variant="red" />
      </section>

      <SectionCard title="Liste des classes" subtitle="Effectifs et enseignants principaux — cliquez sur modifier pour éditer" action={
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <ExportButton
            filename="classes_2026_2027"
            title="Classes — Année 2026/2027"
            subtitle="Liste des classes et effectifs"
            sheetName="Classes"
            columns={[
              { header: 'Classe', accessor: (c) => c.name },
              { header: 'Niveau', accessor: (c) => c.level },
              { header: 'Effectif', accessor: (c) => c.students },
              { header: 'Enseignant principal', accessor: (c) => c.teacher },
              { header: 'Salle', accessor: (c) => c.room },
              { header: 'Nb matières', accessor: (c) => c.subjects },
            ]}
            rows={filteredClasses}
          />
          <button className="text-button" onClick={openNewClass}><Plus size={14} /> Ajouter <span>↗</span></button>
        </div>
      }>
        <div className="filter-chips">
          {levelFilters.map((f) => (
            <button key={f} className={`filter-chip ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>{f}</button>
          ))}
        </div>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Classe</th>
                <th>Niveau</th>
                <th>Effectif</th>
                <th>Enseignant principal</th>
                <th>Salle</th>
                <th>Matières</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredClasses.map((c) => (
                <tr key={c.id}>
                  <td>
                    <div className="cell-student">
                      <div className="cell-avatar">{c.name.charAt(0)}</div>
                      <div><strong>{c.name}</strong></div>
                    </div>
                  </td>
                  <td><Badge text={c.level} variant={c.level === 'Primaire' ? 'blue' : 'green'} /></td>
                  <td><strong>{c.students}</strong> élèves{c.students > 1 ? 's' : ''}</td>
                  <td>{c.teacher}</td>
                  <td><span className="cell-class">{c.room}</span></td>
                  <td><Badge text={`${c.subjects} matières`} variant="gold" /></td>
                  <td>
                    <div className="row-actions">
                      <button className="action-btn" aria-label="Modifier" onClick={() => openEditClass(c)}><Pencil size={15} /></button>
                      <button className="action-btn reject" aria-label="Supprimer" onClick={() => deleteClass(c.id)}><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      <SectionCard title="Matières & coefficients" subtitle="Programme pédagogique — cliquez sur modifier pour éditer" action={
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <ExportButton
            filename="matieres_2026_2027"
            title="Matières & coefficients — 2026/2027"
            subtitle="Programme pédagogique"
            sheetName="Matières"
            columns={[
              { header: 'Matière', accessor: (s) => s.name },
              { header: 'Classes concernées', accessor: (s) => s.classes },
              { header: 'Enseignant', accessor: (s) => s.teacher },
              { header: 'Coefficient', accessor: (s) => s.coeff },
            ]}
            rows={subjects}
          />
          <button className="text-button" onClick={openNewSubject}><Plus size={14} /> Ajouter <span>↗</span></button>
        </div>
      }>
        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Matière</th>
                <th>Classes concernées</th>
                <th>Enseignant</th>
                <th>Coefficient</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {subjects.map((s) => (
                <tr key={s.id}>
                  <td>
                    <div className="cell-student">
                      <div className="cell-avatar"><BookOpen size={14} /></div>
                      <div><strong>{s.name}</strong></div>
                    </div>
                  </td>
                  <td>{s.classes} classe{s.classes > 1 ? 's' : ''}</td>
                  <td>{s.teacher}</td>
                  <td><Badge text={`Coef. ${s.coeff}`} variant={s.coeff >= 4 ? 'red' : s.coeff >= 2 ? 'blue' : 'gray'} /></td>
                  <td>
                    <div className="row-actions">
                      <button className="action-btn" aria-label="Modifier" onClick={() => openEditSubject(s)}><Pencil size={15} /></button>
                      <button className="action-btn reject" aria-label="Supprimer" onClick={() => deleteSubject(s.id)}><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* Class modal */}
      {classModalOpen && (
        <div className="modal-overlay" role="presentation" onClick={(e) => { if (e.target === e.currentTarget) setClassModalOpen(false); }}>
          <div className="modal-card" style={{ maxWidth: '480px' }}>
            <div className="modal-header">
              <div>
                <h3>{editingClass ? 'Modifier la classe' : 'Nouvelle classe'}</h3>
                <p>{editingClass ? editingClass.name : 'Créez une nouvelle classe'}</p>
              </div>
              <button className="modal-close" onClick={() => setClassModalOpen(false)} aria-label="Fermer"><X size={18} /></button>
            </div>
            <div className="modal-body">
              <form className="settings-form" onSubmit={saveClass}>
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="csrt-classes-347" className="form-label">Nom de la classe *</label>
                    <input id="csrt-classes-347" className="form-input" value={classForm.name} onChange={(e) => setClassForm({ ...classForm, name: e.target.value })} placeholder="Ex: 4e B" autoFocus />
                  </div>
                  <div className="form-group">
                    <label htmlFor="csrt-classes-351" className="form-label">Niveau</label>
                    <select id="csrt-classes-351" className="form-select" value={classForm.level} onChange={(e) => setClassForm({ ...classForm, level: e.target.value })}>
                      {levelOptions.map((l) => <option key={l} value={l}>{l}</option>)}
                    </select>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="csrt-classes-359" className="form-label">Effectif</label>
                    <input id="csrt-classes-359" className="form-input" type="number" min={0} value={classForm.students} onChange={(e) => setClassForm({ ...classForm, students: parseInt(e.target.value) || 0 })} placeholder="Ex: 32" />
                  </div>
                  <div className="form-group">
                    <label htmlFor="csrt-classes-363" className="form-label">Salle</label>
                    <input id="csrt-classes-363" className="form-input" value={classForm.room} onChange={(e) => setClassForm({ ...classForm, room: e.target.value })} placeholder="Ex: Salle 26" />
                  </div>
                </div>
                <div className="form-group">
                  <label htmlFor="csrt-classes-368" className="form-label">Enseignant principal</label>
                  <input id="csrt-classes-368" className="form-input" value={classForm.teacher} onChange={(e) => setClassForm({ ...classForm, teacher: e.target.value })} placeholder="Ex: Mme Bockia" />
                </div>
              </form>
            </div>
            <div className="modal-footer">
              <button className="dashboard-action" onClick={() => setClassModalOpen(false)}>Annuler</button>
              <button className="send-button" onClick={saveClass} disabled={!classForm.name.trim()}><CheckCircle size={16} /> {editingClass ? 'Enregistrer' : 'Créer'}</button>
            </div>
          </div>
        </div>
      )}

      {/* Subject modal */}
      {subjectModalOpen && (
        <div className="modal-overlay" role="presentation" onClick={(e) => { if (e.target === e.currentTarget) setSubjectModalOpen(false); }}>
          <div className="modal-card" style={{ maxWidth: '440px' }}>
            <div className="modal-header">
              <div>
                <h3>{editingSubject ? 'Modifier la matière' : 'Nouvelle matière'}</h3>
                <p>{editingSubject ? editingSubject.name : 'Ajoutez une matière au programme'}</p>
              </div>
              <button className="modal-close" onClick={() => setSubjectModalOpen(false)} aria-label="Fermer"><X size={18} /></button>
            </div>
            <div className="modal-body">
              <form className="settings-form" onSubmit={saveSubject}>
                <div className="form-group">
                  <label htmlFor="csrt-classes-395" className="form-label">Nom de la matière *</label>
                  <input id="csrt-classes-395" className="form-input" value={subjectForm.name} onChange={(e) => setSubjectForm({ ...subjectForm, name: e.target.value })} placeholder="Ex: Physique-Chimie" autoFocus />
                </div>
                <div className="form-group">
                  <label htmlFor="csrt-classes-399" className="form-label">Enseignant</label>
                  <input id="csrt-classes-399" className="form-input" value={subjectForm.teacher} onChange={(e) => setSubjectForm({ ...subjectForm, teacher: e.target.value })} placeholder="Ex: M. Loemba" />
                </div>
                <div className="form-group">
                  <label htmlFor="csrt-classes-403" className="form-label">Coefficient</label>
                  <input id="csrt-classes-403" className="form-input" type="number" min={1} max={10} value={subjectForm.coeff} onChange={(e) => setSubjectForm({ ...subjectForm, coeff: parseInt(e.target.value) || 1 })} placeholder="Ex: 3" />
                </div>
              </form>
            </div>
            <div className="modal-footer">
              <button className="dashboard-action" onClick={() => setSubjectModalOpen(false)}>Annuler</button>
              <button className="send-button" onClick={saveSubject} disabled={!subjectForm.name.trim()}><CheckCircle size={16} /> {editingSubject ? 'Enregistrer' : 'Créer'}</button>
            </div>
          </div>
        </div>
      )}

      {/* Assign prof modal */}
      <Modal
        open={showAssignProfModal}
        onClose={() => setShowAssignProfModal(false)}
        title="Assigner un enseignant"
        subtitle="Associez un professeur à une classe et une matière"
        width={520}
        footer={
          <>
            <button className="dashboard-action" onClick={() => setShowAssignProfModal(false)}>Annuler</button>
            <button className="send-button" onClick={handleAssignProf} disabled={!assignForm.classId || !assignForm.subjectId}>
              <CheckCircle size={16} /> Assigner
            </button>
          </>
        }
      >
        <form className="settings-form" onSubmit={handleAssignProf}>
          <div className="modal-form-grid">
            <div className="modal-field">
              <label htmlFor="csrt-classes-435" className="form-label">Classe *</label>
              <select id="csrt-classes-435"
                className="form-select"
                value={assignForm.classId}
                onChange={(e) => setAssignForm({ ...assignForm, classId: e.target.value })}
                autoFocus
              >
                <option value="">— Sélectionner —</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>{c.name} ({c.level})</option>
                ))}
              </select>
            </div>
            <div className="modal-field">
              <label htmlFor="csrt-classes-449" className="form-label">Matière *</label>
              <select id="csrt-classes-449"
                className="form-select"
                value={assignForm.subjectId}
                onChange={(e) => setAssignForm({ ...assignForm, subjectId: e.target.value })}
              >
                <option value="">— Sélectionner —</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
            <div className="modal-field full">
              <label htmlFor="csrt-classes-462" className="form-label">Nom de l'enseignant</label>
              <input id="csrt-classes-462"
                className="form-input"
                value={assignForm.teacher}
                onChange={(e) => setAssignForm({ ...assignForm, teacher: e.target.value })}
                placeholder="Ex: Mme Bockia"
              />
            </div>
          </div>
        </form>
      </Modal>

      {/* Toast */}
      {toast && (
        <div className={`toast toast-${toast.type}`}>
          {toast.type === 'success' && <CheckCircle size={18} />}
          {toast.type === 'error' && <X size={18} />}
          {toast.type === 'info' && <GraduationCap size={18} />}
          {toast.message}
        </div>
      )}
    </>
  );
}
