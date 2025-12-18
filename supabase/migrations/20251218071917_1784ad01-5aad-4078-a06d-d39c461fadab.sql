-- Fix exercises policy to be more restrictive
DROP POLICY IF EXISTS "Users can view exercises from their workouts" ON public.exercises;

CREATE POLICY "Users can view exercises from their assigned workouts"
ON public.exercises FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM workouts w
    WHERE w.id = exercises.workout_id
    AND (
      -- Personal trainer who created the workout
      w.personal_id = auth.uid()
      OR 
      -- Student assigned to the workout
      w.student_id IN (
        SELECT s.id FROM students s
        WHERE s.email = (SELECT email FROM auth.users WHERE id = auth.uid())::text
      )
    )
  )
);