import { useEffect, useState } from 'react';
import { useDemoMode, useSchoolIdentity } from '@/csrt/appContext';
import { supabase } from '@/integrations/supabase/client';
import { students as demoStudents, type Student } from '@/lib/schoolData';

function studentName(name: string): { firstName: string; lastName: string } {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return { firstName: parts[0] || name, lastName: parts.slice(1).join(' ') };
}

function studentStatus(status: string): Student['status'] {
  if (status === 'suspendu' || status === 'transféré') return status;
  return 'actif';
}

export function useSchoolStudents() {
  const demoMode = useDemoMode();
  const { identity } = useSchoolIdentity();
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    if (demoMode) {
      setStudents(demoStudents);
      setLoading(false);
      setError('');
      return () => { active = false; };
    }

    setLoading(true);
    setStudents([]);
    void (async () => {
      const { data, error: queryError } = await supabase.from('students').select('*').order('name');
      if (!active) return;
      if (queryError) {
        setError('Impossible de charger les élèves enregistrés. Réessayez après avoir vérifié votre connexion.');
        setLoading(false);
        return;
      }
      const mapped = (data ?? []).map((row): Student => ({
        id: row.id,
        matricule: row.matricule || '—',
        ...studentName(row.name),
        gender: row.gender === 'F' ? 'F' : 'M',
        birthDate: row.birth_date || '',
        className: row.class_name,
        schoolYear: identity.schoolYear,
        parentName: row.parent_name || 'Non renseigné',
        parentPhone: '',
        status: studentStatus(row.status),
        photoUrl: row.photo_url,
        subjects: [],
        attendance: { present: 0, absent: 0, late: 0, justified: 0 },
        payments: [],
        documents: [],
      }));
      setStudents(mapped);
      setError('');
      setLoading(false);
    })();
    return () => { active = false; };
  }, [demoMode, identity.schoolYear]);

  return { students, setStudents, loading, error, demoMode };
}
