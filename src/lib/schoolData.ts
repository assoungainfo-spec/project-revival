export type Subject = {
  name: string;
  coefficient: number;
  maxScore: number;
  grades: { label: string; score: number; max: number; type: 'devoir' | 'composition' | 'examen' }[];
};

export type Student = {
  id: string;
  matricule: string;
  firstName: string;
  lastName: string;
  gender: 'M' | 'F';
  birthDate: string;
  className: string;
  schoolYear: string;
  parentName: string;
  parentPhone: string;
  status: 'actif' | 'transféré' | 'suspendu';
  photoUrl: string | null;
  subjects: Subject[];
  attendance: { present: number; absent: number; late: number; justified: number };
  payments: { label: string; amount: number; paid: number; date: string; status: 'payé' | 'partiel' | 'impayé' }[];
  documents: { name: string; type: string; date: string }[];
};

const photos = {
  boy1: 'https://images.pexels.com/photos/16884579/pexels-photo-16884579.jpeg?auto=compress&cs=tinysrgb&h=200&w=200&fit=crop',
  boy2: 'https://images.pexels.com/photos/16892312/pexels-photo-16892312.jpeg?auto=compress&cs=tinysrgb&h=200&w=200&fit=crop',
  boy3: 'https://images.pexels.com/photos/16892334/pexels-photo-16892334.jpeg?auto=compress&cs=tinysrgb&h=200&w=200&fit=crop',
  girl1: 'https://images.pexels.com/photos/16884591/pexels-photo-16884591.jpeg?auto=compress&cs=tinysrgb&h=200&w=200&fit=crop',
  girl2: 'https://images.pexels.com/photos/16892319/pexels-photo-16892319.jpeg?auto=compress&cs=tinysrgb&h=200&w=200&fit=crop',
  girl3: 'https://images.pexels.com/photos/16892326/pexels-photo-16892326.jpeg?auto=compress&cs=tinysrgb&h=200&w=200&fit=crop',
};

function buildSubjects(template: number[][]): Subject[] {
  const subjectDefs = [
    { name: 'Mathématiques', coefficient: 4, maxScore: 20 },
    { name: 'Français', coefficient: 4, maxScore: 20 },
    { name: 'Histoire-Géo', coefficient: 2, maxScore: 20 },
    { name: 'Sciences (SVT)', coefficient: 2, maxScore: 20 },
    { name: 'Anglais', coefficient: 2, maxScore: 20 },
    { name: 'EPS', coefficient: 1, maxScore: 20 },
    { name: 'Informatique', coefficient: 1, maxScore: 20 },
  ];
  const gradeTypes: ('devoir' | 'composition' | 'examen')[] = ['devoir', 'devoir', 'composition'];
  const gradeLabels = ['Devoir 1', 'Devoir 2', 'Composition T1'];
  return subjectDefs.map((def, si) => ({
    name: def.name,
    coefficient: def.coefficient,
    maxScore: def.maxScore,
    grades: (template[si] ?? []).map((score, gi) => ({
      label: gradeLabels[gi] ?? '',
      score,
      max: def.maxScore,
      type: gradeTypes[gi] ?? 'devoir',
    })),
  }));
}

