# Swar LIPI Setup Guide

## Quick Setup Steps

### 1. Supabase Database Setup

1. Go to your Supabase project dashboard
2. Navigate to SQL Editor
3. Run the complete setup script:

```sql
-- Copy and paste the entire content of supabase-complete-setup.sql
```

### 2. Environment Variables

Your `.env.local` file should contain:

```env
NEXT_PUBLIC_SUPABASE_URL=https://vrsaictcwseqgjqlksdf.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZyc2FpY3Rjd3NlcWdqcWxrc2RmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk3MzI1OTYsImV4cCI6MjA3NTMwODU5Nn0.ClTA0L4oBtP9BxgYGPGyacaGUM7bkpPUtQh9Z02-AhE
AUDIO_PROCESSING_API_URL=http://localhost:8000
ADMIN_EMAIL=admin@swarlipi.com
```

### 3. Test the Setup

```bash
# Test Supabase connection
npm run test-supabase

# Start development server
npm run dev
```

### 4. Verify Everything Works

1. Open http://localhost:3000
2. Click "Sign In" and create a new account
3. Go to Dashboard
4. Try recording or uploading audio
5. Check that recordings are saved

## Features Implemented

✅ **Authentication System**
- User registration and login
- Secure session management
- Profile creation with roles

✅ **Database Structure**
- Profiles table with user info
- Recordings table with metadata
- Row Level Security (RLS) policies

✅ **Audio Processing**
- Recording functionality
- File upload support
- Basic notation generation

✅ **Storage**
- Supabase storage bucket for audio files
- Secure file upload policies

## Troubleshooting

### Common Issues

1. **"Auth timeout" errors**
   - Check your Supabase URL and key
   - Verify internet connection
   - Run `npm run test-supabase`

2. **Database errors**
   - Ensure you ran the complete setup SQL
   - Check RLS policies are enabled
   - Verify user has proper permissions

3. **Recording not saving**
   - Check browser console for errors
   - Verify user is authenticated
   - Check database policies

### Debug Steps

1. Open browser developer tools
2. Check Console tab for errors
3. Check Network tab for failed requests
4. Verify Supabase dashboard shows data

## Next Steps

1. **Audio Processing**: Implement real pitch detection
2. **Raga Classification**: Add ML model for raga detection
3. **Export Features**: Add PDF/MIDI export
4. **Social Features**: User sharing and collaboration
5. **Mobile App**: React Native version

## Support

If you encounter issues:
1. Check the browser console for errors
2. Run the test script: `npm run test-supabase`
3. Verify your Supabase project is active
4. Check the setup SQL was executed completely