import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { lovable } from '@/integrations/lovable';
import { ArrowRight, CheckCircle, Clock, Eye, EyeOff, Lock, Mail, ShieldCheck, Users, Wallet } from 'lucide-react';
import { useAppContext } from '@/csrt/appContext';
import { getStoredRole, roles, type Role } from '@/csrt/navigation';
import { SafeImage } from '@/csrt/components/SafeImage';

export default function Login({ onLogin }: { onLogin: (role: Role) => void }) {
  const { demoMode, identity } = useAppContext();
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [creationMode, setCreationMode] = useState(false);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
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
    const credentials = { email: email.trim(), password };
    const { error: authError } = creationMode
      ? await supabase.auth.signUp({ ...credentials, options: { emailRedirectTo: window.location.origin } })
      : await supabase.auth.signInWithPassword(credentials);
    setLoading(false);
    if (authError) {
      setError(creationMode ? 'Impossible de créer le compte. Vérifiez l’email et un mot de passe d’au moins 6 caractères.' : 'Email ou mot de passe incorrect.');
      return;
    }
    const { data } = await supabase.auth.getSession();
    if (!data.session) {
      setError('Compte créé. Confirmez votre adresse via l’email reçu, puis connectez-vous.');
      setCreationMode(false);
      return;
    }
    onLogin(role);
  };

  useEffect(() => {
    setSelectedRole(getStoredRole());
    const { data: subscription } = supabase.auth.onAuthStateChange((event, session) => {
      const role = selectedRole ?? getStoredRole();
      if (session && role && (event === 'SIGNED_IN' || event === 'INITIAL_SESSION')) onLogin(role);
    });
    return () => subscription.subscription.unsubscribe();
  }, [onLogin, selectedRole]);

  const signInWithProvider = async () => {
    if (!selectedRole) {
      setError('Sélectionnez votre poste avant de continuer avec Google.');
      return;
    }
    setError('');
    window.localStorage.setItem('school-selected-role', selectedRole.id);
    const result = await lovable.auth.signInWithOAuth('google', { redirect_uri: window.location.origin });
    if (result?.error) setError('Connexion impossible avec ce service. Réessayez.');
  };

  return (
    <div className="login-page">
      <div className="login-bg-grid" />
      <div className="login-bg-glow login-glow-1" />
      <div className="login-bg-glow login-glow-2" />

      <div className="login-container">
        <div className="login-left">
          <div className="login-left-overlay" />
          <div className="login-left-content">
            <div className="login-brand-row">
              <div className="login-brand-mark"><SafeImage src={identity.logoUrl} alt={`Logo de ${identity.name}`} /></div>
              <div><div className="login-brand-name">{identity.shortName}</div><div className="login-brand-caption">{identity.name}</div></div>
            </div>

            <div className="login-hero">
              <div className="login-hero-badge"><CheckCircle size={14} /> Année scolaire {identity.schoolYear}</div>
              <h1>Plateforme de gestion<br />scolaire intégrée</h1>
              <p>Administration, pédagogie, finances et communication réunies dans un espace de travail clair et sécurisé.</p>
              <div className="login-learning-frame">
                <SafeImage src="/images/login-classroom.svg" alt="Enseignant et élèves dans une salle de classe équipée de livres" className="login-learning-visual" />
              </div>
            </div>

            <div className="login-features">
              <div className="login-feature"><div className="login-feature-icon"><Users size={16} /></div><div><strong>Dossiers centralisés</strong> · élèves, familles et classes</div></div>
              <div className="login-feature"><div className="login-feature-icon"><Wallet size={16} /></div><div><strong>Suivi quotidien</strong> · paiements, notes et présences</div></div>
              <div className="login-feature"><div className="login-feature-icon"><ShieldCheck size={16} /></div><div><strong>Accès par poste</strong> · modules adaptés à chaque rôle</div></div>
            </div>
          </div>
        </div>

        <div className="login-right">
          <div className="login-form-wrap">
            <div className="login-form-header">
              <div className="login-form-badge"><ShieldCheck size={13} /> Espace sécurisé</div>
              <h2>Connexion</h2>
              <p>Sélectionnez votre poste puis utilisez vos identifiants {identity.shortName}.</p>
            </div>

            {demoMode && <div className="login-demo-mode" role="status"><strong>Aperçu de démonstration</strong><span>Les données présentées après connexion sont fictives.</span></div>}

            <div className="login-role-section">
              <div className="login-section-row"><span className="login-section-label">Sélectionnez votre poste</span><span className="login-section-count">{roles.length} postes disponibles</span></div>
              <div className="login-role-grid">
                {roles.map((role) => {
                  const Icon = role.icon;
                  const isActive = selectedRole?.id === role.id;
                  return (
                    <button type="button" key={role.id} className={`login-role-card ${isActive ? 'login-role-active' : ''}`} onClick={() => { setSelectedRole(role); setError(''); }} aria-pressed={isActive} style={isActive ? { borderColor: role.color, background: `${role.color}08` } : undefined}>
                      <div className="login-role-icon" style={{ background: `${role.color}15`, color: role.color }}><Icon size={18} /></div>
                      <div className="login-role-text"><strong>{role.label}</strong><span>{role.description}</span></div>
                      <div className="login-role-radio" style={isActive ? { borderColor: role.color } : undefined}>{isActive && <span style={{ background: role.color }} />}</div>
                    </button>
                  );
                })}
              </div>

              {selectedRole && (
                <div className="login-role-preview" style={{ borderColor: `${selectedRole.color}30` }}>
                  <div className="login-role-preview-header">
                    <div className="login-role-preview-icon" style={{ background: `${selectedRole.color}15`, color: selectedRole.color }}><selectedRole.icon size={16} /></div>
                    <div><strong>{selectedRole.label}</strong><span>Accès aux modules suivants :</span></div>
                  </div>
                  <div className="login-role-perms">{selectedRole.permissions.map((permission) => <span key={permission} className="login-role-perm" style={{ background: `${selectedRole.color}0a`, color: selectedRole.color }}><CheckCircle size={11} /> {permission}</span>)}</div>
                </div>
              )}
            </div>

            <form className="login-form" onSubmit={handleSubmit}>
              <div className="login-field">
                <label htmlFor="csrt-login-email">Adresse email professionnelle</label>
                <div className="login-input-wrap"><Mail size={17} className="login-input-icon" /><input id="csrt-login-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="prenom.nom@ecole.cg" autoComplete="email" /></div>
              </div>
              <div className="login-field">
                <label htmlFor="csrt-login-password">Mot de passe</label>
                <div className="login-input-wrap"><Lock size={17} className="login-input-icon" /><input id="csrt-login-password" type={showPassword ? 'text' : 'password'} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="••••••••" autoComplete={creationMode ? 'new-password' : 'current-password'} /><button type="button" className="login-input-toggle" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}>{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></div>
              </div>
              <div className="login-form-options">
                <label className="login-remember"><input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} /><span>Se souvenir de moi</span></label>
                <button type="button" className="login-forgot" onClick={() => { setCreationMode(!creationMode); setError(''); }}>{creationMode ? 'J’ai déjà un compte' : 'Créer un compte'}</button>
              </div>
              {error && <div className="login-error" role="alert"><ShieldCheck size={16} /> {error}</div>}
              <button type="submit" className={`login-submit ${loading ? 'login-submit-loading' : ''}`} disabled={loading}>
                {loading ? <><span className="login-spinner" /> Authentification en cours...</> : <>{creationMode ? 'Créer mon compte' : 'Se connecter'} en tant que {selectedRole?.label ?? '...'} <ArrowRight size={18} /></>}
              </button>
            </form>

            <div className="login-social">
              <span className="login-social-sep">ou</span>
              <button type="button" className="login-social-btn" onClick={() => void signInWithProvider()}>
                <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.2l7.9 6.2C12.4 13.7 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.8c4.3-4 6.9-9.9 6.9-17.2z"/><path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.2C1 16.5 0 20.1 0 24s1 7.5 2.6 10.8l7.9-6.2z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.8-5.8l-7.4-5.8c-2.1 1.4-4.8 2.3-8.4 2.3-6.3 0-11.6-4.2-13.5-10l-7.9 6.2C6.6 42.6 14.6 48 24 48z"/></svg>
                Continuer avec Google
              </button>
            </div>

            {demoMode && (
              <div className="login-demo">
                <div className="login-demo-header"><Clock size={13} /> Sélection rapide du poste — démo</div>
                <div className="login-demo-chips">{roles.slice(0, 4).map((role) => <button type="button" key={role.id} className="login-demo-chip" onClick={() => { setSelectedRole(role); setError(''); }}>{role.label}</button>)}</div>
              </div>
            )}
            <div className="login-form-footer"><ShieldCheck size={14} /><span>Connexion chiffrée SSL · {identity.shortName} Management v1.0</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
