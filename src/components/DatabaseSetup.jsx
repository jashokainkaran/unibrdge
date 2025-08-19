import React, { useState } from 'react';
import { ExclamationTriangleIcon, ClipboardDocumentIcon } from '@heroicons/react/24/outline';

const DatabaseSetup = ({ onClose }) => {
  const [copied, setCopied] = useState(false);

  const sqlScript = `-- First, let's check what columns exist and drop/recreate if needed
-- WARNING: This will delete all existing data in the batches table

-- Drop the existing table if it has wrong structure
DROP TABLE IF EXISTS public.batches CASCADE;

-- Create the correct batches table structure
CREATE TABLE public.batches (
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
  ('MBA2025', 'MBA Program 2025', 'Business Administration', 'Master', 25, '2025-01-15', '2026-12-15', 'mba.coordinator@university.edu', 25000.00, 'Executive MBA program for working professionals', 'upcoming');`;

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(sqlScript);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy: ', err);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-4xl max-h-screen overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center space-x-3 mb-6">
            <ExclamationTriangleIcon className="h-8 w-8 text-yellow-500" />
            <h3 className="text-xl font-semibold text-gray-900">Database Schema Update Required</h3>
          </div>
          
          <div className="space-y-4 mb-6">
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <h4 className="font-medium text-red-800 mb-2">⚠️ IMPORTANT WARNING</h4>
              <p className="text-sm text-red-700">
                Your current batches table has an incompatible structure. The script below will <strong>DELETE ALL EXISTING DATA</strong> and recreate the table with the correct columns. Make sure to backup any important data first!
              </p>
            </div>
            
            <p className="text-gray-700">
              The batches table exists but is missing core columns like 'code'. To fix this, we need to recreate the table with the proper structure.
            </p>
            
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <h4 className="font-medium text-yellow-800 mb-2">Alternative: Check Current Structure</h4>
              <p className="text-sm text-yellow-700 mb-3">
                Before running the script, you can check what columns currently exist by running this in SQL Editor:
              </p>
              <div className="bg-white p-3 rounded border text-xs font-mono">
                SELECT column_name, data_type FROM information_schema.columns<br/>
                WHERE table_name = 'batches' ORDER BY ordinal_position;
              </div>
            </div>
            
            <ol className="list-decimal list-inside space-y-2 text-gray-700">
              <li><strong>BACKUP:</strong> Export any existing data from your batches table</li>
              <li>Go to your <a href="https://supabase.com/dashboard" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Supabase Dashboard</a></li>
              <li>Navigate to <strong>SQL Editor</strong> in the sidebar</li>
              <li>Copy the SQL script below and paste it into the editor</li>
              <li>Click <strong>Run</strong> to execute the script</li>
              <li>Refresh this page and try creating a batch again</li>
            </ol>
          </div>
          
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-medium text-gray-900">SQL Setup Script</h4>
              <button
                onClick={copyToClipboard}
                className="flex items-center space-x-2 px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
              >
                <ClipboardDocumentIcon className="h-4 w-4" />
                <span>{copied ? 'Copied!' : 'Copy'}</span>
              </button>
            </div>
            <pre className="text-xs text-gray-700 overflow-x-auto whitespace-pre-wrap bg-white p-3 rounded border">
              {sqlScript}
            </pre>
          </div>
          
          <div className="flex justify-end space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
            >
              Close
            </button>
            <a
              href="https://supabase.com/dashboard"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 inline-block"
            >
              Open Supabase Dashboard
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DatabaseSetup;
