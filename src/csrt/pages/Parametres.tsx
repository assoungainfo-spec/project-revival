import { useEffect, useState } from 'react';
import {
  Bell,
  Building2,
  Calendar,
  CheckCircle,
  Download,
  Globe,
  Mail,
  Palette,
  Save,
  School,
  ShieldCheck,
  X,
} from 'lucide-react';
import { PageHeader, StatCard, SectionCard, Badge, Sparkline } from '@/csrt/components/shared';

type Toast = { message: string; type: 'success' | 'error' | 'info' } | null;

const quickActions = [
  { label: 'Enregistrer', icon: Save, tone: 'green' as const },
  { label: 'Exporter config', icon: Download, tone: 'blue' as const },
  { label: 'Tester SMS', icon: Bell, tone: 'gold' as const },
  { label: 'Tester email', icon: Mail, tone: 'sky' as const },
];

const tabs = ['Établissement', 'Année scolaire', 'Apparence', 'Notifications', 'Sécurité'];

const schoolInfo = {
  name: 'Complexe Scolaire Renaissance de Tondo',
  shortName: 'C.S.R.T.',
  address: 'Avenue de la Renaissance, Tondo, Pointe-Noire',
  phone: '+242 06 900 00 00',
  email: 'contact@csrt.cg',
  website: 'www.csrt.cg',
  director: 'M. Daniel Makosso',
  students: 1247,
  classes: 8,
};

const yearInfo = {
  year: '2026–2027',
  start: '20 septembre 2026',
  end: '15 juillet 2027',
  trimesters: 3,
  currentTrimester: 'Trimestre 1',
};

