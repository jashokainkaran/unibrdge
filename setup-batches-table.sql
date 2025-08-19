-- Create batches table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.batches (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  department TEXT NOT NULL,
  program TEXT NOT NULL,
  capacity INTEGER DEFAULT 50,
  start_date DATE,
  end_date DATE,
  coordinator_email TEXT,
  fees DECIMAL(10,2) DEFAULT 0,
  description TEXT,
  prerequisites JSONB DEFAULT '[]'::jsonb,
  status TEXT DEFAULT 'upcoming',
  enrolled INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.batches ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Admins can manage batches" ON public.batches;
DROP POLICY IF EXISTS "Users can read batches" ON public.batches;

-- Create policies
CREATE POLICY "Users can read batches" ON public.batches
  FOR SELECT USING (true);

CREATE POLICY "Admins can manage batches" ON public.batches
  FOR ALL USING (
    auth.role() = 'service_role' OR
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'admin'
    )
  );

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_batches_code ON public.batches(code);
CREATE INDEX IF NOT EXISTS idx_batches_department ON public.batches(department);
CREATE INDEX IF NOT EXISTS idx_batches_status ON public.batches(status);
CREATE INDEX IF NOT EXISTS idx_batches_created_at ON public.batches(created_at);

-- Insert some sample data for testing
INSERT INTO public.batches (code, name, department, program, capacity, start_date, end_date, coordinator_email, fees, description, status) 
VALUES 
  ('CS2024A', 'Computer Science Batch A 2024', 'Computer Science', 'Bachelor', 40, '2024-08-01', '2028-07-31', 'cs.coordinator@university.edu', 15000.00, 'Primary computer science bachelor program starting in 2024', 'active'),
  ('EE2024B', 'Electrical Engineering Batch B 2024', 'Electrical Engineering', 'Bachelor', 35, '2024-09-01', '2028-08-31', 'ee.coordinator@university.edu', 16000.00, 'Electrical engineering program with focus on power systems', 'active'),
  ('MBA2025', 'MBA Program 2025', 'Business Administration', 'Master', 25, '2025-01-15', '2026-12-15', 'mba.coordinator@university.edu', 25000.00, 'Executive MBA program for working professionals', 'upcoming')
ON CONFLICT (code) DO NOTHING;