export const students: Student[] = [
  {
    id: 's001',
    matricule: 'ELE-0001',
    firstName: 'Grâce',
    lastName: 'Mavoungou',
    gender: 'F',
    birthDate: '2013-04-12',
    className: 'CM2 B',
    schoolYear: '2026-2027',
    parentName: 'Mme Mavoungou',
    parentPhone: '+242 06 234 56 78',
    status: 'actif',
    photoUrl: 'https://images.pexels.com/photos/14200837/pexels-photo-14200837.jpeg?auto=compress&cs=tinysrgb&h=200&w=200&fit=crop',
    subjects: buildSubjects([
      [16, 17, 16.5],
      [15, 16, 15.5],
      [14, 15, 14.5],
      [16, 17, 16.5],
      [17, 18, 17.5],
      [18, 17, 17.5],
      [17, 16, 16.5],
    ]),
    attendance: { present: 60, absent: 0, late: 0, justified: 0 },
    payments: [
      { label: 'Scolarité T1', amount: 150000, paid: 150000, date: '2026-09-10', status: 'payé' },
      { label: 'Cantine Septembre', amount: 30000, paid: 30000, date: '2026-09-10', status: 'payé' },
      { label: 'Scolarité T2', amount: 150000, paid: 150000, date: '2026-12-05', status: 'payé' },
    ],
    documents: [
      { name: 'Certificat de scolarité', type: 'Certificat', date: '2026-09-20' },
      { name: 'Bulletin T1', type: 'Bulletin', date: '2026-09-21' },
      { name: 'Reçu de paiement T1', type: 'Reçu', date: '2026-09-10' },
      { name: 'Fiche d\'inscription', type: 'Inscription', date: '2026-09-01' },
    ],
  },
  {
    id: 's002',
    matricule: 'ELE-0002',
    firstName: 'David',
    lastName: 'Ngoma',
    gender: 'M',
    birthDate: '2014-01-22',
    className: '6e A',
    schoolYear: '2026-2027',
    parentName: 'M. & Mme Ngoma',
    parentPhone: '+242 06 123 45 67',
    status: 'actif',
    photoUrl: 'https://images.pexels.com/photos/20818683/pexels-photo-20818683.jpeg?auto=compress&cs=tinysrgb&h=200&w=200&fit=crop',
    subjects: buildSubjects([
      [14, 15, 14.5],
      [13, 14, 13.5],
      [12, 13, 12.5],
      [14, 13, 13.5],
      [15, 14, 14.5],
      [16, 15, 15.5],
      [15, 16, 15.5],
    ]),
    attendance: { present: 57, absent: 2, late: 1, justified: 1 },
    payments: [
      { label: 'Scolarité T1', amount: 150000, paid: 75000, date: '2026-09-15', status: 'partiel' },
      { label: 'Cantine Septembre', amount: 30000, paid: 30000, date: '2026-09-15', status: 'payé' },
    ],
    documents: [
      { name: 'Certificat de scolarité', type: 'Certificat', date: '2026-09-20' },
      { name: 'Bulletin T1', type: 'Bulletin', date: '2026-09-21' },
      { name: 'Reçu de paiement T1', type: 'Reçu', date: '2026-09-15' },
    ],
  },
  {
    id: 's003',
    matricule: 'ELE-0003',
    firstName: 'Sarah',
    lastName: 'Loemba',
    gender: 'F',
    birthDate: '2013-11-08',
    className: '5e B',
    schoolYear: '2026-2027',
    parentName: 'M. Loemba',
    parentPhone: '+242 06 345 67 89',
    status: 'actif',
    photoUrl: 'https://images.pexels.com/photos/9521676/pexels-photo-9521676.jpeg?auto=compress&cs=tinysrgb&h=200&w=200&fit=crop',
    subjects: buildSubjects([
      [13, 14, 13.5],
      [14, 13, 13.5],
      [12, 14, 13],
      [13, 14, 13.5],
      [14, 15, 14.5],
      [15, 14, 14.5],
      [14, 13, 13.5],
    ]),
    attendance: { present: 56, absent: 2, late: 1, justified: 1 },
    payments: [
      { label: 'Scolarité T1', amount: 150000, paid: 150000, date: '2026-09-12', status: 'payé' },
      { label: 'Cantine Septembre', amount: 30000, paid: 30000, date: '2026-09-12', status: 'payé' },
    ],
    documents: [
      { name: 'Certificat de scolarité', type: 'Certificat', date: '2026-09-20' },
      { name: 'Bulletin T1', type: 'Bulletin', date: '2026-09-21' },
      { name: 'Reçu de paiement T1', type: 'Reçu', date: '2026-09-12' },
    ],
  },
  {
    id: 's004',
    matricule: 'ELE-0004',
    firstName: 'Eric',
    lastName: 'Bouity',
    gender: 'M',
    birthDate: '2013-06-15',
    className: '4e A',
    schoolYear: '2026-2027',
    parentName: 'Mme Bouity',
    parentPhone: '+242 06 456 78 90',
    status: 'actif',
    photoUrl: 'https://images.pexels.com/photos/36586364/pexels-photo-36586364.jpeg?auto=compress&cs=tinysrgb&h=200&w=200&fit=crop',
    subjects: buildSubjects([
      [10, 12, 11],
      [11, 13, 12],
      [10, 11, 10.5],
      [12, 10, 11],
      [13, 12, 12.5],
      [15, 14, 14.5],
      [14, 13, 13.5],
    ]),
    attendance: { present: 52, absent: 5, late: 2, justified: 1 },
    payments: [
      { label: 'Scolarité T1', amount: 150000, paid: 100000, date: '2026-09-18', status: 'partiel' },
      { label: 'Cantine Septembre', amount: 30000, paid: 0, date: '', status: 'impayé' },
    ],
    documents: [
      { name: 'Bulletin T1', type: 'Bulletin', date: '2026-09-21' },
      { name: 'Fiche d\'inscription', type: 'Inscription', date: '2026-09-03' },
    ],
  },
  {
    id: 's005',
    matricule: 'ELE-0005',
    firstName: 'Naomi',
    lastName: 'Mboussi',
    gender: 'F',
    birthDate: '2012-09-30',
    className: '3e B',
    schoolYear: '2026-2027',
    parentName: 'M. Mboussi',
    parentPhone: '+242 06 567 89 01',
    status: 'actif',
    photoUrl: 'https://images.pexels.com/photos/9521675/pexels-photo-9521675.jpeg?auto=compress&cs=tinysrgb&h=200&w=200&fit=crop',
    subjects: buildSubjects([
      [17, 16, 16.5],
      [16, 15, 15.5],
      [15, 16, 15.5],
      [16, 17, 16.5],
      [18, 17, 17.5],
      [18, 17, 17.5],
      [16, 17, 16.5],
    ]),
    attendance: { present: 59, absent: 1, late: 0, justified: 0 },
    payments: [
      { label: 'Scolarité T1', amount: 150000, paid: 150000, date: '2026-09-08', status: 'payé' },
      { label: 'Cantine Septembre', amount: 30000, paid: 30000, date: '2026-09-08', status: 'payé' },
    ],
    documents: [
      { name: 'Certificat de scolarité', type: 'Certificat', date: '2026-09-20' },
      { name: 'Bulletin T1', type: 'Bulletin', date: '2026-09-21' },
      { name: 'Reçu de paiement T1', type: 'Reçu', date: '2026-09-08' },
    ],
  },
  {
    id: 's006',
    matricule: 'ELE-0006',
    firstName: 'Junior',
    lastName: 'Nganga',
    gender: 'M',
    birthDate: '2014-03-05',
    className: 'CM1 A',
    schoolYear: '2026-2027',
    parentName: 'Mme Nganga',
    parentPhone: '+242 06 678 90 12',
    status: 'actif',
    photoUrl: 'https://images.pexels.com/photos/34988575/pexels-photo-34988575.jpeg?auto=compress&cs=tinysrgb&h=200&w=200&fit=crop',
    subjects: buildSubjects([
      [11, 12, 11.5],
      [12, 13, 12.5],
      [11, 10, 10.5],
      [12, 13, 12.5],
      [13, 12, 12.5],
      [14, 15, 14.5],
      [13, 14, 13.5],
    ]),
    attendance: { present: 55, absent: 3, late: 1, justified: 1 },
    payments: [
      { label: 'Scolarité T1', amount: 150000, paid: 150000, date: '2026-09-14', status: 'payé' },
    ],
    documents: [
      { name: 'Bulletin T1', type: 'Bulletin', date: '2026-09-21' },
      { name: 'Fiche d\'inscription', type: 'Inscription', date: '2026-09-02' },
    ],
  },
  {
    id: 's007',
    matricule: 'ELE-0007',
    firstName: 'Prisca',
    lastName: 'Malonga',
    gender: 'F',
    birthDate: '2014-07-18',
    className: '6e B',
    schoolYear: '2026-2027',
    parentName: 'Mme Malonga',
    parentPhone: '+242 06 789 01 23',
    status: 'actif',
    photoUrl: 'https://images.pexels.com/photos/34045786/pexels-photo-34045786.jpeg?auto=compress&cs=tinysrgb&h=200&w=200&fit=crop',
    subjects: buildSubjects([
      [8, 9, 8.5],
      [9, 10, 9.5],
      [11, 10, 10.5],
      [9, 8, 8.5],
      [12, 11, 11.5],
      [13, 14, 13.5],
      [12, 11, 11.5],
    ]),
    attendance: { present: 48, absent: 8, late: 3, justified: 2 },
    payments: [
      { label: 'Scolarité T1', amount: 150000, paid: 50000, date: '2026-09-20', status: 'partiel' },
    ],
    documents: [
      { name: 'Bulletin T1', type: 'Bulletin', date: '2026-09-21' },
    ],
  },
  {
    id: 's008',
    matricule: 'ELE-0008',
    firstName: 'Steve',
    lastName: 'Tchicaya',
    gender: 'M',
    birthDate: '2013-02-25',
    className: '5e A',
    schoolYear: '2026-2027',
    parentName: 'M. Tchicaya',
    parentPhone: '+242 06 890 12 34',
    status: 'suspendu',
    photoUrl: null,
    subjects: buildSubjects([
      [9, 10, 9.5],
      [10, 11, 10.5],
      [11, 10, 10.5],
      [10, 9, 9.5],
      [12, 11, 11.5],
      [13, 12, 12.5],
      [12, 13, 12.5],
    ]),
    attendance: { present: 45, absent: 10, late: 4, justified: 2 },
    payments: [
      { label: 'Scolarité T1', amount: 150000, paid: 0, date: '', status: 'impayé' },
      { label: 'Cantine Septembre', amount: 30000, paid: 0, date: '', status: 'impayé' },
    ],
    documents: [
      { name: 'Bulletin T1', type: 'Bulletin', date: '2026-09-21' },
    ],
  },
  {
    id: 's009',
    matricule: 'ELE-0009',
    firstName: 'Divine',
    lastName: 'Nkaya',
    gender: 'F',
    birthDate: '2013-08-14',
    className: '4e B',
    schoolYear: '2026-2027',
    parentName: 'M. Nkaya',
    parentPhone: '+242 06 901 23 45',
    status: 'actif',
    photoUrl: 'https://images.pexels.com/photos/34008927/pexels-photo-34008927.jpeg?auto=compress&cs=tinysrgb&h=200&w=200&fit=crop',
    subjects: buildSubjects([
      [12, 13, 12.5],
      [13, 12, 12.5],
      [14, 13, 13.5],
      [12, 14, 13],
      [14, 13, 13.5],
      [15, 16, 15.5],
      [14, 15, 14.5],
    ]),
    attendance: { present: 58, absent: 1, late: 1, justified: 0 },
    payments: [
      { label: 'Scolarité T1', amount: 150000, paid: 150000, date: '2026-09-11', status: 'payé' },
      { label: 'Cantine Septembre', amount: 30000, paid: 30000, date: '2026-09-11', status: 'payé' },
    ],
    documents: [
      { name: 'Certificat de scolarité', type: 'Certificat', date: '2026-09-20' },
      { name: 'Bulletin T1', type: 'Bulletin', date: '2026-09-21' },
      { name: 'Reçu de paiement T1', type: 'Reçu', date: '2026-09-11' },
    ],
  },
  {
    id: 's010',
    matricule: 'ELE-0010',
    firstName: 'Yannick',
    lastName: 'Bouissa',
    gender: 'M',
    birthDate: '2012-12-03',
    className: '3e A',
    schoolYear: '2026-2027',
    parentName: 'M. Bouissa',
    parentPhone: '+242 06 012 34 56',
    status: 'transféré',
    photoUrl: null,
    subjects: buildSubjects([
      [10, 11, 10.5],
      [11, 10, 10.5],
      [10, 11, 10.5],
      [11, 12, 11.5],
      [12, 11, 11.5],
      [13, 12, 12.5],
      [12, 11, 11.5],
    ]),
    attendance: { present: 40, absent: 15, late: 3, justified: 5 },
    payments: [],
    documents: [
      { name: 'Certificat de transfert', type: 'Certificat', date: '2026-09-05' },
    ],
  },
];

