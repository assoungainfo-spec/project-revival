CREATE TYPE public.app_role AS ENUM ('staff');
CREATE TABLE public.user_roles (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE, role public.app_role NOT NULL, UNIQUE (user_id, role));
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$ SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role) $$;
CREATE POLICY own_roles_select ON public.user_roles FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));
CREATE OR REPLACE FUNCTION public.grant_first_staff() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.user_roles WHERE role = 'staff') THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'staff');
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER on_auth_user_first_staff AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.grant_first_staff();
DROP POLICY staff_select_students ON public.students;
DROP POLICY staff_insert_students ON public.students;
DROP POLICY staff_update_students ON public.students;
DROP POLICY staff_delete_students ON public.students;
CREATE POLICY staff_select_students ON public.students FOR SELECT TO authenticated USING (public.has_role((SELECT auth.uid()), 'staff'));
CREATE POLICY staff_insert_students ON public.students FOR INSERT TO authenticated WITH CHECK (public.has_role((SELECT auth.uid()), 'staff'));
CREATE POLICY staff_update_students ON public.students FOR UPDATE TO authenticated USING (public.has_role((SELECT auth.uid()), 'staff')) WITH CHECK (public.has_role((SELECT auth.uid()), 'staff'));
CREATE POLICY staff_delete_students ON public.students FOR DELETE TO authenticated USING (public.has_role((SELECT auth.uid()), 'staff'));
DROP POLICY staff_select_class_photos ON public.class_photos;
DROP POLICY staff_insert_class_photos ON public.class_photos;
DROP POLICY staff_update_class_photos ON public.class_photos;
DROP POLICY staff_delete_class_photos ON public.class_photos;
CREATE POLICY staff_select_class_photos ON public.class_photos FOR SELECT TO authenticated USING (public.has_role((SELECT auth.uid()), 'staff'));
CREATE POLICY staff_insert_class_photos ON public.class_photos FOR INSERT TO authenticated WITH CHECK (public.has_role((SELECT auth.uid()), 'staff'));
CREATE POLICY staff_update_class_photos ON public.class_photos FOR UPDATE TO authenticated USING (public.has_role((SELECT auth.uid()), 'staff')) WITH CHECK (public.has_role((SELECT auth.uid()), 'staff'));
CREATE POLICY staff_delete_class_photos ON public.class_photos FOR DELETE TO authenticated USING (public.has_role((SELECT auth.uid()), 'staff'));
DROP POLICY school_photos_read ON storage.objects;
CREATE POLICY school_photos_read ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'school-photos' AND public.has_role((SELECT auth.uid()), 'staff'));
DROP POLICY school_photos_insert ON storage.objects;
CREATE POLICY school_photos_insert ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'school-photos' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text AND public.has_role((SELECT auth.uid()), 'staff'));