export default function Parametres() {
  const [activeTab, setActiveTab] = useState('Établissement');
  const [schoolName, setSchoolName] = useState(schoolInfo.name);
  const [shortName, setShortName] = useState(schoolInfo.shortName);
  const [email, setEmail] = useState(schoolInfo.email);
  const [phone, setPhone] = useState(schoolInfo.phone);
  const [toast, setToast] = useState<Toast>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const handleQuickAction = (label: string) => {
    if (label === 'Enregistrer') {
      setToast({ message: 'Configuration enregistrée.', type: 'success' });
    } else if (label === 'Exporter config') {
      setToast({ message: 'Export de la configuration généré.', type: 'success' });
    } else if (label === 'Tester SMS') {
      setToast({ message: 'SMS de test envoyé avec succès.', type: 'success' });
    } else if (label === 'Tester email') {
      setToast({ message: 'Email de test envoyé avec succès.', type: 'success' });
    }
  };

  return (
    <>
      <PageHeader
        title="Paramètres"
        subtitle="Configuration générale de l'établissement — 2026–2027"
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
        <span className="sync-status"><i /> Configuration à jour</span>
      </div>

      <section className="dashboard-kpi-grid">
        <StatCard label="Élèves inscrits" value="1 247" unit="" trendType="positive" trendLabel="+54" subLabel="année 2026–2027" icon={School} variant="navy">
          <Sparkline data={[620, 680, 710, 745, 780, 800, 820, 1247]} color="#0d2342" />
        </StatCard>
        <StatCard label="Classes actives" value="8" unit="" subLabel="primaire + collège" icon={Building2} variant="green" />
        <StatCard label="Année scolaire" value="2026" unit="–2027" trendType="positive" trendLabel="T1 en cours" subLabel={`début: ${yearInfo.start}`} icon={Calendar} variant="gold" />
        <StatCard label="Trimestres" value="3" unit="" subLabel="T1 · T2 · T3" icon={CheckCircle} variant="blue" />
        <StatCard label="Langue système" value="FR" unit="" subLabel="français (Congo)" icon={Globe} variant="purple" />
        <StatCard label="Sauvegarde auto" value="24h" unit="" trendType="positive" trendLabel="Active" subLabel="dernière: 23 sept. 03:00" icon={ShieldCheck} variant="red" />
      </section>

      <SectionCard title="Configuration" subtitle="Paramètres de l'établissement" action={
        <div className="menu-tabs">
          {tabs.map((t) => (
            <button key={t} className={`menu-tab ${t === activeTab ? 'active' : ''}`} onClick={() => setActiveTab(t)}>{t}</button>
          ))}
        </div>
      }>
        {activeTab === 'Établissement' && (
          <div className="settings-form">
            <div className="form-group">
              <label htmlFor="csrt-parametres-115" className="form-label">Nom complet de l'établissement</label>
              <input id="csrt-parametres-115" className="form-input" value={schoolName} onChange={(e) => setSchoolName(e.target.value)} />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="csrt-parametres-120" className="form-label">Nom abrégé</label>
                <input id="csrt-parametres-120" className="form-input" value={shortName} onChange={(e) => setShortName(e.target.value)} />
              </div>
              <div className="form-group">
                <label htmlFor="csrt-parametres-124" className="form-label">Directeur</label>
                <input id="csrt-parametres-124" className="form-input" value={schoolInfo.director} readOnly />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="csrt-parametres-130" className="form-label">Téléphone</label>
                <input id="csrt-parametres-130" className="form-input" value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>
              <div className="form-group">
                <label htmlFor="csrt-parametres-134" className="form-label">Email</label>
                <input id="csrt-parametres-134" className="form-input" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
            </div>
            <div className="form-group">
              <label htmlFor="csrt-parametres-139" className="form-label">Adresse</label>
              <input id="csrt-parametres-139" className="form-input" value={schoolInfo.address} readOnly />
            </div>
            <button className="send-button" onClick={() => handleQuickAction('Enregistrer')}><Save size={16} /> Enregistrer les modifications</button>
          </div>
        )}

        {activeTab === 'Année scolaire' && (
          <div className="settings-form">
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="csrt-parametres-150" className="form-label">Année scolaire</label>
                <input id="csrt-parametres-150" className="form-input" value={yearInfo.year} readOnly />
              </div>
              <div className="form-group">
                <label htmlFor="csrt-parametres-154" className="form-label">Trimestre actuel</label>
                <input id="csrt-parametres-154" className="form-input" value={yearInfo.currentTrimester} readOnly />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="csrt-parametres-160" className="form-label">Date de rentrée</label>
                <input id="csrt-parametres-160" className="form-input" value={yearInfo.start} readOnly />
              </div>
              <div className="form-group">
                <label htmlFor="csrt-parametres-164" className="form-label">Date de fin</label>
                <input id="csrt-parametres-164" className="form-input" value={yearInfo.end} readOnly />
              </div>
            </div>
            <div className="form-group">
              <label htmlFor="csrt-parametres-169" className="form-label">Nombre de trimestres</label>
              <input id="csrt-parametres-169" className="form-input" value={String(yearInfo.trimesters)} readOnly />
            </div>
          </div>
        )}

        {activeTab === 'Apparence' && (
          <div className="settings-form">
            <div className="form-group">
              <span className="form-label">Thème de l'interface</span>
              <div className="theme-options">
                <div className="theme-option active"><Palette size={16} /> <span>Bleu marine (défaut)</span></div>
                <div className="theme-option"><Palette size={16} /> <span>Vert</span></div>
                <div className="theme-option"><Palette size={16} /> <span>Orange</span></div>
              </div>
            </div>
            <div className="form-group">
              <label htmlFor="csrt-parametres-186" className="form-label">Langue d'affichage</label>
              <select id="csrt-parametres-186" className="form-select" defaultValue="fr">
                <option value="fr">Français</option>
                <option value="en">English</option>
              </select>
            </div>
          </div>
        )}

        {activeTab === 'Notifications' && (
          <div className="settings-form">
            <div className="settings-toggle-row">
              <div><strong>Notifications par SMS</strong><span>Envoyer des alertes aux parents</span></div>
              <Badge text="Activé" variant="green" />
            </div>
            <div className="settings-toggle-row">
              <div><strong>Notifications par email</strong><span>Envoyer des rapports par email</span></div>
              <Badge text="Activé" variant="green" />
            </div>
            <div className="settings-toggle-row">
              <div><strong>Alertes de retard de paiement</strong><span>Notifier automatiquement les familles</span></div>
              <Badge text="Activé" variant="green" />
            </div>
            <div className="settings-toggle-row">
              <div><strong>Rappels d'absence</strong><span>Prévenir les parents en cas d'absence</span></div>
              <Badge text="Désactivé" variant="gray" />
            </div>
          </div>
        )}

        {activeTab === 'Sécurité' && (
          <div className="settings-form">
            <div className="settings-toggle-row">
              <div><strong>Authentification à deux facteurs</strong><span>Renforcer la sécurité des comptes</span></div>
              <Badge text="Activé" variant="green" />
            </div>
            <div className="settings-toggle-row">
              <div><strong>Sauvegarde automatique</strong><span>Sauvegarde quotidienne des données</span></div>
              <Badge text="Activé" variant="green" />
            </div>
            <div className="settings-toggle-row">
              <div><strong>Journal d'audit</strong><span>Enregistrer toutes les actions</span></div>
              <Badge text="Activé" variant="green" />
            </div>
            <div className="form-group">
              <label htmlFor="csrt-parametres-231" className="form-label">Durée de conservation des logs</label>
              <select id="csrt-parametres-231" className="form-select" defaultValue="90">
                <option value="30">30 jours</option>
                <option value="90">90 jours</option>
                <option value="365">1 an</option>
              </select>
            </div>
          </div>
        )}
      </SectionCard>

      {toast && (
        <div className={`toast toast-${toast.type}`}>
          {toast.type === 'success' && <CheckCircle size={18} />}
          {toast.type === 'error' && <X size={18} />}
          {toast.type === 'info' && <Bell size={18} />}
          {toast.message}
        </div>
      )}
    </>
  );
}
