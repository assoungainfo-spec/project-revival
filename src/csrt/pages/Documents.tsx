import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle,
  Download,
  Eye,
  FileText,
  Filter,
  FolderOpen,
  GraduationCap,
  Layers,
  Plus,
  Search,
  Upload,
  X,
  Zap,
} from 'lucide-react';
import { PageHeader, StatCard, SectionCard, Badge, Sparkline, Modal } from '@/csrt/components/shared';
import { students as allStudents, schoolClasses, documentTemplates, type Student } from '@/lib/schoolData';
import { calculateStudentResult, formatDate } from '@/lib/gradeCalc';

type Doc = {
  name: string;
  category: string;
  size: string;
  date: string;
  status: 'validé' | 'en attente' | 'archivé';
};

const documents: Doc[] = [
  { name: 'Bulletin T1 — Grâce Mavoungou', category: 'Bulletin', size: '240 Ko', date: '21 sept.', status: 'validé' },
  { name: 'Bulletin T1 — David Ngoma', category: 'Bulletin', size: '238 Ko', date: '21 sept.', status: 'validé' },
  { name: 'Contrat transport — Bus 01', category: 'Contrat', size: '1,2 Mo', date: '18 sept.', status: 'validé' },
  { name: 'Facture cantine — Septembre', category: 'Facture', size: '850 Ko', date: '15 sept.', status: 'validé' },
  { name: 'Certificat scolarité — Sarah Loemba', category: 'Certificat', size: '120 Ko', date: '14 sept.', status: 'en attente' },
  { name: 'Convention parents — Eric Bouity', category: 'Convention', size: '340 Ko', date: '13 sept.', status: 'validé' },
  { name: 'Reçu paiement — Naomi Mboussi', category: 'Reçu', size: '95 Ko', date: '12 sept.', status: 'validé' },
  { name: 'Bulletin T1 — Junior Nganga', category: 'Bulletin', size: '242 Ko', date: '11 sept.', status: 'archivé' },
];

const categories = ['Tous', 'Bulletin', 'Contrat', 'Facture', 'Certificat', 'Convention', 'Reçu', 'Attestation', 'Inscription'];

type Toast = { message: string; type: 'success' | 'error' | 'info' } | null;

