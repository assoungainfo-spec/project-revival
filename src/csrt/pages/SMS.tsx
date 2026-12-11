import { useEffect, useState } from 'react';
import {
  CheckCircle,
  CreditCard,
  Download,
  Inbox,
  Send,
  Users,
  X,
} from 'lucide-react';
import { PageHeader, StatCard, SectionCard, Badge, Sparkline, Modal } from '@/csrt/components/shared';

const audienceOptions = [
  { label: 'Tous les parents (680)', recipients: 680 },
  { label: 'Classes de 6e (124)', recipients: 124 },
  { label: 'Classes de 3e (86)', recipients: 86 },
  { label: 'Classes de CM2 (78)', recipients: 78 },
];

const templates = [
  { name: 'Absence élève', body: "Cher parent, votre enfant {nom} a été absent(e) aujourd'hui. Merci de justifier cette absence. — C.S.R.T." },
  { name: 'Réunion parents', body: 'Chers parents, une réunion est prévue le {date} à {heure} dans la salle de conférence. Présence souhaitée. — C.S.R.T.' },
  { name: 'Rappel paiement', body: 'Rappel: le paiement de la tranche {n} est dû avant le {date}. Montant: {montant} FCFA. Merci. — C.S.R.T.' },
  { name: 'Fermeture école', body: "Information: l'école sera fermée le {date} pour congé. Les cours reprendront le {date2}. — C.S.R.T." },
];

const smsHistory = [
  { date: '19 sept. 2026', audience: 'Tous les parents (680)', message: 'Rappel: rentrée scolaire lundi 20 septembre à 7h30. Merci de préparer les manuels.', recipients: 680, status: 'livré' as const },
  { date: '15 sept. 2026', audience: 'Classes de 6e (124)', message: 'Réunion parents-élèves le 24 septembre à 15h30. Présence importante.', recipients: 124, status: 'livré' as const },
  { date: '10 sept. 2026', audience: 'Famille Ngoma (1)', message: 'Paiement de la tranche 1 reçu. Merci. — C.S.R.T.', recipients: 1, status: 'livré' as const },
  { date: '08 sept. 2026', audience: 'Classes de 3e (86)', message: 'Sortie pédagogique prévue le 5 octobre. Autorisation parentale requise.', recipients: 86, status: 'livré' as const },
];

type Toast = { message: string; type: 'success' | 'error' | 'info' } | null;

const quickActions = [
  { label: 'Importer contacts', icon: Inbox, tone: 'blue' as const },
  { label: 'Recharger crédits', icon: CreditCard, tone: 'green' as const },
  { label: 'Rapport livraison', icon: Download, tone: 'gold' as const },
  { label: 'Nouveau modèle', icon: Send, tone: 'sky' as const },
];

const COST_PER_SEGMENT = 15;

