import { useEffect, useMemo, useState } from 'react';
import {
  CalendarClock,
  CheckCircle,
  Download,
  HeartHandshake,
  Mail,
  MessageSquare,
  Phone,
  Search,
  Users,
  X,
} from 'lucide-react';
import { PageHeader, StatCard, SectionCard, Badge, Sparkline, Modal } from '@/csrt/components/shared';

const parents = [
  { name: 'M. & Mme Ngoma', student: 'David Ngoma', class: '6e A', phone: '+242 06 123 45 67', email: 'ngoma.fam@email.cg', status: 'actif' as const },
  { name: 'Mme Mavoungou', student: 'Grâce Mavoungou', class: 'CM2 B', phone: '+242 06 234 56 78', email: 'mavoungou@email.cg', status: 'actif' as const },
  { name: 'M. Loemba', student: 'Sarah Loemba', class: '5e B', phone: '+242 06 345 67 89', email: 'loemba@email.cg', status: 'actif' as const },
  { name: 'Mme Bouity', student: 'Eric Bouity', class: '4e A', phone: '+242 06 456 78 90', email: 'bouity@email.cg', status: 'inactif' as const },
  { name: 'M. Mboussi', student: 'Naomi Mboussi', class: '3e B', phone: '+242 06 567 89 01', email: 'mboussi@email.cg', status: 'actif' as const },
  { name: 'Mme Nganga', student: 'Junior Nganga', class: 'CM1 A', phone: '+242 06 678 90 12', email: 'nganga@email.cg', status: 'actif' as const },
];

const messages = [
  { parent: 'Mme Mavoungou', preview: 'Bonjour, ma fille sera absente demain pour raison médicale...', time: 'Il y a 12 min', unread: true },
  { parent: 'M. Loemba', preview: 'Merci pour le bulletin, nous sommes satisfaits des résultats.', time: 'Il y a 2 h', unread: true },
  { parent: 'Mme Bouity', preview: 'Pourrions-nous avoir un rendez-vous avec le professeur principal ?', time: 'Hier, 16:30', unread: false },
  { parent: 'M. Ngoma', preview: 'Le paiement de la tranche 2 sera effectué cette semaine.', time: 'Hier, 11:15', unread: false },
];

const rdvRequests = [
  { parent: 'M. Loemba', subject: 'Bulletin trimestre 1', date: 'Demandé: 25 sept.', status: 'en attente' as const },
  { parent: 'Mme Bouity', subject: 'Comportement en classe', date: 'Demandé: 28 sept.', status: 'en attente' as const },
  { parent: 'M. Ngoma', subject: 'Inscription activité sportive', date: 'Demandé: 30 sept.', status: 'confirmé' as const },
];

type Toast = { message: string; type: 'success' | 'error' | 'info' } | null;

const quickActions = [
  { label: 'Contacter un parent', icon: HeartHandshake, tone: 'blue' as const },
  { label: 'Planifier RDV', icon: CalendarClock, tone: 'green' as const },
  { label: 'Envoyer message', icon: MessageSquare, tone: 'gold' as const },
  { label: 'Exporter', icon: Download, tone: 'sky' as const },
];

