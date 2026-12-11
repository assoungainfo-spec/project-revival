import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import {
  ArrowRight,
  BookOpen,
  CheckCircle,
  Eye,
  EyeOff,
  GraduationCap,
  HeartHandshake,
  Lock,
  Mail,
  ShieldCheck,
  UserCog,
  Users,
  Wallet,
  ClipboardList,
  Clock,
} from 'lucide-react';

type Role = {
  id: string;
  label: string;
  description: string;
  icon: typeof ShieldCheck;
  color: string;
  permissions: string[];
};

const roles: Role[] = [
  { id: 'admin', label: 'Administrateur', description: 'Accès complet au système', icon: ShieldCheck, color: '#dc2626', permissions: ['Tous les modules', 'Utilisateurs & rôles', 'Configuration', 'Sauvegardes'] },
  { id: 'dg', label: 'Directeur Général', description: 'Direction et supervision', icon: GraduationCap, color: '#0d2342', permissions: ['Tableau de bord', 'Tous les rapports', 'Validation dossiers', 'Personnel'] },
  { id: 'detudes', label: "Directeur d'Études", description: 'Programmes et pédagogie', icon: BookOpen, color: '#2563eb', permissions: ['Notes & bulletins', 'Classes & matières', 'Emplois du temps', 'Conseils de classe'] },
  { id: 'scolarite', label: 'Scolarité', description: 'Inscriptions et dossiers', icon: ClipboardList, color: '#d97706', permissions: ['Inscriptions', 'Dossiers élèves', 'Cartes scolaires', 'Documents'] },
  { id: 'secretariat', label: 'Secrétariat', description: 'Communication et accueil', icon: UserCog, color: '#059669', permissions: ['Communications SMS', 'Documents', 'Espace parents', 'Rendez-vous'] },
  { id: 'comptable', label: 'Comptable', description: 'Finances et paiements', icon: Wallet, color: '#7c3aed', permissions: ['Paiements & reçus', 'Rapports financiers', 'Cantine', 'Transport'] },
  { id: 'surveillant', label: 'Surveillant', description: 'Discipline et présence', icon: Users, color: '#0ea5e9', permissions: ['Absences & présences', 'Emplois du temps', 'Cantine', 'Transport'] },
  { id: 'parent', label: 'Parent', description: 'Suivi de votre enfant', icon: HeartHandshake, color: '#db2777', permissions: ['Notes & bulletins', 'Paiements', 'Communications', 'Cantine & transport'] },
];