export default function SMS() {
  const [audience, setAudience] = useState(audienceOptions[0]!);
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const [toast, setToast] = useState<Toast>(null);
  const [showImportModal, setShowImportModal] = useState(false);
  const [showRechargeModal, setShowRechargeModal] = useState(false);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [rechargeAmount, setRechargeAmount] = useState('');
  const [templateForm, setTemplateForm] = useState({ name: '', body: '' });

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const segments = Math.max(1, Math.ceil(message.length / 160));
  const totalCost = segments * audience.recipients * COST_PER_SEGMENT;

  const handleSend = () => {
    if (!message.trim()) return;
    setSent(true);
    setMessage('');
    setTimeout(() => setSent(false), 3500);
  };

  const handleImport = () => {
    setShowImportModal(false);
    setToast({ message: 'Contacts importés avec succès.', type: 'success' });
  };

  const handleRecharge = () => {
    if (!rechargeAmount || parseInt(rechargeAmount) <= 0) {
      setToast({ message: 'Veuillez entrer un montant valide.', type: 'error' });
      return;
    }
    setShowRechargeModal(false);
    setToast({ message: `${parseInt(rechargeAmount).toLocaleString('fr-FR')} crédits rechargés.`, type: 'success' });
    setRechargeAmount('');
  };

  const handleRapport = () => {
    void import('@/lib/export').then(({ exportPDF }) => {
      exportPDF('rapport_livraison_sms_2026_2027', 'Rapport de livraison SMS — 2026/2027', 'Historique des campagnes', [
        { header: 'Date', accessor: (r: typeof smsHistory[0]) => r.date },
        { header: 'Audience', accessor: (r: typeof smsHistory[0]) => r.audience },
        { header: 'Message', accessor: (r: typeof smsHistory[0]) => r.message },
        { header: 'Destinataires', accessor: (r: typeof smsHistory[0]) => r.recipients },
        { header: 'Statut', accessor: (r: typeof smsHistory[0]) => r.status },
      ], smsHistory);
    });
    setToast({ message: 'Rapport de livraison généré en PDF.', type: 'success' });
  };

  const handleNewTemplate = () => {
    if (!templateForm.name.trim() || !templateForm.body.trim()) {
      setToast({ message: 'Veuillez renseigner le nom et le contenu.', type: 'error' });
      return;
    }
    setShowTemplateModal(false);
    setToast({ message: `Modèle « ${templateForm.name} » créé.`, type: 'success' });
    setTemplateForm({ name: '', body: '' });
  };

  const handleQuickAction = (label: string) => {
    if (label === 'Importer contacts') setShowImportModal(true);
    else if (label === 'Recharger crédits') setShowRechargeModal(true);
    else if (label === 'Rapport livraison') handleRapport();
    else if (label === 'Nouveau modèle') setShowTemplateModal(true);
  };

  return (
    <>
      <PageHeader
        title="Communications SMS"
        subtitle="Envoyer des messages aux parents d'élèves — 2026–2027"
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
        <span className="sync-status"><i /> 8 753 crédits restants</span>
      </div>

      <section className="dashboard-kpi-grid">
        <StatCard label="SMS envoyés (mois)" value="1 247" unit="" trendType="positive" trendLabel="+18%" subLabel="vs. mois dernier" icon={Send} variant="navy">
          <Sparkline data={[820, 950, 1020, 1080, 1140, 1180, 1210, 1247]} color="#0d2342" />
        </StatCard>
        <StatCard label="Taux de livraison" value="98,4" unit="%" trendType="positive" trendLabel="+0,3%" subLabel="vs. mois dernier" icon={CheckCircle} variant="green">
          <div className="progress-track"><div style={{ width: '98.4%' }} /></div>
        </StatCard>
        <StatCard label="Crédits restants" value="8 753" unit="" trendType="warning" trendLabel="68%" subLabel="sur 12 900" icon={CreditCard} variant="gold">
          <div className="progress-track"><div style={{ width: '68%' }} /></div>
        </StatCard>
        <StatCard label="Destinataires" value="680" unit="" subLabel="parents enregistrés" icon={Users} variant="blue" />
        <StatCard label="Coût moyen / SMS" value="15" unit="FCFA" subLabel="par segment" icon={CreditCard} variant="purple" />
        <StatCard label="Campagnes envoyées" value="4" unit="" trendType="positive" trendLabel="ce mois" subLabel="toutes livrées" icon={Send} variant="red" />
      </section>

      <section className="dashboard-bottom-grid">
        <SectionCard title="Composer un message" subtitle="Sélectionnez l'audience et rédigez votre message">
          <div className="sms-composer">
            <div className="form-group">
              <label htmlFor="csrt-sms-156" className="form-label">Destinataires</label>
              <select id="csrt-sms-156" className="form-select" value={audience.label} onChange={(e) => setAudience(audienceOptions.find((o) => o.label === e.target.value) ?? audienceOptions[0]!)}>
                {audienceOptions.map((opt) => <option key={opt.label} value={opt.label}>{opt.label}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="csrt-sms-162" className="form-label">Message</label>
              <textarea id="csrt-sms-162" className="form-textarea" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Tapez votre message ici..." maxLength={480} />
            </div>
            <div className="sms-meta">
              <div className="sms-counter">
                <strong>{message.length}</strong> / 480 caractères · <strong>{segments}</strong> segment{segments > 1 ? 's' : ''}
              </div>
              <div className="sms-cost">{totalCost.toLocaleString('fr-FR')} FCFA · {audience.recipients} destinataires</div>
            </div>
            {sent && <div className="sms-success"><CheckCircle size={18} /> Message envoyé avec succès à {audience.recipients} destinataires !</div>}
            <button className="send-button" onClick={handleSend} disabled={!message.trim()}><Send size={17} /> Envoyer le SMS</button>
          </div>
        </SectionCard>

        <SectionCard title="Modèles de messages" subtitle="Modèles pré-enregistrés">
          <div className="template-list">
            {templates.map((tpl, i) => (
              <div className="template-card" key={i} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setMessage(tpl.body); } }} onClick={() => setMessage(tpl.body)}>
                <strong>{tpl.name}</strong>
                <p>{tpl.body}</p>
              </div>
            ))}
          </div>
          <div className="credits-card" style={{ marginTop: '16px' }}>
            <strong>8 753</strong>
            <span>crédits SMS restants sur 12 900</span>
            <div className="credits-bar"><div style={{ width: '68%' }} /></div>
            <div className="credits-info">
              <div><span>Coût par SMS</span><strong>15 FCFA</strong></div>
              <div><span>Renouvellement</span><strong>Auto</strong></div>
            </div>
          </div>
        </SectionCard>
      </section>

      <SectionCard title="Historique des envois" subtitle="Dernières campagnes SMS" action={<button className="text-button"><Download size={14} /> Exporter <span>↗</span></button>}>
        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Audience</th>
                <th>Message</th>
                <th>Destinataires</th>
                <th>Statut</th>
              </tr>
            </thead>
            <tbody>
              {smsHistory.map((item, i) => (
                <tr key={i}>
                  <td>{item.date}</td>
                  <td><Badge text={item.audience} variant="blue" /></td>
                  <td style={{ maxWidth: '300px' }}><span style={{ fontSize: '12px', color: 'var(--gray-500)' }}>{item.message}</span></td>
                  <td>{item.recipients}</td>
                  <td><Badge text="Livré" variant="green" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      <Modal
        open={showImportModal}
        onClose={() => setShowImportModal(false)}
        title="Importer des contacts"
        subtitle="Ajoutez des numéros de parents depuis un fichier"
        width={480}
        footer={
          <>
            <button className="modal-btn modal-btn-secondary" onClick={() => setShowImportModal(false)}>Annuler</button>
            <button className="modal-btn modal-btn-primary" onClick={handleImport}><Inbox size={15} /> Importer</button>
          </>
        }
      >
        <div className="modal-form-grid">
          <div className="modal-field full">
            <label htmlFor="csrt-sms-239">Fichier de contacts</label>
            <input id="csrt-sms-239" type="file" style={{ padding: '8px', fontSize: '13px' }} />
          </div>
          <div className="modal-field full">
            <p style={{ fontSize: '13px', color: 'var(--gray-500)' }}>Formats acceptés: CSV, Excel (.xlsx). Chaque ligne doit contenir le nom et le numéro de téléphone du parent.</p>
          </div>
        </div>
      </Modal>

      <Modal
        open={showRechargeModal}
        onClose={() => setShowRechargeModal(false)}
        title="Recharger des crédits SMS"
        subtitle="Solde actuel: 8 753 crédits"
        width={480}
        footer={
          <>
            <button className="modal-btn modal-btn-secondary" onClick={() => setShowRechargeModal(false)}>Annuler</button>
            <button className="modal-btn modal-btn-primary" onClick={handleRecharge}><CreditCard size={15} /> Recharger</button>
          </>
        }
      >
        <div className="modal-form-grid">
          <div className="modal-field full">
            <label htmlFor="csrt-sms-263">Nombre de crédits</label>
            <input id="csrt-sms-263" type="number" value={rechargeAmount} onChange={(e) => setRechargeAmount(e.target.value)} placeholder="ex: 5000" autoFocus />
          </div>
          <div className="modal-field full">
            <p style={{ fontSize: '13px', color: 'var(--gray-500)' }}>Coût: 15 FCFA par crédit. 1 crédit = 1 segment SMS (160 caractères).</p>
          </div>
        </div>
      </Modal>

      <Modal
        open={showTemplateModal}
        onClose={() => setShowTemplateModal(false)}
        title="Nouveau modèle de message"
        subtitle="Créez un modèle réutilisable"
        width={520}
        footer={
          <>
            <button className="modal-btn modal-btn-secondary" onClick={() => setShowTemplateModal(false)}>Annuler</button>
            <button className="modal-btn modal-btn-primary" onClick={handleNewTemplate}><Send size={15} /> Créer le modèle</button>
          </>
        }
      >
        <div className="modal-form-grid">
          <div className="modal-field full">
            <label htmlFor="csrt-sms-287">Nom du modèle *</label>
            <input id="csrt-sms-287" type="text" value={templateForm.name} onChange={(e) => setTemplateForm({ ...templateForm, name: e.target.value })} placeholder="ex: Convocation conseil" autoFocus />
          </div>
          <div className="modal-field full">
            <label htmlFor="csrt-sms-291">Contenu du message *</label>
            <textarea id="csrt-sms-291" className="form-textarea" value={templateForm.body} onChange={(e) => setTemplateForm({ ...templateForm, body: e.target.value })} placeholder="Tapez le message..." maxLength={480} />
          </div>
        </div>
      </Modal>

      {toast && (
        <div className={`toast toast-${toast.type}`}>
          {toast.type === 'success' && <CheckCircle size={18} />}
          {toast.type === 'error' && <X size={18} />}
          {toast.type === 'info' && <Send size={18} />}
          {toast.message}
        </div>
      )}
    </>
  );
}
