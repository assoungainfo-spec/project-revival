import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Apple,
  CheckCircle,
  ClipboardCheck,
  Download,
  ShoppingBasket,
  UtensilsCrossed,
  Users,
} from 'lucide-react';
import { PageHeader, StatCard, SectionCard, Badge, Sparkline, Modal } from '@/csrt/components/shared';

const weekMenu = [
  { day: 'Lundi', main: 'Riz au poulet', side: 'Haricots verts', dessert: 'Fruit frais', veg: 'Salade composée' },
  { day: 'Mardi', main: 'Poisson braisé', side: 'Manioc', dessert: 'Yaourt', veg: 'Carottes râpées' },
  { day: 'Mercredi', main: 'Spaghetti bolognaise', side: 'Fromage', dessert: 'Compote', veg: 'Concombre' },
  { day: 'Jeudi', main: 'Poulet DG', side: 'Plantain', dessert: 'Ananas', veg: 'Choux' },
  { day: 'Vendredi', main: 'Mbongo (poisson)', side: 'Couscous', dessert: 'Fruit', veg: 'Épinards' },
];

const stocks = [
  { name: 'Riz parfumé', quantity: '120 kg', days: 8, status: 'ok' as const },
  { name: 'Huile de palme', quantity: '45 L', days: 5, status: 'ok' as const },
  { name: 'Tomates fraîches', quantity: '30 kg', days: 3, status: 'warning' as const },
  { name: 'Poulet congelé', quantity: '80 kg', days: 6, status: 'ok' as const },
  { name: 'Poisson frais', quantity: '25 kg', days: 2, status: 'urgent' as const },
  { name: 'Fruits de saison', quantity: '150 unités', days: 4, status: 'ok' as const },
];

const todayInscriptions = [
  { name: 'Grâce Mavoungou', class: 'CM2 B' },
  { name: 'David Ngoma', class: '6e A' },
  { name: 'Sarah Loemba', class: '5e B' },
  { name: 'Eric Bouity', class: '4e A' },
  { name: 'Naomi Mboussi', class: '3e B' },
  { name: 'Junior Nganga', class: 'CM1 A' },
  { name: 'Prisca Malonga', class: '6e B' },
  { name: 'Steve Tchicaya', class: '5e A' },
];

const allStudents = [
  'Grâce Mavoungou', 'David Ngoma', 'Sarah Loemba', 'Eric Bouity',
  'Naomi Mboussi', 'Junior Nganga', 'Prisca Malonga', 'Steve Tchicaya',
];

const dayOptions = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi'];

type Toast = { message: string; type: 'success' | 'error' | 'info' } | null;

const quickActions = [
  { label: 'Nouveau menu', icon: UtensilsCrossed, tone: 'blue' as const },
  { label: 'Commander provisions', icon: ShoppingBasket, tone: 'green' as const },
  { label: 'Inscrire au repas', icon: Users, tone: 'gold' as const },
  { label: 'Exporter', icon: Download, tone: 'sky' as const },
];

const attendanceData = [240, 260, 280, 290, 300, 305, 310, 312];

