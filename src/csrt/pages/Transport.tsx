import { useEffect, useState } from 'react';
import {
  Bus,
  CheckCircle,
  Clock3,
  Download,
  MapPin,
  Route,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { PageHeader, StatCard, SectionCard, Badge, Sparkline, Modal } from '@/csrt/components/shared';

const routes = [
  { name: 'Tondo Centre', stops: 8, driver: 'Joseph Mboussi', bus: 'Bus 01 · PN-2401', time: '06:30', capacity: 32, max: 45 },
  { name: 'Arrondissement 4', stops: 6, driver: 'Pierre Loemba', bus: 'Bus 03 · PN-2403', time: '06:15', capacity: 28, max: 40 },
  { name: 'Tié-Tié', stops: 5, driver: 'Marc Bouity', bus: 'Bus 05 · PN-2405', time: '06:45', capacity: 35, max: 35 },
  { name: 'Ngantari', stops: 7, driver: 'Eric Nganga', bus: 'Bus 02 · PN-2402', time: '06:20', capacity: 30, max: 42 },
];

const buses = [
  { plate: 'PN-2401', name: 'Bus 01', capacity: 45, driver: 'Joseph Mboussi', students: 32, status: 'en service' as const },
  { plate: 'PN-2402', name: 'Bus 02', capacity: 42, driver: 'Eric Nganga', students: 30, status: 'en service' as const },
  { plate: 'PN-2403', name: 'Bus 03', capacity: 40, driver: 'Pierre Loemba', students: 28, status: 'en service' as const },
  { plate: 'PN-2404', name: 'Bus 04', capacity: 38, driver: '—', students: 0, status: 'maintenance' as const },
  { plate: 'PN-2405', name: 'Bus 05', capacity: 35, driver: 'Marc Bouity', students: 35, status: 'en service' as const },
];

const drivers = [
  { initials: 'JM', name: 'Joseph Mboussi', route: 'Bus 01 · Tondo Centre', phone: '+242 06 111 22 33' },
  { initials: 'EN', name: 'Eric Nganga', route: 'Bus 02 · Ngantari', phone: '+242 06 222 33 44' },
  { initials: 'PL', name: 'Pierre Loemba', route: 'Bus 03 · Arr. 4', phone: '+242 06 333 44 55' },
  { initials: 'MB', name: 'Marc Bouity', route: 'Bus 05 · Tié-Tié', phone: '+242 06 444 55 66' },
];

type Toast = { message: string; type: 'success' | 'error' | 'info' } | null;

const quickActions = [
  { label: 'Nouvel itinéraire', icon: Route, tone: 'blue' as const },
  { label: 'Assigner bus', icon: Bus, tone: 'green' as const },
  { label: 'Maintenance', icon: Wrench, tone: 'gold' as const },
  { label: 'Exporter', icon: Download, tone: 'sky' as const },
];

export default function Transport() {
  const [toast, setToast] = useState<Toast>(null);
  const [showItineraireModal, setShowItineraireModal] = useState(false);
  const [showAssignBusModal, setShowAssignBusModal] = useState(false);
  const [showMaintenanceModal, setShowMaintenanceModal] = useState(false);
  const [itineraireForm, setItineraireForm] = useState({ name: '', stops: '', driver: '', bus: '', time: '' });
  const [assignForm, setAssignForm] = useState({ route: '', bus: '' });
  const [maintenanceForm, setMaintenanceForm] = useState({ bus: '', type: 'Contrôle technique', date: '' });

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const handleExport = () => {
    void import('@/lib/export').then(({ exportPDF }) => {
      exportPDF('transport_2026_2027', 'Transport scolaire — 2026/2027', 'Itinéraires et flotte de bus', [
        { header: 'Itinéraire', accessor: (r: typeof routes[0]) => r.name },
        { header: 'Arrêts', accessor: (r: typeof routes[0]) => r.stops },
        { header: 'Chauffeur', accessor: (r: typeof routes[0]) => r.driver },
        { header: 'Bus', accessor: (r: typeof routes[0]) => r.bus },
        { header: 'Départ', accessor: (r: typeof routes[0]) => r.time },
        { header: 'Capacité', accessor: (r: typeof routes[0]) => `${r.capacity}/${r.max}` },
      ], routes);
    });
    setToast({ message: 'Export PDF généré.', type: 'success' });
  };

  const handleCreateItineraire = () => {
    if (!itineraireForm.name.trim() || !itineraireForm.driver.trim()) {
      setToast({ message: 'Veuillez renseigner le nom et le chauffeur.', type: 'error' });
      return;
    }
    setShowItineraireModal(false);
    setToast({ message: `Itinéraire « ${itineraireForm.name} » créé.`, type: 'success' });
    setItineraireForm({ name: '', stops: '', driver: '', bus: '', time: '' });
  };

  const handleAssignBus = () => {
    if (!assignForm.route || !assignForm.bus) {
      setToast({ message: 'Veuillez sélectionner un itinéraire et un bus.', type: 'error' });
      return;
    }
    setShowAssignBusModal(false);
    setToast({ message: `${assignForm.bus} assigné à l'itinéraire « ${assignForm.route} ».`, type: 'success' });
    setAssignForm({ route: '', bus: '' });
  };

  const handleMaintenance = () => {
    if (!maintenanceForm.bus || !maintenanceForm.date) {
      setToast({ message: 'Veuillez sélectionner un bus et une date.', type: 'error' });
      return;
    }
    setShowMaintenanceModal(false);
    setToast({ message: `${maintenanceForm.bus} programmé en maintenance le ${maintenanceForm.date}.`, type: 'success' });
    setMaintenanceForm({ bus: '', type: 'Contrôle technique', date: '' });
  };

  const handleQuickAction = (label: string) => {
    if (label === 'Nouvel itinéraire') setShowItineraireModal(true);
    else if (label === 'Assigner bus') setShowAssignBusModal(true);
    else if (label === 'Maintenance') setShowMaintenanceModal(true);
    else if (label === 'Exporter') handleExport();
  };

  return (
    <>
      <PageHeader
        title="Transport scolaire"
        subtitle="Itinéraires, bus et élèves transportés — 2026–2027"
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
        <span className="sync-status"><i /> 125 élèves transportés ce matin</span>
      </div>

      <section className="dashboard-kpi-grid">
        <StatCard label="Élèves transportés" value="247" unit="" trendType="positive" trendLabel="+18" subLabel="vs. mois dernier" icon={Users} variant="navy">
          <Sparkline data={[180, 195, 210, 220, 228, 235, 242, 247]} color="#0d2342" />
        </StatCard>
        <StatCard label="Itinéraires actifs" value="8" unit="" trendType="positive" trendLabel="sur 10 prévus" subLabel="2 en pause" icon={Route} variant="green">
          <Sparkline data={[5, 6, 6, 7, 7, 8, 8, 8]} color="#059669" />
        </StatCard>
        <StatCard label="Bus en service" value="6" unit="/ 8" trendType="warning" trendLabel="2 en maintenance" subLabel="flotte opérationnelle" icon={Bus} variant="gold">
          <div className="progress-track"><div style={{ width: '75%' }} /></div>
        </StatCard>
        <StatCard label="Taux de ponctualité" value="96,2" unit="%" trendType="positive" trendLabel="+1,4%" subLabel="vs. semaine dernière" icon={Clock3} variant="blue">
          <div className="progress-track"><div style={{ width: '96.2%' }} /></div>
        </StatCard>
        <StatCard label="Bus en maintenance" value="2" unit="" trendType="negative" trendLabel="À réparer" subLabel="Bus 04 · contrôle technique" icon={Wrench} variant="red" />
        <StatCard label="Taux de remplissage" value="78,5" unit="%" trendType="positive" trendLabel="+2,3%" subLabel="125 / 159 places" icon={Users} variant="purple">
          <div className="progress-track"><div style={{ width: '78.5%' }} /></div>
        </StatCard>
      </section>

      <section className="dashboard-bottom-grid">
        <SectionCard title="Itinéraires actifs" subtitle="Trajets du matin et du soir" action={<button className="text-button" onClick={() => setShowItineraireModal(true)}><Route size={14} /> Ajouter <span>→</span></button>}>
          <div className="route-list">
            {routes.map((route, i) => (
              <div className="route-card" key={i}>
                <div className="route-header">
                  <strong><MapPin size={14} /> {route.name}</strong>
                  <Badge text={`${route.stops} arrêts`} variant="blue" />
                </div>
                <div className="route-info">
                  <div className="route-info-item"><span>Chauffeur</span><strong>{route.driver}</strong></div>
                  <div className="route-info-item"><span>Bus</span><strong>{route.bus}</strong></div>
                  <div className="route-info-item"><span>Départ</span><strong>{route.time}</strong></div>
                </div>
                <div className="capacity-bar"><div style={{ width: `${(route.capacity / route.max) * 100}%`, background: route.capacity / route.max > 0.9 ? '#e2a323' : '#28659c' }} /></div>
                <div className="capacity-label">{route.capacity} / {route.max} places</div>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Flotte de bus" subtitle="Véhicules et statuts">
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Bus</th>
                  <th>Places</th>
                  <th>Élèves</th>
                  <th>Statut</th>
                </tr>
              </thead>
              <tbody>
                {buses.map((bus, i) => (
                  <tr key={i}>
                    <td>
                      <div className="cell-student">
                        <div className="cell-avatar"><Bus size={15} /></div>
                        <div><strong>{bus.name}</strong><span>{bus.plate}</span></div>
                      </div>
                    </td>
                    <td>{bus.capacity}</td>
                    <td>{bus.students > 0 ? `${bus.students} élèves` : '—'}</td>
                    <td>
                      <Badge text={bus.status === 'en service' ? 'En service' : 'Maintenance'} variant={bus.status === 'en service' ? 'green' : 'red'} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      </section>

      <SectionCard title="Chauffeurs" subtitle="Équipe de conduite" action={<button className="text-button">Ajouter un chauffeur <span>→</span></button>}>
        <div className="driver-list">
          {drivers.map((driver, i) => (
            <div className="driver-row" key={i}>
              <div className="inscription-avatar">{driver.initials}</div>
              <div><strong>{driver.name}</strong><span>{driver.route}</span></div>
              <span className="driver-phone">{driver.phone}</span>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* Modal: Nouvel itinéraire */}
      <Modal
        open={showItineraireModal}
        onClose={() => setShowItineraireModal(false)}
        title="Nouvel itinéraire"
        subtitle="Créer un nouveau trajet de transport"
        footer={
          <>
            <button className="modal-btn modal-btn-secondary" onClick={() => setShowItineraireModal(false)}>Annuler</button>
            <button className="modal-btn modal-btn-primary" onClick={handleCreateItineraire}><Route size={15} /> Créer l'itinéraire</button>
          </>
        }
      >
        <div className="modal-form-grid">
          <div className="modal-field full">
            <label htmlFor="csrt-transport-232">Nom de l'itinéraire *</label>
            <input id="csrt-transport-232" type="text" value={itineraireForm.name} onChange={(e) => setItineraireForm({ ...itineraireForm, name: e.target.value })} placeholder="ex: Tondo Centre" autoFocus />
          </div>
          <div className="modal-field">
            <label htmlFor="csrt-transport-236">Nombre d'arrêts</label>
            <input id="csrt-transport-236" type="number" value={itineraireForm.stops} onChange={(e) => setItineraireForm({ ...itineraireForm, stops: e.target.value })} placeholder="ex: 8" />
          </div>
          <div className="modal-field">
            <label htmlFor="csrt-transport-240">Heure de départ</label>
            <input id="csrt-transport-240" type="text" value={itineraireForm.time} onChange={(e) => setItineraireForm({ ...itineraireForm, time: e.target.value })} placeholder="ex: 06:30" />
          </div>
          <div className="modal-field full">
            <label htmlFor="csrt-transport-244">Chauffeur *</label>
            <input id="csrt-transport-244" type="text" value={itineraireForm.driver} onChange={(e) => setItineraireForm({ ...itineraireForm, driver: e.target.value })} placeholder="ex: Joseph Mboussi" />
          </div>
          <div className="modal-field full">
            <label htmlFor="csrt-transport-248">Bus assigné</label>
            <select id="csrt-transport-248" value={itineraireForm.bus} onChange={(e) => setItineraireForm({ ...itineraireForm, bus: e.target.value })}>
              <option value="">Sélectionner un bus...</option>
              {buses.filter((b) => b.status === 'en service').map((b) => <option key={b.plate} value={`${b.name} · ${b.plate}`}>{b.name} · {b.plate}</option>)}
            </select>
          </div>
        </div>
      </Modal>

      {/* Modal: Assigner bus */}
      <Modal
        open={showAssignBusModal}
        onClose={() => setShowAssignBusModal(false)}
        title="Assigner un bus"
        subtitle="Associer un bus à un itinéraire"
        width={480}
        footer={
          <>
            <button className="modal-btn modal-btn-secondary" onClick={() => setShowAssignBusModal(false)}>Annuler</button>
            <button className="modal-btn modal-btn-primary" onClick={handleAssignBus}><Bus size={15} /> Assigner</button>
          </>
        }
      >
        <div className="modal-form-grid">
          <div className="modal-field full">
            <label htmlFor="csrt-transport-273">Itinéraire</label>
            <select id="csrt-transport-273" value={assignForm.route} onChange={(e) => setAssignForm({ ...assignForm, route: e.target.value })}>
              <option value="">Sélectionner un itinéraire...</option>
              {routes.map((r) => <option key={r.name} value={r.name}>{r.name}</option>)}
            </select>
          </div>
          <div className="modal-field full">
            <label htmlFor="csrt-transport-280">Bus disponible</label>
            <select id="csrt-transport-280" value={assignForm.bus} onChange={(e) => setAssignForm({ ...assignForm, bus: e.target.value })}>
              <option value="">Sélectionner un bus...</option>
              {buses.filter((b) => b.status === 'en service').map((b) => <option key={b.plate} value={b.name}>{b.name} · {b.plate}</option>)}
            </select>
          </div>
        </div>
      </Modal>

      {/* Modal: Maintenance */}
      <Modal
        open={showMaintenanceModal}
        onClose={() => setShowMaintenanceModal(false)}
        title="Programmer une maintenance"
        subtitle="Planifier l'entretien d'un bus"
        width={480}
        footer={
          <>
            <button className="modal-btn modal-btn-secondary" onClick={() => setShowMaintenanceModal(false)}>Annuler</button>
            <button className="modal-btn modal-btn-primary" onClick={handleMaintenance}><Wrench size={15} /> Programmer</button>
          </>
        }
      >
        <div className="modal-form-grid">
          <div className="modal-field full">
            <label htmlFor="csrt-transport-305">Bus concerné</label>
            <select id="csrt-transport-305" value={maintenanceForm.bus} onChange={(e) => setMaintenanceForm({ ...maintenanceForm, bus: e.target.value })}>
              <option value="">Sélectionner un bus...</option>
              {buses.map((b) => <option key={b.plate} value={b.name}>{b.name} · {b.plate}</option>)}
            </select>
          </div>
          <div className="modal-field">
            <label htmlFor="csrt-transport-312">Type d'entretien</label>
            <select id="csrt-transport-312" value={maintenanceForm.type} onChange={(e) => setMaintenanceForm({ ...maintenanceForm, type: e.target.value })}>
              <option>Contrôle technique</option>
              <option>Vidange</option>
              <option>Réparation</option>
              <option>Carrosserie</option>
              <option>Pneus</option>
            </select>
          </div>
          <div className="modal-field">
            <label htmlFor="csrt-transport-322">Date prévue</label>
            <input id="csrt-transport-322" type="date" value={maintenanceForm.date} onChange={(e) => setMaintenanceForm({ ...maintenanceForm, date: e.target.value })} />
          </div>
        </div>
      </Modal>

      {toast && (
        <div className={`toast toast-${toast.type}`}>
          {toast.type === 'success' && <CheckCircle size={18} />}
          {toast.type === 'error' && <X size={18} />}
          {toast.type === 'info' && <Route size={18} />}
          {toast.message}
        </div>
      )}
    </>
  );
}
