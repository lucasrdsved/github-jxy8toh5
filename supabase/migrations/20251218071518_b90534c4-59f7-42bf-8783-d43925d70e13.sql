-- Create messages table for chat functionality
CREATE TABLE public.messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  sender_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  receiver_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  media_url TEXT,
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create measurements table for body tracking
CREATE TABLE public.measurements (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  weight NUMERIC,
  height NUMERIC,
  chest NUMERIC,
  waist NUMERIC,
  hip NUMERIC,
  arm_left NUMERIC,
  arm_right NUMERIC,
  thigh_left NUMERIC,
  thigh_right NUMERIC,
  calf_left NUMERIC,
  calf_right NUMERIC,
  body_fat NUMERIC,
  notes TEXT,
  photos TEXT[],
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on both tables
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.measurements ENABLE ROW LEVEL SECURITY;

-- Messages policies: users can see messages they sent or received
CREATE POLICY "Users can view their own messages"
ON public.messages FOR SELECT
USING (auth.uid() = sender_id OR auth.uid() = receiver_id);

CREATE POLICY "Users can send messages"
ON public.messages FOR INSERT
WITH CHECK (auth.uid() = sender_id);

CREATE POLICY "Users can update their own sent messages"
ON public.messages FOR UPDATE
USING (auth.uid() = sender_id OR auth.uid() = receiver_id);

-- Measurements policies
-- Personal trainers can manage their students' measurements
CREATE POLICY "Personal trainers can view their students measurements"
ON public.measurements FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM students s
    JOIN profiles p ON p.id = s.personal_id
    WHERE s.id = measurements.student_id
    AND p.id = auth.uid()
    AND p.user_type = 'personal'
  )
);

CREATE POLICY "Personal trainers can insert measurements for their students"
ON public.measurements FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM students s
    JOIN profiles p ON p.id = s.personal_id
    WHERE s.id = measurements.student_id
    AND p.id = auth.uid()
    AND p.user_type = 'personal'
  )
);

CREATE POLICY "Personal trainers can update their students measurements"
ON public.measurements FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM students s
    JOIN profiles p ON p.id = s.personal_id
    WHERE s.id = measurements.student_id
    AND p.id = auth.uid()
    AND p.user_type = 'personal'
  )
);

CREATE POLICY "Personal trainers can delete their students measurements"
ON public.measurements FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM students s
    JOIN profiles p ON p.id = s.personal_id
    WHERE s.id = measurements.student_id
    AND p.id = auth.uid()
    AND p.user_type = 'personal'
  )
);

-- Students can view their own measurements
CREATE POLICY "Students can view their own measurements"
ON public.measurements FOR SELECT
USING (
  student_id IN (
    SELECT s.id FROM students s
    WHERE s.email = (SELECT email FROM auth.users WHERE id = auth.uid())::text
  )
);

-- Create indexes for better performance
CREATE INDEX idx_messages_sender ON public.messages(sender_id);
CREATE INDEX idx_messages_receiver ON public.messages(receiver_id);
CREATE INDEX idx_messages_created ON public.messages(created_at);
CREATE INDEX idx_measurements_student ON public.measurements(student_id);
CREATE INDEX idx_measurements_date ON public.measurements(date);