export default function Cantine() {
  const [activeDay, setActiveDay] = useState('Lundi');
  const [toast, setToast] = useState<Toast>(null);
  const [showMenuModal, setShowMenuModal] = useState(false);
  const [showCommanderModal, setShowCommanderModal] = useState(false);
  const [showInscrireModal, setShowInscrireModal] = useState(false);
  const [menuForm, setMenuForm] = useState({ day: 'Lundi', main: '', side: '', veg: '', dessert: '' });
  const [commandeForm, setCommandeForm] = useState<Record<string, string>>({});
  const [inscrireForm, setInscrireForm] = useState({ student: '', day: 'Lundi' });

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const currentMenu = weekMenu.find((m) => m.day === activeDay) ?? weekMenu[0]!;
  const lowStocks = stocks.filter((s) => s.status === 'warning' || s.status === 'urgent');

  const handleExport = () => {
    void import('@/lib/export').then(({ exportPDF }) => {
      exportPDF('cantine_repas_2026_2027', 'Cantine scolaire — 2026/2027', 'Inscriptions au repas du jour', [
        { header: 'Élève', accessor: (r: { name: string; class: string }) => r.name },
        { header: 'Classe', accessor: (r: { name: string; class: string }) => r.class },
        { header: 'Statut', accessor: () => 'Inscrit' },
      ], todayInscriptions);
    });
    setToast({ message: 'Export PDF généré.', type: 'success' });
  };

  const handleSaveMenu = () => {
    if (!menuForm.main.trim()) {
      setToast({ message: 'Veuillez renseigner le plat principal.', type: 'error' });
      return;
    }
    setShowMenuModal(false);
    setToast({ message: `Menu du ${menuForm.day} mis à jour: ${menuForm.main}.`, type: 'success' });
    setMenuForm({ day: 'Lundi', main: '', side: '', veg: '', dessert: '' });
  };

  const handleCommander = () => {
    const count = Object.values(commandeForm).filter((v) => v && parseInt(v) > 0).length;
    setShowCommanderModal(false);
    setToast({ message: `Commande passée pour ${count} article(s).`, type: 'success' });
    setCommandeForm({});
  };

  const handleInscrire = () => {
    if (!inscrireForm.student) {
      setToast({ message: 'Veuillez sélectionner un élève.', type: 'error' });
      return;
    }
    setShowInscrireModal(false);
    setToast({ message: `${inscrireForm.student} inscrit(e) au repas du ${inscrireForm.day}.`, type: 'success' });
    setInscrireForm({ student: '', day: 'Lundi' });
  };

  const handleQuickAction = (label: string) => {
    if (label === 'Nouveau menu') setShowMenuModal(true);
    else if (label === 'Commander provisions') {
      const initial: Record<string, string> = {};
      lowStocks.forEach((s) => { initial[s.name] = ''; });
      setCommandeForm(initial);
      setShowCommanderModal(true);
    }
    else if (label === 'Inscrire au repas') setShowInscrireModal(true);
    else if (label === 'Exporter') handleExport();
  };

  return (
    <>
      <PageHeader
        title="Cantine scolaire"
        subtitle="Gestion des repas, menus et stocks de provisions — 2026–2027"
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
        <span className="sync-status"><i /> 312 repas servis aujourd'hui</span>
      </div>

      <section className="dashboard-kpi-grid">
        <StatCard label="Repas servis aujourd'hui" value="312" unit="" trendType="positive" trendLabel="+8%" subLabel="sur 380 inscrits" icon={ClipboardCheck} variant="green">
          <Sparkline data={attendanceData} color="#059669" />
        </StatCard>
        <StatCard label="Élèves inscrits" value="380" unit="" trendType="positive" trendLabel="+24" subLabel="cette semaine" icon={Users} variant="navy">
          <Sparkline data={[320, 340, 355, 362, 370, 375, 378, 380]} color="#0d2342" />
        </StatCard>
        <StatCard label="Taux de fréquentation" value="82,1" unit="%" trendType="positive" trendLabel="+3,5%" subLabel="vs. semaine dernière" icon={Apple} variant="blue">
          <div className="progress-track"><div style={{ width: '82.1%' }} /></div>
        </StatCard>
        <StatCard label="Stock provisions" value="14" unit="jours" trendType="warning" trendLabel="À commander" subLabel="5 articles bientôt" icon={ShoppingBasket} variant="gold" />
        <StatCard label="Stocks urgents" value="1" unit="" trendType="negative" trendLabel="Poisson frais" subLabel="2 jours restants" icon={AlertTriangle} variant="red" />
        <StatCard label="Coût moyen / repas" value="850" unit="FCFA" trendType="positive" trendLabel="-2,1%" subLabel="vs. mois dernier" icon={UtensilsCrossed} variant="purple" />
      </section>

      <section className="dashboard-bottom-grid">
        <SectionCard title="Menu de la semaine" subtitle="Cantine du 21 au 25 septembre 2026" action={
          <div className="menu-tabs">
            {weekMenu.map((m) => (
              <button key={m.day} className={`menu-tab ${m.day === activeDay ? 'active' : ''}`} onClick={() => setActiveDay(m.day)}>{m.day}</button>
            ))}
          </div>
        }>
          <div className="menu-detail">
            <div className="menu-item"><span className="menu-cat">Plat principal</span><strong>{currentMenu.main}</strong></div>
            <div className="menu-item"><span className="menu-cat">Accompagnement</span><strong>{currentMenu.side}</strong></div>
            <div className="menu-item"><span className="menu-cat">Légumes</span><strong>{currentMenu.veg}</strong></div>
            <div className="menu-item"><span className="menu-cat">Dessert</span><strong>{currentMenu.dessert}</strong></div>
          </div>
        </SectionCard>

        <SectionCard title="Stocks provisions" subtitle="Niveaux actuels des ingrédients" action={<button className="text-button" onClick={() => {
          const initial: Record<string, string> = {};
          lowStocks.forEach((s) => { initial[s.name] = ''; });
          setCommandeForm(initial);
          setShowCommanderModal(true);
        }}><ShoppingBasket size={14} /> Commander <span>→</span></button>}>
          <div className="stock-list">
            {stocks.map((stock, i) => (
              <div className="stock-row" key={i}>
                <div><strong>{stock.name}</strong><span>{stock.quantity}</span></div>
                <Badge text={`${stock.days} j restants`} variant={stock.status === 'ok' ? 'green' : stock.status === 'warning' ? 'gold' : 'red'} />
              </div>
            ))}
          </div>
        </SectionCard>
      </section>

      <SectionCard title="Inscriptions du jour" subtitle="Élèves inscrits pour le repas de ce midi" action={<button className="text-button" onClick={handleExport}><Download size={14} /> Exporter <span>↗</span></button>}>
        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Élève</th>
                <th>Classe</th>
                <th>Statut</th>
              </tr>
            </thead>
            <tbody>
              {todayInscriptions.map((student, i) => (
                <tr key={i}>
                  <td>
                    <div className="cell-student">
                      <div className="cell-avatar">{student.name.charAt(0)}</div>
                      <div><strong>{student.name}</strong></div>
                    </div>
                  </td>
                  <td><span className="cell-class">{student.class}</span></td>
                  <td><Badge text="Inscrit" variant="green" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* Modal: Nouveau menu */}
      <Modal
        open={showMenuModal}
        onClose={() => setShowMenuModal(false)}
        title="Nouveau menu"
        subtitle="Créer ou modifier un menu de la semaine"
        footer={
          <>
            <button className="modal-btn modal-btn-secondary" onClick={() => setShowMenuModal(false)}>Annuler</button>
            <button className="modal-btn modal-btn-primary" onClick={handleSaveMenu}><UtensilsCrossed size={15} /> Enregistrer</button>
          </>
        }
      >
        <div className="modal-form-grid">
          <div className="modal-field full">
            <label htmlFor="csrt-cantine-241">Jour</label>
            <select id="csrt-cantine-241" value={menuForm.day} onChange={(e) => setMenuForm({ ...menuForm, day: e.target.value })}>
              {dayOptions.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div className="modal-field full">
            <label htmlFor="csrt-cantine-247">Plat principal</label>
            <input id="csrt-cantine-247" type="text" value={menuForm.main} onChange={(e) => setMenuForm({ ...menuForm, main: e.target.value })} placeholder="ex: Riz au poulet" />
          </div>
          <div className="modal-field">
            <label htmlFor="csrt-cantine-251">Accompagnement</label>
            <input id="csrt-cantine-251" type="text" value={menuForm.side} onChange={(e) => setMenuForm({ ...menuForm, side: e.target.value })} placeholder="ex: Haricots verts" />
          </div>
          <div className="modal-field">
            <label htmlFor="csrt-cantine-255">Légumes</label>
            <input id="csrt-cantine-255" type="text" value={menuForm.veg} onChange={(e) => setMenuForm({ ...menuForm, veg: e.target.value })} placeholder="ex: Salade composée" />
          </div>
          <div className="modal-field full">
            <label htmlFor="csrt-cantine-259">Dessert</label>
            <input id="csrt-cantine-259" type="text" value={menuForm.dessert} onChange={(e) => setMenuForm({ ...menuForm, dessert: e.target.value })} placeholder="ex: Fruit frais" />
          </div>
        </div>
      </Modal>

      {/* Modal: Commander provisions */}
      <Modal
        open={showCommanderModal}
        onClose={() => setShowCommanderModal(false)}
        title="Commander des provisions"
        subtitle={`${lowStocks.length} article(s) à commander`}
        width={520}
        footer={
          <>
            <button className="modal-btn modal-btn-secondary" onClick={() => setShowCommanderModal(false)}>Annuler</button>
            <button className="modal-btn modal-btn-primary" onClick={handleCommander}><ShoppingBasket size={15} /> Commander</button>
          </>
        }
      >
        {lowStocks.length ? (
          <div className="modal-form-grid">
            {lowStocks.map((s) => (
              <div className="modal-field full" key={s.name}>
                <label>{s.name} ({s.quantity} — {s.days}j restants)</label>
                <input
                  type="number"
                  value={commandeForm[s.name] || ''}
                  onChange={(e) => setCommandeForm({ ...commandeForm, [s.name]: e.target.value })}
                  placeholder="Quantité à commander"
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">Tous les stocks sont suffisants.</div>
        )}
      </Modal>

      {/* Modal: Inscrire au repas */}
      <Modal
        open={showInscrireModal}
        onClose={() => setShowInscrireModal(false)}
        title="Inscrire au repas"
        subtitle="Ajouter un élève à la cantine"
        width={480}
        footer={
          <>
            <button className="modal-btn modal-btn-secondary" onClick={() => setShowInscrireModal(false)}>Annuler</button>
            <button className="modal-btn modal-btn-primary" onClick={handleInscrire}><Users size={15} /> Inscrire</button>
          </>
        }
      >
        <div className="modal-form-grid">
          <div className="modal-field full">
            <label htmlFor="csrt-cantine-314">Élève</label>
            <select id="csrt-cantine-314" value={inscrireForm.student} onChange={(e) => setInscrireForm({ ...inscrireForm, student: e.target.value })}>
              <option value="">Sélectionner un élève...</option>
              {allStudents.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="modal-field full">
            <label htmlFor="csrt-cantine-321">Jour</label>
            <select id="csrt-cantine-321" value={inscrireForm.day} onChange={(e) => setInscrireForm({ ...inscrireForm, day: e.target.value })}>
              {dayOptions.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
        </div>
      </Modal>

      {toast && (
        <div className={`toast toast-${toast.type}`}>
          {toast.type === 'success' && <CheckCircle size={18} />}
          {toast.type === 'error' && <AlertTriangle size={18} />}
          {toast.type === 'info' && <UtensilsCrossed size={18} />}
          {toast.message}
        </div>
      )}
    </>
  );
}
