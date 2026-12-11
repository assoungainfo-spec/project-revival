import { useEffect, useState } from 'react';
import {
  CalendarDays,
  CheckCircle,
  Clock3,
  Download,
  Grid3x3,
  Plus,
  Printer,
  Users,
  X,
} from 'lucide-react';
import { PageHeader, StatCard, SectionCard, Sparkline, Modal } from '@/csrt/components/shared';

type Slot = {
  time: string;
  subject: string;
  teacher: string;
  room: string;
  color: string;
};

const days = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi'];

const schedules: Record<string, Slot[]> = {
  'Lundi': [
    { time: '08:00', subject: 'Mathématiques', teacher: 'M. Malonga', room: 'Salle 12', color: 'blue' },
    { time: '10:00', subject: 'Français', teacher: 'Mme Okouo', room: 'Salle 12', color: 'green' },
    { time: '12:00', subject: 'Pause déjeuner', teacher: '—', room: 'Cantine', color: 'gray' },
    { time: '14:00', subject: 'Histoire-Géo', teacher: 'M. Bouity', room: 'Salle 12', color: 'gold' },
    { time: '16:00', subject: 'EPS', teacher: 'M. Bouissa', room: 'Terrain', color: 'purple' },
  ],
  'Mardi': [
    { time: '08:00', subject: 'Sciences (SVT)', teacher: 'Mme Bockia', room: 'Labo 1', color: 'green' },
    { time: '10:00', subject: 'Anglais', teacher: 'M. Ngoma', room: 'Salle 12', color: 'blue' },
    { time: '12:00', subject: 'Pause déjeuner', teacher: '—', room: 'Cantine', color: 'gray' },
    { time: '14:00', subject: 'Mathématiques', teacher: 'M. Malonga', room: 'Salle 12', color: 'blue' },
    { time: '16:00', subject: 'Informatique', teacher: 'M. Loemba', room: 'Salle info', color: 'gold' },
  ],
  'Mercredi': [
    { time: '08:00', subject: 'Français', teacher: 'Mme Okouo', room: 'Salle 12', color: 'green' },
    { time: '10:00', subject: 'Mathématiques', teacher: 'M. Malonga', room: 'Salle 12', color: 'blue' },
    { time: '12:00', subject: 'Pause déjeuner', teacher: '—', room: 'Cantine', color: 'gray' },
    { time: '14:00', subject: 'Anglais', teacher: 'M. Ngoma', room: 'Salle 12', color: 'blue' },
    { time: '16:00', subject: 'Arts plastiques', teacher: 'Mme Nkaya', room: 'Atelier', color: 'purple' },
  ],
  'Jeudi': [
    { time: '08:00', subject: 'Histoire-Géo', teacher: 'M. Bouity', room: 'Salle 12', color: 'gold' },
    { time: '10:00', subject: 'Sciences (SVT)', teacher: 'Mme Bockia', room: 'Labo 1', color: 'green' },
    { time: '12:00', subject: 'Pause déjeuner', teacher: '—', room: 'Cantine', color: 'gray' },
    { time: '14:00', subject: 'Français', teacher: 'Mme Okouo', room: 'Salle 12', color: 'green' },
    { time: '16:00', subject: 'EPS', teacher: 'M. Bouissa', room: 'Terrain', color: 'purple' },
  ],
  'Vendredi': [
    { time: '08:00', subject: 'Mathématiques', teacher: 'M. Malonga', room: 'Salle 12', color: 'blue' },
    { time: '10:00', subject: 'Informatique', teacher: 'M. Loemba', room: 'Salle info', color: 'gold' },
    { time: '12:00', subject: 'Pause déjeuner', teacher: '—', room: 'Cantine', color: 'gray' },
    { time: '14:00', subject: 'Sciences (SVT)', teacher: 'Mme Bockia', room: 'Labo 1', color: 'green' },
    { time: '16:00', subject: 'Anglais', teacher: 'M. Ngoma', room: 'Salle 12', color: 'blue' },
  ],
};

const classFilters = ['CM2 B', 'CM1 A', '6e A', '6e B', '5e A', '5e B', '4e A', '3e A'];

type Toast = { message: string; type: 'success' | 'error' | 'info' } | null;

const quickActions = [
  { label: 'Nouvel emploi', icon: Plus, tone: 'blue' as const },
  { label: 'Imprimer', icon: Printer, tone: 'green' as const },
  { label: 'Conflits horaires', icon: Clock3, tone: 'red' as const },
  { label: 'Exporter', icon: Download, tone: 'sky' as const },
];