export default function Documents() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Tous');
  const [toast, setToast] = useState<Toast>(null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showNewDocModal, setShowNewDocModal] = useState(false);
  const [showCategoriesModal, setShowCategoriesModal] = useState(false);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [showBatchModal, setShowBatchModal] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<{ student: Student; templateName: string } | null>(null);
  const [uploadFile, setUploadFile] = useState<string>('');
  const [newDocForm, setNewDocForm] = useState({ name: '', category: 'Bulletin' });
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const filtered = documents.filter((d) => {
    const matchesQuery = !query || d.name.toLowerCase().includes(query.toLowerCase());
    const matchesCat = category === 'Tous' || d.category === category;
    return matchesQuery && matchesCat;
  });

  const handleExport = () => {
    void import('@/lib/export').then(({ exportPDF }) => {
      exportPDF('documents_2026_2027', 'Documents — 2026/2027', 'Bibliothèque de documents', [
        { header: 'Document', accessor: (d: Doc) => d.name },
        { header: 'Catégorie', accessor: (d: Doc) => d.category },
        { header: 'Taille', accessor: (d: Doc) => d.size },
        { header: 'Date', accessor: (d: Doc) => d.date },
        { header: 'Statut', accessor: (d: Doc) => d.status },
      ], filtered);
    });
    setToast({ message: 'Export PDF généré.', type: 'success' });
  };

  const handleUpload = () => {
    if (!uploadFile.trim()) {
      setToast({ message: 'Veuillez sélectionner un fichier.', type: 'error' });
      return;
    }
    setShowUploadModal(false);
    setToast({ message: `Fichier « ${uploadFile} » téléversé.`, type: 'success' });
    setUploadFile('');
  };

  const handleNewDoc = () => {
    if (!newDocForm.name.trim()) {
      setToast({ message: 'Veuillez renseigner le nom du document.', type: 'error' });
      return;
    }
    setShowNewDocModal(false);
    setToast({ message: `Document « ${newDocForm.name} » créé dans ${newDocForm.category}.`, type: 'success' });
    setNewDocForm({ name: '', category: 'Bulletin' });
  };

  const openPreview = (student: Student, templateName: string) => {
    setPreviewDoc({ student, templateName });
    setShowPreviewModal(true);
  };

  const handleGeneratePDF = () => {
    setToast({ message: `Document généré en PDF pour ${previewDoc?.student.firstName}.`, type: 'success' });
    setShowPreviewModal(false);
  };

  const handleBatchGenerate = (className: string, docType: string) => {
    const count = allStudents.filter((s) => s.className === className).length;
    setShowBatchModal(false);
    setToast({ message: `${count} ${docType}s générés pour ${className}.`, type: 'success' });
  };

  const handleQuickAction = (label: string) => {
    if (label === 'Téléverser') setShowUploadModal(true);
    else if (label === 'Nouveau modèle') setShowNewDocModal(true);
    else if (label === 'Modèles') setShowTemplateModal(true);
    else if (label === 'Génération en lot') setShowBatchModal(true);
    else if (label === 'Exporter') handleExport();
  };

  const quickActions = [
    { label: 'Téléverser', icon: Upload, tone: 'blue' as const },
    { label: 'Nouveau modèle', icon: Plus, tone: 'green' as const },
    { label: 'Modèles', icon: Layers, tone: 'gold' as const },
    { label: 'Génération en lot', icon: Zap, tone: 'purple' as const },
    { label: 'Exporter', icon: Download, tone: 'sky' as const },
  ];

  return (
    <>
      <PageHeader
        title="Documents"
        subtitle="Modèles intelligents, génération automatique et bibliothèque — 2026–2027"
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
        <span className="sync-status"><i /> {documents.length + allStudents.length} documents archivés</span>
      </div>

      <section className="dashboard-kpi-grid">
        <StatCard label="Documents totaux" value={String(documents.length + allStudents.length)} unit="" trendType="positive" trendLabel={`+${allStudents.length}`} subLabel="cette année" icon={FileText} variant="navy">
          <Sparkline data={[400, 600, 750, 850, 950, 1050, 1150, 1247]} color="#0d2342" />
        </StatCard>
        <StatCard label="Bulletins générés" value={String(allStudents.length)} unit="" trendType="positive" trendLabel="T1" subLabel="génération automatique" icon={FileText} variant="green">
          <div className="progress-track"><div style={{ width: '100%' }} /></div>
        </StatCard>
        <StatCard label="En attente" value="1" unit="" trendType="warning" trendLabel="À valider" subLabel="certificats" icon={Filter} variant="gold" />
        <StatCard label="Modèles actifs" value={String(documentTemplates.length)} unit="" trendType="positive" trendLabel="Avec champs dynamiques" subLabel="documents intelligents" icon={Layers} variant="blue" />
        <StatCard label="Reçus émis" value={String(allStudents.filter(s => s.payments.some(p => p.status === 'payé')).length)} unit="" trendType="positive" trendLabel="paiements à jour" icon={FileText} variant="purple" />
        <StatCard label="Espace utilisé" value="2,4" unit="Go" trendType="warning" trendLabel="24% / 10 Go" subLabel="stockage cloud" icon={FolderOpen} variant="red">
          <div className="progress-track"><div style={{ width: '24%' }} /></div>
        </StatCard>
      </section>

      {/* Document Templates */}
      <SectionCard
        title="Modèles de documents intelligents"
        subtitle="Importez vos modèles avec champs dynamiques — génération automatique"
        action={<button className="text-button" onClick={() => setShowTemplateModal(true)}><Layers size={14} /> Gérer les modèles <span>→</span></button>}
      >
        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Modèle</th>
                <th>Type</th>
                <th>Champs dynamiques</th>
                <th>Statut</th>
                <th>Modifié</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {documentTemplates.map((tpl) => (
                <tr key={tpl.id}>
                  <td>
                    <div className="cell-student">
                      <div className="cell-avatar"><FileText size={14} /></div>
                      <div><strong>{tpl.name}</strong><span>{tpl.description}</span></div>
                    </div>
                  </td>
                  <td><Badge text={tpl.type} variant="blue" /></td>
                  <td>
                    <div className="demo-field-chips">
                      {tpl.fields.slice(0, 3).map((f) => <span key={f} className="demo-field-chip">{f}</span>)}
                      {tpl.fields.length > 3 && <span className="demo-field-chip">+{tpl.fields.length - 3}</span>}
                    </div>
                  </td>
                  <td><Badge text={tpl.status} variant="green" /></td>
                  <td><span style={{ fontSize: 12, color: 'var(--gray-400)' }}>{formatDate(tpl.modified)}</span></td>
                  <td>
                    <div className="row-actions">
                      <button className="action-btn approve" title="Aperçu" onClick={() => { if (allStudents[0]) openPreview(allStudents[0], tpl.name); }}><Eye size={14} /></button>
                      <button className="action-btn" title="Utiliser" style={{ background: 'rgba(37,99,235,.08)', color: '#2563eb' }} onClick={() => { if (allStudents[0]) openPreview(allStudents[0], tpl.name); }}><Zap size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* Document Library */}
      <SectionCard title="Bibliothèque de documents" subtitle="Rechercher et filtrer les documents archivés" action={<button className="text-button" onClick={handleExport}><Download size={14} /> Exporter <span>↗</span></button>}>
        <div className="filter-bar">
          <label className="search-box filter-search">
            <Search size={17} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Rechercher un document..." aria-label="Rechercher" />
          </label>
          <div className="filter-chips">
            {categories.map((c) => (
              <button key={c} className={`filter-chip ${category === c ? 'active' : ''}`} onClick={() => setCategory(c)}>{c}</button>
            ))}
          </div>
        </div>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Document</th>
                <th>Catégorie</th>
                <th>Taille</th>
                <th>Date</th>
                <th>Statut</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length ? filtered.map((d, i) => (
                <tr key={i}>
                  <td>
                    <div className="cell-student">
                      <div className="cell-avatar"><FileText size={14} /></div>
                      <div><strong>{d.name}</strong></div>
                    </div>
                  </td>
                  <td><Badge text={d.category} variant="blue" /></td>
                  <td>{d.size}</td>
                  <td>{d.date}</td>
                  <td><Badge text={d.status === 'validé' ? 'Validé' : d.status === 'en attente' ? 'En attente' : 'Archivé'} variant={d.status === 'validé' ? 'green' : d.status === 'en attente' ? 'gold' : 'gray'} /></td>
                </tr>
              )) : (
                <tr><td colSpan={5}><div className="empty-state">Aucun document trouvé.</div></td></tr>
              )}
            </tbody>
          </table>
        </div>
      </SectionCard>

      <div className="demo-help-banner">
        <div className="demo-help-icon"><FileText size={20} /></div>
        <div>
          <strong>Documents intelligents</strong>
          <p>Importez vos modèles de documents (bulletins, certificats, reçus) et ajoutez des champs dynamiques comme {'{{NOM_ELEVE}}'}, {'{{MATRICULE}}'}, {'{{MOYENNE}}'}. Le logiciel remplace automatiquement ces champs par les informations de chaque élève lors de la génération.</p>
        </div>
      </div>

      {/* Modal: Téléverser */}
      <Modal
        open={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        title="Téléverser un document"
        subtitle="Importez un fichier depuis votre appareil"
        width={480}
        footer={
          <>
            <button className="modal-btn modal-btn-secondary" onClick={() => setShowUploadModal(false)}>Annuler</button>
            <button className="modal-btn modal-btn-primary" onClick={handleUpload}><Upload size={15} /> Téléverser</button>
          </>
        }
      >
        <div className="modal-form-grid">
          <div className="modal-field full">
            <label htmlFor="csrt-documents-291">Fichier (PDF, DOCX, XLSX, PPTX, JPG, PNG)</label>
            <input id="csrt-documents-291"
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.xlsx,.pptx,.jpg,.jpeg,.png"
              onChange={(e) => setUploadFile(e.target.files?.[0]?.name || '')}
              style={{ padding: '8px', fontSize: '13px' }}
            />
          </div>
          {uploadFile && (
            <div className="modal-field full">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 12px', background: 'var(--gray-50)', borderRadius: '8px' }}>
                <FileText size={18} color="#2563eb" />
                <strong style={{ fontSize: '13px' }}>{uploadFile}</strong>
              </div>
            </div>
          )}
        </div>
      </Modal>

      {/* Modal: Nouveau modèle */}
      <Modal
        open={showNewDocModal}
        onClose={() => setShowNewDocModal(false)}
        title="Nouveau modèle de document"
        subtitle="Créer un modèle avec champs dynamiques"
        width={480}
        footer={
          <>
            <button className="modal-btn modal-btn-secondary" onClick={() => setShowNewDocModal(false)}>Annuler</button>
            <button className="modal-btn modal-btn-primary" onClick={handleNewDoc}><Plus size={15} /> Créer</button>
          </>
        }
      >
        <div className="modal-form-grid">
          <div className="modal-field full">
            <label htmlFor="csrt-documents-327">Nom du modèle *</label>
            <input id="csrt-documents-327" type="text" value={newDocForm.name} onChange={(e) => setNewDocForm({ ...newDocForm, name: e.target.value })} placeholder="ex: Certificat de scolarité" autoFocus />
          </div>
          <div className="modal-field full">
            <label htmlFor="csrt-documents-331">Type</label>
            <select id="csrt-documents-331" value={newDocForm.category} onChange={(e) => setNewDocForm({ ...newDocForm, category: e.target.value })}>
              {categories.filter((c) => c !== 'Tous').map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="modal-field full">
            <span className="modal-field-label">Champs dynamiques disponibles</span>
            <div className="demo-field-chips">
              {['{{NOM_ELEVE}}', '{{PRENOM_ELEVE}}', '{{MATRICULE}}', '{{CLASSE}}', '{{ANNEE_SCOLAIRE}}', '{{MOYENNE}}', '{{POURCENTAGE}}', '{{RANG}}', '{{NOM_PARENT}}', '{{TELEPHONE_PARENT}}', '{{DATE}}', '{{NOM_ECOLE}}', '{{LOGO_ECOLE}}'].map((f) => (
                <span key={f} className="demo-field-chip">{f}</span>
              ))}
            </div>
          </div>
        </div>
      </Modal>

      {/* Modal: Catégories */}
      <Modal
        open={showCategoriesModal}
        onClose={() => setShowCategoriesModal(false)}
        title="Catégories de documents"
        subtitle="Organisez la bibliothèque par type"
        width={480}
        footer={<button className="modal-btn modal-btn-secondary" onClick={() => setShowCategoriesModal(false)}>Fermer</button>}
      >
        <div className="modal-list">
          {categories.filter((c) => c !== 'Tous').map((cat) => {
            const count = documents.filter((d) => d.category === cat).length;
            return (
              <div className="modal-list-item" key={cat}>
                <div className="modal-list-icon" style={{ background: 'rgba(37,99,235,.1)', color: '#2563eb' }}><FolderOpen size={18} /></div>
                <div style={{ flex: 1 }}>
                  <strong>{cat}</strong>
                  <span>{count} document{count > 1 ? 's' : ''}</span>
                </div>
                <Badge text={String(count)} variant="blue" />
              </div>
            );
          })}
        </div>
      </Modal>

      {/* Modal: Template Manager */}
      <Modal
        open={showTemplateModal}
        onClose={() => setShowTemplateModal(false)}
        title="Modèles de documents"
        subtitle="Bibliothèque de modèles avec champs dynamiques"
        width={620}
        footer={
          <>
            <button className="modal-btn modal-btn-secondary" onClick={() => setShowTemplateModal(false)}>Fermer</button>
            <button className="modal-btn modal-btn-primary" onClick={() => { setShowTemplateModal(false); setShowNewDocModal(true); }}><Upload size={15} /> Importer un modèle</button>
          </>
        }
      >
        <div className="modal-list">
          {documentTemplates.map((tpl) => (
            <div className="modal-list-item" key={tpl.id}>
              <div className="modal-list-icon" style={{ background: 'rgba(37,99,235,.1)', color: '#2563eb' }}><FileText size={18} /></div>
              <div style={{ flex: 1 }}>
                <strong>{tpl.name}</strong>
                <span>{tpl.type} · {tpl.fields.length} champs dynamiques · Modifié le {formatDate(tpl.modified)}</span>
                <div className="demo-field-chips" style={{ marginTop: 8 }}>
                  {tpl.fields.slice(0, 4).map((f) => <span key={f} className="demo-field-chip">{f}</span>)}
                  {tpl.fields.length > 4 && <span className="demo-field-chip">+{tpl.fields.length - 4}</span>}
                </div>
              </div>
              <div className="row-actions">
                <button className="action-btn approve" title="Aperçu" onClick={() => { setShowTemplateModal(false); if (allStudents[0]) openPreview(allStudents[0], tpl.name); }}><Eye size={14} /></button>
              </div>
            </div>
          ))}
        </div>
      </Modal>

      {/* Modal: Batch Generation */}
      <Modal
        open={showBatchModal}
        onClose={() => setShowBatchModal(false)}
        title="Génération en lot"
        subtitle="Générez des documents pour toute une classe"
        width={520}
        footer={
          <>
            <button className="modal-btn modal-btn-secondary" onClick={() => setShowBatchModal(false)}>Annuler</button>
            <button className="modal-btn modal-btn-primary" onClick={() => handleBatchGenerate('6e A', 'certificat')}><Download size={15} /> Générer</button>
          </>
        }
      >
        <div className="modal-form-grid">
          <div className="modal-field">
            <label htmlFor="csrt-documents-423">Classe</label>
            <select id="csrt-documents-423" defaultValue="6e A">
              {schoolClasses.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="modal-field">
            <label htmlFor="csrt-documents-429">Type de document</label>
            <select id="csrt-documents-429" defaultValue="Certificat de scolarité">
              <option>Certificat de scolarité</option>
              <option>Bulletin de notes</option>
              <option>Reçu de paiement</option>
              <option>Attestation de fréquentation</option>
            </select>
          </div>
          <div className="modal-field full">
            <label htmlFor="csrt-documents-438">Format de sortie</label>
            <select id="csrt-documents-438">
              <option>PDF regroupé (un seul fichier)</option>
              <option>Fichiers séparés (un PDF par élève)</option>
            </select>
          </div>
          <div className="modal-field full">
            <div className="modal-success">
              <CheckCircle size={16} /> {allStudents.length} élèves seront traités
            </div>
          </div>
        </div>
      </Modal>

      {/* Modal: Document Preview */}
      <Modal
        open={showPreviewModal}
        onClose={() => setShowPreviewModal(false)}
        title="Prévisualisation du document"
        subtitle={previewDoc ? `${previewDoc.templateName} — ${previewDoc.student.firstName} ${previewDoc.student.lastName}` : ''}
        width={600}
        footer={
          <>
            <button className="modal-btn modal-btn-secondary" onClick={() => setShowPreviewModal(false)}>Fermer</button>
            <button className="modal-btn modal-btn-primary" onClick={handleGeneratePDF}><Download size={15} /> Générer PDF</button>
          </>
        }
      >
        {previewDoc && (() => {
          const s = previewDoc.student;
          const r = calculateStudentResult(s, allStudents);
          return (
            <div className="demo-preview-doc">
              <div className="demo-preview-header">
                <div className="demo-bulletin-logo"><GraduationCap size={24} /></div>
                <div>
                  <strong>Complexe Scolaire Renaissance · Tondo</strong>
                  <span>{previewDoc.templateName}</span>
                </div>
              </div>
              <div className="demo-preview-body">
                <p>Nous soussignés, Complexe Scolaire Renaissance de Tondo, attestons que :</p>
                <div className="demo-preview-fields">
                  <div><span>Nom:</span><strong>{s.lastName}</strong></div>
                  <div><span>Prénom:</span><strong>{s.firstName}</strong></div>
                  <div><span>Matricule:</span><strong>{s.matricule}</strong></div>
                  <div><span>Classe:</span><strong>{s.className}</strong></div>
                  <div><span>Année scolaire:</span><strong>{s.schoolYear}</strong></div>
                  {previewDoc.templateName.includes('Bulletin') && (
                    <>
                      <div><span>Moyenne:</span><strong>{r.generalAverage.toFixed(2)}/20</strong></div>
                      <div><span>Pourcentage:</span><strong>{r.percentage}%</strong></div>
                      <div><span>Rang:</span><strong>{r.rank}/{r.totalStudents}</strong></div>
                    </>
                  )}
                  <div><span>Date:</span><strong>{formatDate(new Date().toISOString())}</strong></div>
                </div>
                <p>En foi de quoi le présent document est délivré pour servir et valoir ce que de droit.</p>
              </div>
              <div className="demo-bulletin-footer">
                <div><span>Le Directeur</span><div className="demo-bulletin-sign" /></div>
                <div className="demo-bulletin-stamp">
                  <div className="demo-bulletin-stamp-circle"><GraduationCap size={22} /><span>C.S.R.T.</span></div>
                </div>
              </div>
            </div>
          );
        })()}
      </Modal>

      {toast && (
        <div className={`toast toast-${toast.type}`}>
          {toast.type === 'success' && <CheckCircle size={18} />}
          {toast.type === 'error' && <X size={18} />}
          {toast.type === 'info' && <FileText size={18} />}
          {toast.message}
        </div>
      )}
    </>
  );
}
