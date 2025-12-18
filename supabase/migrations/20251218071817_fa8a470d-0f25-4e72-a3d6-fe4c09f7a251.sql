-- ============================================
-- COMPLETE SECURITY FIX & STORAGE SETUP
-- ============================================

-- 1. FIX FUNCTION SEARCH PATHS
-- ============================================
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $function$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
BEGIN
  INSERT INTO public.profiles (id, name, user_type)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    COALESCE(new.raw_user_meta_data->>'user_type', 'student')
  );
  RETURN new;
END;
$function$;

-- 2. FIX PROFILES - Add INSERT policy
-- ============================================
CREATE POLICY "Users can insert their own profile"
ON public.profiles FOR INSERT
WITH CHECK (auth.uid() = id);

-- 3. FIX STUDENTS - Students can view ONLY their own record
-- ============================================
CREATE POLICY "Students can view their own student record"
ON public.students FOR SELECT
USING (
  email = (SELECT email FROM auth.users WHERE id = auth.uid())::text
);

-- 4. FIX MEASUREMENTS - Students can manage their own measurements
-- ============================================
CREATE POLICY "Students can insert their own measurements"
ON public.measurements FOR INSERT
WITH CHECK (
  student_id IN (
    SELECT s.id FROM students s
    WHERE s.email = (SELECT email FROM auth.users WHERE id = auth.uid())::text
  )
);

CREATE POLICY "Students can update their own measurements"
ON public.measurements FOR UPDATE
USING (
  student_id IN (
    SELECT s.id FROM students s
    WHERE s.email = (SELECT email FROM auth.users WHERE id = auth.uid())::text
  )
);

CREATE POLICY "Students can delete their own measurements"
ON public.measurements FOR DELETE
USING (
  student_id IN (
    SELECT s.id FROM students s
    WHERE s.email = (SELECT email FROM auth.users WHERE id = auth.uid())::text
  )
);

-- 5. FIX WORKOUT_LOGS - Students can update/delete their own logs
-- ============================================
CREATE POLICY "Students can update their own logs"
ON public.workout_logs FOR UPDATE
USING (
  student_id IN (
    SELECT students.id FROM students
    WHERE students.email = (SELECT email FROM auth.users WHERE id = auth.uid())::text
  )
);

CREATE POLICY "Students can delete their own logs"
ON public.workout_logs FOR DELETE
USING (
  student_id IN (
    SELECT students.id FROM students
    WHERE students.email = (SELECT email FROM auth.users WHERE id = auth.uid())::text
  )
);

-- 6. FIX MESSAGES - Users can delete their own messages
-- ============================================
CREATE POLICY "Users can delete their own messages"
ON public.messages FOR DELETE
USING (auth.uid() = sender_id OR auth.uid() = receiver_id);

-- 7. CREATE STORAGE BUCKETS
-- ============================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES 
  ('chat-media', 'chat-media', true, 10485760, ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'audio/webm', 'audio/mp3', 'audio/mpeg']),
  ('measurements-photos', 'measurements-photos', true, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp']);

-- 8. STORAGE POLICIES - chat-media bucket
-- ============================================
CREATE POLICY "Users can upload chat media"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'chat-media' 
  AND auth.uid() IS NOT NULL
);

CREATE POLICY "Chat media is publicly viewable"
ON storage.objects FOR SELECT
USING (bucket_id = 'chat-media');

CREATE POLICY "Users can delete their own chat media"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'chat-media' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- 9. STORAGE POLICIES - measurements-photos bucket
-- ============================================
CREATE POLICY "Users can upload measurement photos"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'measurements-photos' 
  AND auth.uid() IS NOT NULL
);

CREATE POLICY "Measurement photos are publicly viewable"
ON storage.objects FOR SELECT
USING (bucket_id = 'measurements-photos');

CREATE POLICY "Users can delete their own measurement photos"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'measurements-photos' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- 10. CREATE TRIGGER FOR PROFILES IF NOT EXISTS
-- ============================================
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'on_auth_user_created'
  ) THEN
    CREATE TRIGGER on_auth_user_created
      AFTER INSERT ON auth.users
      FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
  END IF;
END $$;

-- 11. ADD INDEXES FOR PERFORMANCE
-- ============================================
CREATE INDEX IF NOT EXISTS idx_students_email ON public.students(email);
CREATE INDEX IF NOT EXISTS idx_profiles_user_type ON public.profiles(user_type);