export default function EmploiDuTemps() {
  const [activeDay, setActiveDay] = useState('Lundi');
  const [activeClass, setActiveClass] = useState('CM2 B');
  const [showNouvelEmploiModal, setShowNouvelEmploiModal] = useState(false);
  const [showConflitsModal, setShowConflitsModal] = useState(false);
  const [toast, setToast] = useState<Toast>(null);
  const [emploiForm, setEmploiForm] = useState({ className: 'CM2 B', day: 'Lundi', time: '', subject: '', teacher: '', room: '' });

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const daySlots = schedules[activeDay] ?? [];

  const handleExport = () => {
    const rows = days.flatMap((day) =>
      (schedules[day] ?? []).map((slot) => ({ day, time: slot.time, subject: slot.subject, teacher: slot.teacher, room: slot.room }))
    );
    void import('@/lib/export').then(({ exportPDF }) => {
      exportPDF('emploi_du_temps_2026_2027', 'Emploi du temps — 2026/2027', `Classe: ${activeClass}`, [
        { header: 'Jour', accessor: (r: { day: string; time: string; subject: string; teacher: string; room: string }) => r.day },
        { header: 'Heure', accessor: (r: { day: string; time: string; subject: string; teacher: string; room: string }) => r.time },
        { header: 'Matière', accessor: (r: { day: string; time: string; subject: string; teacher: string; room: string }) => r.subject },
        { header: 'Enseignant', accessor: (r: { day: string; time: string; subject: string; teacher: string; room: string }) => r.teacher },
        { header: 'Salle', accessor: (r: { day: string; time: string; subject: string; teacher: string; room: string }) => r.room },
      ], rows);
    });
    setToast({ message: 'Export PDF généré.', type: 'success' });
  };

  const handleQuickAction = (label: string) => {
    if (label === 'Nouvel emploi') setShowNouvelEmploiModal(true);
    else if (label === 'Imprimer') window.print();
    else if (label === 'Conflits horaires') setShowConflitsModal(true);
    else if (label === 'Exporter') handleExport();
  };

  const handleCreateSlot = () => {
    if (!emploiForm.subject.trim() || !emploiForm.time.trim()) {
      setToast({ message: 'Veuillez renseigner l\'heure et la matière.', type: 'error' });
      return;
    }
    setShowNouvelEmploiModal(false);
    setToast({ message: `Créneau ajouté: ${emploiForm.subject} — ${emploiForm.day} ${emploiForm.time}.`, type: 'success' });
    setEmploiForm({ className: 'CM2 B', day: 'Lundi', time: '', subject: '', teacher: '', room: '' });
  };

  return (
    <>
      <PageHeader
        title="Emplois du temps"
        subtitle="Planning hebdomadaire des cours par classe — 2026–2027"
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
        <span className="sync-status"><i /> Classe : {activeClass}</span>
      </div>

      <section className="dashboard-kpi-grid">
        <StatCard label="Heures / semaine" value="30" unit="h" trendType="positive" trendLabel="+2h" subLabel="par classe" icon={Clock3} variant="navy">
          <Sparkline data={[24, 26, 27, 28, 28, 29, 30, 30]} color="#0d2342" />
        </StatCard>
        <StatCard label="Cours planifiés" value="150" unit="" trendType="positive" trendLabel="8 classes" subLabel="cette semaine" icon={Grid3x3} variant="green" />
        <StatCard label="Salles occupées" value="8" unit="/ 12" trendType="warning" trendLabel="4 dispo" subLabel="taux 67%" icon={CalendarDays} variant="gold">
          <div className="progress-track"><div style={{ width: '67%' }} /></div>
        </StatCard>
        <StatCard label="Conflits détectés" value="0" unit="" trendType="positive" trendLabel="Aucun" subLabel="planning validé" icon={Clock3} variant="blue" />
        <StatCard label="Enseignants planifiés" value="12" unit="" subLabel="sur 12 actifs" icon={Users} variant="purple" />
        <StatCard label="Taux d'occupation" value="75" unit="%" trendType="positive" trendLabel="+5%" subLabel="vs. semaine dernière" icon={Grid3x3} variant="red">
          <div className="progress-track"><div style={{ width: '75%' }} /></div>
        </StatCard>
      </section>

      <SectionCard title={`Emploi du temps — ${activeClass}`} subtitle="Semaine du 21 au 25 septembre 2026" action={
        <div className="filter-chips">
          {classFilters.map((c) => (
            <button key={c} className={`filter-chip ${activeClass === c ? 'active' : ''}`} onClick={() => setActiveClass(c)}>{c}</button>
          ))}
        </div>
      }>
        <div className="menu-tabs">
          {days.map((d) => (
            <button key={d} className={`menu-tab ${d === activeDay ? 'active' : ''}`} onClick={() => setActiveDay(d)}>{d}</button>
          ))}
        </div>

        <div className="schedule-grid">
          {daySlots.map((slot, i) => (
            <div className={`schedule-slot slot-${slot.color}`} key={i}>
              <div className="schedule-time">{slot.time}</div>
              <div className="schedule-body">
                <strong>{slot.subject}</strong>
                <span>{slot.teacher} · {slot.room}</span>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="Vue synthétique" subtitle="Aperçu des 5 jours">
        <div className="schedule-overview">
          {days.map((day) => (
            <div className="schedule-overview-col" key={day}>
              <strong>{day}</strong>
              {(schedules[day] ?? []).filter((s) => s.subject !== 'Pause déjeuner').map((slot, i) => (
                <div className={`schedule-mini-slot slot-${slot.color}`} key={i}>
                  <span className="schedule-mini-time">{slot.time}</span>
                  <span className="schedule-mini-subject">{slot.subject}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </SectionCard>

      <Modal
        open={showNouvelEmploiModal}
        onClose={() => setShowNouvelEmploiModal(false)}
        title="Nouveau créneau"
        subtitle="Ajouter un cours à l'emploi du temps"
        footer={
          <>
            <button className="modal-btn modal-btn-secondary" onClick={() => setShowNouvelEmploiModal(false)}>Annuler</button>
            <button className="modal-btn modal-btn-primary" onClick={handleCreateSlot}><Plus size={15} /> Créer le créneau</button>
          </>
        }
      >
        <div className="modal-form-grid">
          <div className="modal-field">
            <label htmlFor="csrt-emploidutemps-214">Classe</label>
            <select id="csrt-emploidutemps-214" value={emploiForm.className} onChange={(e) => setEmploiForm({ ...emploiForm, className: e.target.value })}>
              {classFilters.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="modal-field">
            <label htmlFor="csrt-emploidutemps-220">Jour</label>
            <select id="csrt-emploidutemps-220" value={emploiForm.day} onChange={(e) => setEmploiForm({ ...emploiForm, day: e.target.value })}>
              {days.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div className="modal-field">
            <label htmlFor="csrt-emploidutemps-226">Heure</label>
            <input id="csrt-emploidutemps-226" type="text" value={emploiForm.time} onChange={(e) => setEmploiForm({ ...emploiForm, time: e.target.value })} placeholder="ex: 08:00" />
          </div>
          <div className="modal-field">
            <label htmlFor="csrt-emploidutemps-230">Salle</label>
            <input id="csrt-emploidutemps-230" type="text" value={emploiForm.room} onChange={(e) => setEmploiForm({ ...emploiForm, room: e.target.value })} placeholder="ex: Salle 12" />
          </div>
          <div className="modal-field full">
            <label htmlFor="csrt-emploidutemps-234">Matière</label>
            <input id="csrt-emploidutemps-234" type="text" value={emploiForm.subject} onChange={(e) => setEmploiForm({ ...emploiForm, subject: e.target.value })} placeholder="ex: Mathématiques" />
          </div>
          <div className="modal-field full">
            <label htmlFor="csrt-emploidutemps-238">Enseignant</label>
            <input id="csrt-emploidutemps-238" type="text" value={emploiForm.teacher} onChange={(e) => setEmploiForm({ ...emploiForm, teacher: e.target.value })} placeholder="ex: M. Malonga" />
          </div>
        </div>
      </Modal>

      <Modal
        open={showConflitsModal}
        onClose={() => setShowConflitsModal(false)}
        title="Conflits horaires"
        subtitle="Détection automatique des chevauchements"
        width={480}
        footer={<button className="modal-btn modal-btn-secondary" onClick={() => setShowConflitsModal(false)}>Fermer</button>}
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', padding: '24px 0' }}>
          <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(5,150,105,.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <CheckCircle size={32} color="#059669" />
          </div>
          <strong style={{ fontSize: '16px', color: 'var(--gray-800)' }}>Aucun conflit détecté</strong>
          <span style={{ fontSize: '13px', color: 'var(--gray-500)' }}>Le planning est validé — aucune salle ni enseignant n'est en double booked.</span>
        </div>
      </Modal>

      {toast && (
        <div className={`toast toast-${toast.type}`}>
          {toast.type === 'success' && <CheckCircle size={18} />}
          {toast.type === 'error' && <X size={18} />}
          {toast.type === 'info' && <Clock3 size={18} />}
          {toast.message}
        </div>
      )}
    </>
  );
}
