import {
  BarChart3,
  CalendarCheck,
  FileText,
  Receipt,
  UserPlus,
} from 'lucide-react';

export type Activity = { title: string; description: string; time: string; tone: 'blue' | 'green' | 'gold' | 'red' };

export const activities: Activity[] = [
  { title: 'Nouvelle inscription validée', description: 'Élève : M. Kabala Prisca · Classe : 6ème A', time: 'Il y a 8 min', tone: 'blue' },
  { title: 'Paiement enregistré', description: 'Parent Tshilumba André · 150 000 FCFA · Scolarité T1', time: 'Il y a 23 min', tone: 'green' },
  { title: 'Absences saisies — 4ème B', description: '12 absences enregistrées par Prof. Ntumba', time: 'Il y a 41 min', tone: 'gold' },
  { title: 'Bulletins générés — CM2 A', description: '34 bulletins T1 générés et verrouillés', time: 'Il y a 1 h 12 min', tone: 'blue' },
  { title: "Dossier d'inscription refusé", description: 'Élève : Ilunga Mutombo Patrick · pièces manquantes', time: 'Il y a 2 h 05 min', tone: 'red' },
];

export const enrollmentData = [148, 102, 48, 18, 31, 14, 22, 8, 5];
export const enrollmentLabels = ['Sep', 'Oct', 'Nov', 'Déc', 'Jan', 'Fév', 'Mar', 'Avr', 'Mai'];
export const revenueData = [6.2, 4.8, 2.1, 0.9, 1.4, 0.7, 1.0, 0.3, 0.2];
export const revenueLabels = enrollmentLabels;

export const genderSegments = [
  { label: 'Garçons', value: 613, color: '#0d2342' },
  { label: 'Filles', value: 634, color: '#059669' },
];

export const levelSegments = [
  { label: 'Maternelle', value: 124, color: '#fbbf24' },
  { label: 'Primaire', value: 486, color: '#2563eb' },
  { label: 'Collège', value: 637, color: '#059669' },
];

export const paymentSegments = [
  { label: 'À jour', value: 977, color: '#059669' },
  { label: 'Retard < 30j', value: 228, color: '#fbbf24' },
  { label: 'Retard > 30j', value: 42, color: '#dc2626' },
];

export type ClassPhoto = {
  id: string;
  class_name: string;
  photo_url: string;
  caption: string | null;
};

export const classList = ['CM1 A', 'CM2 B', '6e A', '6e B', '5e A', '5e B', '4e A', '4e B', '3e A', '3e B'];

export const classAverages = [
  { class: 'CM1 A', avg: 13.8, color: '#2563eb' },
  { class: 'CM2 B', avg: 14.2, color: '#059669' },
  { class: '6e A', avg: 12.5, color: '#d97706' },
  { class: '6e B', avg: 11.8, color: '#0ea5e9' },
  { class: '5e A', avg: 12.1, color: '#7c3aed' },
  { class: '5e B', avg: 10.4, color: '#db2777' },
  { class: '4e A', avg: 11.5, color: '#0891b2' },
  { class: '4e B', avg: 10.9, color: '#65a30d' },
  { class: '3e A', avg: 13.2, color: '#c026d3' },
  { class: '3e B', avg: 12.7, color: '#ea580c' },
];

export const subjectAverages = [
  { subject: 'Mathématiques', avg: 11.4, coeff: 4 },
  { subject: 'Français', avg: 13.1, coeff: 4 },
  { subject: 'Histoire-Géo', avg: 12.8, coeff: 2 },
  { subject: 'Sciences (SVT)', avg: 12.2, coeff: 2 },
  { subject: 'Anglais', avg: 14.5, coeff: 2 },
  { subject: 'EPS', avg: 15.8, coeff: 1 },
  { subject: 'Informatique', avg: 15.2, coeff: 1 },
];

export const topStudents = [
  { name: 'Grâce Mavoungou', class: 'CM2 B', avg: 16.5, rank: 1, trend: 'up' as const },
  { name: 'Naomi Mboussi', class: '3e B', avg: 15.7, rank: 2, trend: 'up' as const },
  { name: 'David Ngoma', class: '6e A', avg: 14.2, rank: 3, trend: 'up' as const },
  { name: 'Sarah Loemba', class: '5e B', avg: 13.8, rank: 4, trend: 'stable' as const },
  { name: 'Junior Nganga', class: 'CM1 A', avg: 12.3, rank: 5, trend: 'stable' as const },
];

export const mentionSegments = [
  { label: 'Félicitations (≥15)', value: 184, color: '#059669' },
  { label: 'Encouragements (12–15)', value: 562, color: '#2563eb' },
  { label: 'Tableau (10–12)', value: 310, color: '#fbbf24' },
  { label: 'Insuffisant (<10)', value: 191, color: '#dc2626' },
];

export const gradeTrendData = [11.8, 12.1, 12.5, 12.8, 13.0, 13.2, 13.4, 13.5];
export const gradeTrendLabels = ['Sep', 'Oct', 'Nov', 'Déc', 'Jan', 'Fév', 'Mar', 'Avr'];

export const quickActions = [
  { label: 'Nouvelle inscription', icon: UserPlus, tone: 'blue', page: 'Inscriptions' },
  { label: 'Enregistrer paiement', icon: Receipt, tone: 'green', page: 'Paiements & Reçus' },
  { label: 'Saisir absences', icon: CalendarCheck, tone: 'gold', page: 'Absences & Présences' },
  { label: 'Générer bulletins', icon: FileText, tone: 'purple', page: 'Notes & Bulletins' },
  { label: 'Rapport financier', icon: BarChart3, tone: 'sky', page: 'Rapports financiers' },
];

export function EnrollmentBars() {
  const max = Math.max(...enrollmentData);
  return (
    <div className="bar-chart-wrap">
      <div className="bar-chart-grid">
        {[0, 40, 80, 120, 160].map((value) => <span key={value}>{value}</span>)}
      </div>
      <div className="bar-chart-area">
        <div className="bar-grid-lines"><i /><i /><i /><i /><i /></div>
        <div className="bar-columns">
          {enrollmentData.map((value, index) => (
            <div className="bar-column" key={enrollmentLabels[index]}>
              <div className="bar-pair">
                <span className="bar boys" style={{ height: `${(value / max) * 100}%` }} />
                <span className="bar girls" style={{ height: `${((value * (index % 2 ? 1.08 : .94)) / max) * 100}%` }} />
              </div>
              <small>{enrollmentLabels[index]}</small>
            </div>
          ))}
        </div>
      </div>
      <div className="chart-legend"><span><i className="legend-navy" /> Garçons</span><span><i className="legend-green" /> Filles</span></div>
    </div>
  );
}
