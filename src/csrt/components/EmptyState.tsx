import type { ReactNode } from 'react';
import { SafeImage } from '@/csrt/components/SafeImage';

export function EmptyState({ title, description, action, image = false }: {
  title: string;
  description: string;
  action?: ReactNode;
  image?: boolean;
}) {
  return (
    <div className={`clean-empty-state ${image ? 'clean-empty-state-with-image' : ''}`}>
      {image && <SafeImage src="/images/dashboard-learning.svg" alt="Livres ouverts et matériel d’apprentissage dans une salle de classe" className="clean-empty-state-image" />}
      <div className="clean-empty-state-copy">
        <h3>{title}</h3>
        <p>{description}</p>
        {action && <div className="clean-empty-state-action">{action}</div>}
      </div>
    </div>
  );
}
