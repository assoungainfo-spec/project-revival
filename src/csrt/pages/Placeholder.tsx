import type { LucideIcon } from 'lucide-react';
import { LayoutDashboard } from 'lucide-react';

export default function Placeholder({ title, icon: Icon = LayoutDashboard }: { title: string; icon?: LucideIcon }) {
  return (
    <div className="placeholder-page">
      <div className="placeholder-icon"><Icon size={32} /></div>
      <h2>{title}</h2>
      <p>Ce module est en cours de développement et sera disponible prochainement. L'équipe C.S.R.T. travaille déjà dessus.</p>
    </div>
  );
}