export default function Login({ onLogin }: { onLogin: (role: Role) => void }) {
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [creationMode, setCreationMode] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRole) {
      setError('Veuillez sélectionner votre poste pour continuer.');
      return;
    }
    if (!email.trim() || !password.trim()) {
      setError('Veuillez renseigner votre email et mot de passe.');
      return;
    }
    setError('');
    setLoading(true);
    void signIn(selectedRole);
  };

  const signIn = async (role: Role) => {
    const creds = { email: email.trim(), password };
    const { error: authError } = creationMode
      ? await supabase.auth.signUp({ ...creds, options: { emailRedirectTo: window.location.origin } })
      : await supabase.auth.signInWithPassword(creds);
    setLoading(false);
    if (authError) {
      setError(creationMode ? 'Impossible de créer le compte. Vérifiez l\'email et un mot de passe d\'au moins 6 caractères.' : 'Email ou mot de passe incorrect.');
      return;
    }
    const { data } = await supabase.auth.getSession();
    if (!data.session) {
      setError('Compte créé. Confirmez votre adresse via l\'email reçu, puis connectez-vous.');
      setCreationMode(false);
      return;
    }
    onLogin(role);
  };

  const fillDemo = (role: Role) => {
    setSelectedRole(role);
    setError('');
  };

  return (
    <div className="login-page">
      <div className="login-bg-grid" />
      <div className="login-bg-glow login-glow-1" />
      <div className="login-bg-glow login-glow-2" />

      <div className="login-container">
        {/* Left panel — branding with photo */}
        <div className="login-left">
          <div className="login-left-photo" />
          <div className="login-left-overlay" />

          <div className="login-left-content">
            <div className="login-brand-row">
              <div className="login-brand-mark">
                <img src="/photo_2026-09-18_05-59-50.jpg" alt="Logo C.S.R.T." />
              </div>
              <div>
                <div className="login-brand-name">C.S.R.T.</div>
                <div className="login-brand-caption">Complexe Scolaire Renaissance de Tondo</div>
              </div>
            </div>

            <div className="login-hero">
              <div className="login-hero-badge">
                <CheckCircle size={14} /> Année scolaire 2026–2027 en cours
              </div>
              <h1>Plateforme de gestion<br />scolaire intégrée</h1>
              <p>Administration, pédagogie, finances, communication — une seule plateforme pour piloter votre établissement de A à Z.</p>
            </div>

            <div className="login-features">
              <div className="login-feature">
                <div className="login-feature-icon"><Users size={16} /></div>
                <div><strong>1 247 élèves</strong> · 680 familles suivies en temps réel</div>
              </div>
              <div className="login-feature">
                <div className="login-feature-icon"><Wallet size={16} /></div>
                <div><strong>Paiements, bulletins, présences</strong> et transport centralisés</div>
              </div>
              <div className="login-feature">
                <div className="login-feature-icon"><ShieldCheck size={16} /></div>
                <div><strong>8 postes connectés</strong> avec accès sécurisé par rôle</div>
              </div>
            </div>

            <div className="login-left-footer">
              <div className="login-stat">
                <strong>1 247</strong>
                <span>Élèves</span>
              </div>
              <div className="login-stat-divider" />
              <div className="login-stat">
                <strong>68</strong>
                <span>Personnels</span>
              </div>
              <div className="login-stat-divider" />
              <div className="login-stat">
                <strong>680</strong>
                <span>Familles</span>
              </div>
              <div className="login-stat-divider" />
              <div className="login-stat">
                <strong>98,4%</strong>
                <span>Satisfaction</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right panel — form */}
        <div className="login-right">
          <div className="login-form-wrap">
            <div className="login-form-header">
              <div className="login-form-badge">
                <ShieldCheck size={13} /> Espace sécurisé
              </div>
              <h2>Connexion</h2>
              <p>Sélectionnez votre poste puis identifiez-vous avec vos identifiants C.S.R.T.</p>
            </div>

            {/* Role selector */}
            <div className="login-role-section">
              <div className="login-section-row">
                <span className="login-section-label">Sélectionnez votre poste</span>
                <span className="login-section-count">{roles.length} postes disponibles</span>
              </div>
              <div className="login-role-grid">
                {roles.map((role) => {
                  const Icon = role.icon;
                  const isActive = selectedRole?.id === role.id;
                  return (
                    <button
                      type="button"
                      key={role.id}
                      className={`login-role-card ${isActive ? 'login-role-active' : ''}`}
                      onClick={() => { setSelectedRole(role); setError(''); }}
                      style={isActive ? { borderColor: role.color, background: `${role.color}08` } : undefined}
                    >
                      <div className="login-role-icon" style={{ background: `${role.color}15`, color: role.color }}>
                        <Icon size={18} />
                      </div>
                      <div className="login-role-text">
                        <strong>{role.label}</strong>
                        <span>{role.description}</span>
                      </div>
                      <div className="login-role-radio" style={isActive ? { borderColor: role.color } : undefined}>
                        {isActive && <span style={{ background: role.color }} />}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Selected role permissions preview */}
              {selectedRole && (
                <div className="login-role-preview" style={{ borderColor: `${selectedRole.color}30` }}>
                  <div className="login-role-preview-header">
                    <div className="login-role-preview-icon" style={{ background: `${selectedRole.color}15`, color: selectedRole.color }}>
                      <selectedRole.icon size={16} />
                    </div>
                    <div>
                      <strong>{selectedRole.label}</strong>
                      <span>Accès aux modules suivants :</span>
                    </div>
                  </div>
                  <div className="login-role-perms">
                    {selectedRole.permissions.map((perm) => (
                      <span key={perm} className="login-role-perm" style={{ background: `${selectedRole.color}0a`, color: selectedRole.color }}>
                        <CheckCircle size={11} /> {perm}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Login form */}
            <form className="login-form" onSubmit={handleSubmit}>
              <div className="login-field">
                <label htmlFor="csrt-login-218">Adresse email professionnelle</label>
                <div className="login-input-wrap">
                  <Mail size={17} className="login-input-icon" />
                  <input id="csrt-login-218"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="prenom.nom@csrt.cg"
                    autoComplete="email"
                  />
                </div>
              </div>

              <div className="login-field">
                <label htmlFor="csrt-login-232">Mot de passe</label>
                <div className="login-input-wrap">
                  <Lock size={17} className="login-input-icon" />
                  <input id="csrt-login-232"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete="current-password"
                  />
                  <button type="button" className="login-input-toggle" onClick={() => setShowPassword(!showPassword)}>
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="login-form-options">
                <label className="login-remember">
                  <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} /> <span>Se souvenir de moi</span>
                </label>
                <button type="button" className="login-forgot" onClick={() => { setCreationMode(!creationMode); setError(''); }}>{creationMode ? 'J\'ai déjà un compte' : 'Créer un compte'}</button>
              </div>

              {error && <div className="login-error"><ShieldCheck size={16} /> {error}</div>}

              <button type="submit" className={`login-submit ${loading ? 'login-submit-loading' : ''}`} disabled={loading}>
                {loading ? (
                  <><span className="login-spinner" /> Authentification en cours...</>
                ) : (
                  <>{creationMode ? 'Créer mon compte' : 'Se connecter'} en tant que {selectedRole?.label ?? '...'} <ArrowRight size={18} /></>
                )}
              </button>
            </form>

            {/* Demo access */}
            <div className="login-demo">
              <div className="login-demo-header">
                <Clock size={13} /> Accès démo rapide
              </div>
              <div className="login-demo-chips">
                {roles.slice(0, 4).map((role) => (
                  <button key={role.id} className="login-demo-chip" onClick={() => fillDemo(role)}>
                    {role.label}
                  </button>
                ))}
                <button className="login-demo-chip login-demo-more" onClick={() => roles.slice(4).forEach((r) => fillDemo(r))}>
                  Autres postes...
                </button>
              </div>
            </div>

            <div className="login-form-footer">
              <ShieldCheck size={14} />
              <span>Connexion chiffrée SSL · C.S.R.T. Management v1.0</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