export const schoolClasses = ['CM1 A', 'CM2 B', '6e A', '6e B', '5e A', '5e B', '4e A', '4e B', '3e A', '3e B'];

export const documentTemplates = [
  {
    id: 'tpl-cert',
    name: 'Certificat de scolarité',
    type: 'Certificat',
    description: 'Atteste que l\'élève est régulièrement inscrit pour l\'année scolaire en cours.',
    fields: ['{{NOM_ELEVE}}', '{{PRENOM_ELEVE}}', '{{MATRICULE}}', '{{CLASSE}}', '{{ANNEE_SCOLAIRE}}', '{{DATE}}', '{{NOM_ECOLE}}'],
    status: 'Actif',
    created: '2026-09-01',
    modified: '2026-09-15',
  },
  {
    id: 'tpl-bulletin',
    name: 'Bulletin de notes',
    type: 'Bulletin',
    description: 'Bulletin trimestriel avec notes, moyennes, coefficients et appréciations.',
    fields: ['{{NOM_ELEVE}}', '{{PRENOM_ELEVE}}', '{{MATRICULE}}', '{{CLASSE}}', '{{ANNEE_SCOLAIRE}}', '{{MOYENNE}}', '{{POURCENTAGE}}', '{{RANG}}', '{{LOGO_ECOLE}}', '{{NOM_ECOLE}}'],
    status: 'Actif',
    created: '2026-09-01',
    modified: '2026-09-20',
  },
  {
    id: 'tpl-recu',
    name: 'Reçu de paiement',
    type: 'Reçu',
    description: 'Reçu officiel pour tout paiement encaissé (scolarité, cantine, transport).',
    fields: ['{{NOM_ELEVE}}', '{{PRENOM_ELEVE}}', '{{MATRICULE}}', '{{CLASSE}}', '{{DATE}}', '{{NOM_PARENT}}', '{{TELEPHONE_PARENT}}'],
    status: 'Actif',
    created: '2026-09-01',
    modified: '2026-09-10',
  },
  {
    id: 'tpl-attestation',
    name: 'Attestation de fréquentation',
    type: 'Attestation',
    description: 'Atteste que l\'élève fréquente régulièrement l\'établissement.',
    fields: ['{{NOM_ELEVE}}', '{{PRENOM_ELEVE}}', '{{MATRICULE}}', '{{CLASSE}}', '{{ANNEE_SCOLAIRE}}', '{{DATE}}', '{{NOM_ECOLE}}'],
    status: 'Actif',
    created: '2026-09-05',
    modified: '2026-09-15',
  },
  {
    id: 'tpl-inscription',
    name: 'Fiche d\'inscription',
    type: 'Inscription',
    description: 'Fiche complète d\'inscription avec informations élève et parent.',
    fields: ['{{NOM_ELEVE}}', '{{PRENOM_ELEVE}}', '{{MATRICULE}}', '{{DATE_NAISSANCE}}', '{{CLASSE}}', '{{ANNEE_SCOLAIRE}}', '{{NOM_PARENT}}', '{{TELEPHONE_PARENT}}', '{{NOM_ECOLE}}'],
    status: 'Actif',
    created: '2026-09-01',
    modified: '2026-09-01',
  },
];
