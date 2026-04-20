-- Ensure users can delete their own recordings
-- This policy should already exist, but run this if delete is not working

-- Drop existing delete policy if it exists
DROP POLICY IF EXISTS "Users can delete own recordings" ON public.recordings;

-- Create delete policy for recordings
CREATE POLICY "Users can delete own recordings" ON public.recordings
  FOR DELETE USING (auth.uid() = user_id);

-- Verify all policies are in place
SELECT schemaname, tablename, policyname, cmd, qual 
FROM pg_policies 
WHERE tablename = 'recordings';