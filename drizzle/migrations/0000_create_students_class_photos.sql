CREATE TABLE public.students (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  matricule text UNIQUE,
  name text NOT NULL,
  class_name text NOT NULL,
  parent_name text,
  status text NOT NULL DEFAULT 'actif',
  birth_date date,
  gender text,
  photo_url text,
  created_at timestamptz DEFAULT now()
);
CREATE INDEX idx_students_class_name ON public.students(class_name);
CREATE TABLE public.class_photos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  class_name text NOT NULL,
  photo_url text NOT NULL,
  caption text,
  uploaded_at timestamptz DEFAULT now()
);
CREATE INDEX idx_class_photos_class_name ON public.class_photos(class_name);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.students, public.class_photos TO anon, authenticated;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.class_photos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public_all_students" ON public.students FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "public_all_class_photos" ON public.class_photos FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "school_photos_read" ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'school-photos');
CREATE POLICY "school_photos_insert" ON storage.objects FOR INSERT TO anon, authenticated WITH CHECK (bucket_id = 'school-photos');
CREATE POLICY "school_photos_update" ON storage.objects FOR UPDATE TO anon, authenticated USING (bucket_id = 'school-photos');
CREATE POLICY "school_photos_delete" ON storage.objects FOR DELETE TO anon, authenticated USING (bucket_id = 'school-photos');