export default function Parents() {
  const [parentSearch, setParentSearch] = useState('');
  const [toast, setToast] = useState<Toast>(null);
  const [showContactModal, setShowContactModal] = useState(false);
  const [showRdvModal, setShowRdvModal] = useState(false);
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [contactForm, setContactForm] = useState({ parent: '', channel: 'Téléphone' });
  const [rdvForm, setRdvForm] = useState({ parent: '', subject: '', date: '' });
  const [messageForm, setMessageForm] = useState({ parent: '', body: '' });

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const filteredParents = useMemo(() => {
    const query = parentSearch.trim().toLowerCase();
    if (!query) return parents;
    return parents.filter((p) => `${p.name} ${p.student} ${p.class}`.toLowerCase().includes(query));
  }, [parentSearch]);

  const unreadCount = messages.filter((m) => m.unread).length;
  const pendingRdv = rdvRequests.filter((r) => r.status === 'en attente').length;
  const activeCount = parents.filter((p) => p.status === 'actif').length;

  const handleExport = () => {
    void import('@/lib/export').then(({ exportPDF }) => {
      exportPDF('parents_2026_2027', 'Annuaire des parents — 2026/2027', 'Familles et contacts', [
        { header: 'Parent', accessor: (p: typeof parents[0]) => p.name },
        { header: 'Élève', accessor: (p: typeof parents[0]) => p.student },
        { header: 'Classe', accessor: (p: typeof parents[0]) => p.class },
        { header: 'Téléphone', accessor: (p: typeof parents[0]) => p.phone },
        { header: 'Email', accessor: (p: typeof parents[0]) => p.email },
        { header: 'Statut', accessor: (p: typeof parents[0]) => p.status },
      ], filteredParents);
    });
    setToast({ message: 'Export PDF généré.', type: 'success' });
  };

  const handleContact = () => {
    if (!contactForm.parent) {
      setToast({ message: 'Veuillez sélectionner un parent.', type: 'error' });
      return;
    }
    setShowContactModal(false);
    setToast({ message: `Contact établi avec ${contactForm.parent} via ${contactForm.channel}.`, type: 'success' });
    setContactForm({ parent: '', channel: 'Téléphone' });
  };

  const handleRdv = () => {
    if (!rdvForm.parent || !rdvForm.date) {
      setToast({ message: 'Veuillez renseigner le parent et la date.', type: 'error' });
      return;
    }
    setShowRdvModal(false);
    setToast({ message: `RDV planifié avec ${rdvForm.parent} le ${rdvForm.date}.`, type: 'success' });
    setRdvForm({ parent: '', subject: '', date: '' });
  };

  const handleSendMessage = () => {
    if (!messageForm.parent || !messageForm.body.trim()) {
      setToast({ message: 'Veuillez sélectionner un parent et écrire le message.', type: 'error' });
      return;
    }
    setShowMessageModal(false);
    setToast({ message: `Message envoyé à ${messageForm.parent}.`, type: 'success' });
    setMessageForm({ parent: '', body: '' });
  };

  const handleQuickAction = (label: string) => {
    if (label === 'Contacter un parent') setShowContactModal(true);
    else if (label === 'Planifier RDV') setShowRdvModal(true);
    else if (label === 'Envoyer message') setShowMessageModal(true);
    else if (label === 'Exporter') handleExport();
  };

  return (
    <>
      <PageHeader
        title="Espace parents"
        subtitle="Communication et suivi des familles — 2026–2027"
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
        <span className="sync-status"><i /> 680 familles synchronisées</span>
      </div>

      <section className="dashboard-kpi-grid">
        <StatCard label="Parents enregistrés" value="680" unit="" trendType="positive" trendLabel="+32" subLabel="cette année" icon={Users} variant="navy">
          <Sparkline data={[540, 570, 600, 625, 645, 660, 672, 680]} color="#0d2342" />
        </StatCard>
        <StatCard label="Parents actifs" value={String(activeCount)} unit="" trendType="positive" trendLabel="83%" subLabel="sur 680 enregistrés" icon={HeartHandshake} variant="green">
          <div className="progress-track"><div style={{ width: '83%' }} /></div>
        </StatCard>
        <StatCard label="Messages reçus" value="23" unit="" trendType="positive" trendLabel={`${unreadCount} non lus`} subLabel="aujourd'hui" icon={MessageSquare} variant="blue">
          <Sparkline data={[8, 12, 15, 18, 20, 21, 22, 23]} color="#2563eb" />
        </StatCard>
        <StatCard label="RDV planifiés" value="7" unit="" trendType="positive" trendLabel="cette semaine" subLabel={`${pendingRdv} en attente`} icon={CalendarClock} variant="gold" />
        <StatCard label="Satisfaction" value="4,6" unit="/5" trendType="positive" trendLabel="+0,2" subLabel="vs. trimestre dernier" icon={CheckCircle} variant="purple">
          <div className="progress-track"><div style={{ width: '92%' }} /></div>
        </StatCard>
        <StatCard label="Taux de réponse" value="87" unit="%" trendType="positive" trendLabel="+3,1%" subLabel="aux messages envoyés" icon={MessageSquare} variant="red" />
      </section>

      <section className="dashboard-bottom-grid">
        <SectionCard title="Annuaire des parents" subtitle="Rechercher et contacter les familles" action={<button className="text-button">Ajouter <span>↗</span></button>}>
          <label className="search-box parent-search" style={{ marginBottom: '16px' }}>
            <Search size={17} />
            <input value={parentSearch} onChange={(e) => setParentSearch(e.target.value)} placeholder="Rechercher un parent ou un élève..." aria-label="Rechercher un parent" />
          </label>
          <div className="parent-list">
            {filteredParents.length ? filteredParents.map((parent, i) => (
              <div className="parent-row" key={i}>
                <div className="parent-avatar">{parent.name.replace(/M\.|Mme|M\.\s&amp;\sMme/g, '').trim().charAt(0) || 'P'}</div>
                <div>
                  <strong>{parent.name}</strong>
                  <span>{parent.student} · {parent.class}</span>
                </div>
                <div className="parent-contact">
                  <Phone size={14} className="contact-icon" />
                  <Mail size={14} className="contact-icon" />
                </div>
                <Badge text={parent.status === 'actif' ? 'Actif' : 'Inactif'} variant={parent.status === 'actif' ? 'green' : 'gray'} />
              </div>
            )) : <div className="empty-state">Aucun parent trouvé.</div>}
          </div>
        </SectionCard>

        <SectionCard title="Demandes de rendez-vous" subtitle="Demandes en attente et confirmées">
          <div className="rdv-list">
            {rdvRequests.map((rdv, i) => (
              <div className="rdv-row" key={i}>
                <div className="rdv-icon"><CalendarClock size={16} /></div>
                <div><strong>{rdv.parent}</strong><span>{rdv.subject} · {rdv.date}</span></div>
                <Badge text={rdv.status} variant={rdv.status === 'confirmé' ? 'green' : 'gold'} />
              </div>
            ))}
          </div>
        </SectionCard>
      </section>

      <SectionCard title="Messages reçus" subtitle="Conversations récentes avec les parents" action={<button className="text-button"><MessageSquare size={14} /> Voir tout <span>↗</span></button>}>
        <div className="message-list">
          {messages.map((msg, i) => (
            <div className={`message-row ${msg.unread ? 'unread' : ''}`} key={i}>
              {msg.unread && <div className="unread-dot" />}
              <div>
                <strong>{msg.parent}</strong>
                <p>{msg.preview}</p>
                <time>{msg.time}</time>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      <Modal
        open={showContactModal}
        onClose={() => setShowContactModal(false)}
        title="Contacter un parent"
        subtitle="Choisissez le canal de communication"
        width={480}
        footer={
          <>
            <button className="modal-btn modal-btn-secondary" onClick={() => setShowContactModal(false)}>Annuler</button>
            <button className="modal-btn modal-btn-primary" onClick={handleContact}><HeartHandshake size={15} /> Contacter</button>
          </>
        }
      >
        <div className="modal-form-grid">
          <div className="modal-field full">
            <label htmlFor="csrt-parents-227">Parent</label>
            <select id="csrt-parents-227" value={contactForm.parent} onChange={(e) => setContactForm({ ...contactForm, parent: e.target.value })}>
              <option value="">Sélectionner un parent...</option>
              {parents.map((p) => <option key={p.name} value={p.name}>{p.name} — {p.student}</option>)}
            </select>
          </div>
          <div className="modal-field full">
            <label htmlFor="csrt-parents-234">Canal</label>
            <select id="csrt-parents-234" value={contactForm.channel} onChange={(e) => setContactForm({ ...contactForm, channel: e.target.value })}>
              <option>Téléphone</option>
              <option>Email</option>
              <option>SMS</option>
            </select>
          </div>
        </div>
      </Modal>

      <Modal
        open={showRdvModal}
        onClose={() => setShowRdvModal(false)}
        title="Planifier un rendez-vous"
        subtitle="Programmer une rencontre avec un parent"
        width={480}
        footer={
          <>
            <button className="modal-btn modal-btn-secondary" onClick={() => setShowRdvModal(false)}>Annuler</button>
            <button className="modal-btn modal-btn-primary" onClick={handleRdv}><CalendarClock size={15} /> Planifier</button>
          </>
        }
      >
        <div className="modal-form-grid">
          <div className="modal-field full">
            <label htmlFor="csrt-parents-259">Parent</label>
            <select id="csrt-parents-259" value={rdvForm.parent} onChange={(e) => setRdvForm({ ...rdvForm, parent: e.target.value })}>
              <option value="">Sélectionner un parent...</option>
              {parents.map((p) => <option key={p.name} value={p.name}>{p.name}</option>)}
            </select>
          </div>
          <div className="modal-field full">
            <label htmlFor="csrt-parents-266">Sujet</label>
            <input id="csrt-parents-266" type="text" value={rdvForm.subject} onChange={(e) => setRdvForm({ ...rdvForm, subject: e.target.value })} placeholder="ex: Bulletin trimestre 1" />
          </div>
          <div className="modal-field full">
            <label htmlFor="csrt-parents-270">Date</label>
            <input id="csrt-parents-270" type="date" value={rdvForm.date} onChange={(e) => setRdvForm({ ...rdvForm, date: e.target.value })} />
          </div>
        </div>
      </Modal>

      <Modal
        open={showMessageModal}
        onClose={() => setShowMessageModal(false)}
        title="Envoyer un message"
        subtitle="Écrire à un parent"
        width={520}
        footer={
          <>
            <button className="modal-btn modal-btn-secondary" onClick={() => setShowMessageModal(false)}>Annuler</button>
            <button className="modal-btn modal-btn-primary" onClick={handleSendMessage}><MessageSquare size={15} /> Envoyer</button>
          </>
        }
      >
        <div className="modal-form-grid">
          <div className="modal-field full">
            <label htmlFor="csrt-parents-291">Parent</label>
            <select id="csrt-parents-291" value={messageForm.parent} onChange={(e) => setMessageForm({ ...messageForm, parent: e.target.value })}>
              <option value="">Sélectionner un parent...</option>
              {parents.map((p) => <option key={p.name} value={p.name}>{p.name}</option>)}
            </select>
          </div>
          <div className="modal-field full">
            <label htmlFor="csrt-parents-298">Message</label>
            <textarea id="csrt-parents-298" className="form-textarea" value={messageForm.body} onChange={(e) => setMessageForm({ ...messageForm, body: e.target.value })} placeholder="Tapez votre message..." maxLength={480} />
          </div>
        </div>
      </Modal>

      {toast && (
        <div className={`toast toast-${toast.type}`}>
          {toast.type === 'success' && <CheckCircle size={18} />}
          {toast.type === 'error' && <X size={18} />}
          {toast.type === 'info' && <MessageSquare size={18} />}
          {toast.message}
        </div>
      )}
    </>
  );
}
