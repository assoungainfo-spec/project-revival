import { useEffect, useState } from 'react';
import { Download, X, Smartphone } from 'lucide-react';

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
};

function isInstallPromptEvent(e: Event): e is BeforeInstallPromptEvent {
  return 'prompt' in e && typeof Reflect.get(e, 'prompt') === 'function';
}

export function InstallPrompt() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [show, setShow] = useState(false);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      if (isInstallPromptEvent(e)) setDeferred(e);
      const dismissed = localStorage.getItem('pwa-install-dismissed');
      if (!dismissed) setShow(true);
    };
    window.addEventListener('beforeinstallprompt', handler);

    const installedHandler = () => {
      setInstalled(true);
      setShow(false);
    };
    window.addEventListener('appinstalled', installedHandler);

    const standalone = window.matchMedia('(display-mode: standalone)').matches ||
      Reflect.get(navigator, 'standalone') === true;
    if (standalone) setInstalled(true);

    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
      window.removeEventListener('appinstalled', installedHandler);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferred) return;
    await deferred.prompt();
    const choice = await deferred.userChoice;
    if (choice.outcome === 'accepted') {
      setInstalled(true);
      setShow(false);
    }
    setDeferred(null);
  };

  const handleDismiss = () => {
    setShow(false);
    localStorage.setItem('pwa-install-dismissed', '1');
  };

  useEffect(() => {
    if ('serviceWorker' in navigator && window.self === window.top && !window.location.hostname.includes('preview')) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
  }, []);

  if (installed || !show) return null;

  return (
    <div className="install-banner">
      <div className="install-banner-icon">
        <Smartphone size={22} />
      </div>
      <div className="install-banner-text">
        <strong>Installer l'application</strong>
        <span>Ajoutez C.S.R.T. à votre écran d'accueil pour un accès rapide</span>
      </div>
      <div className="install-banner-actions">
        <button className="install-btn-install" onClick={handleInstall}>
          <Download size={15} /> Installer
        </button>
        <button className="install-btn-dismiss" onClick={handleDismiss} aria-label="Fermer">
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
