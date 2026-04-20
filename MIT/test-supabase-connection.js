const { createClient } = require('@supabase/supabase-js')
require('dotenv').config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

console.log('Testing Supabase connection...')
console.log('URL:', supabaseUrl)
console.log('Key:', supabaseKey ? 'Present' : 'Missing')

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase credentials')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

async function testConnection() {
  try {
    // Test basic connection
    const { data, error } = await supabase.auth.getSession()
    
    if (error) {
      console.error('Connection error:', error.message)
    } else {
      console.log('✅ Supabase connection successful')
    }
    
    // Test signup with a test user
    const testEmail = 'test@swarlipi.com'
    const testPassword = 'testpassword123'
    
    console.log('Testing signup...')
    const { data: signupData, error: signupError } = await supabase.auth.signUp({
      email: testEmail,
      password: testPassword
    })
    
    if (signupError) {
      if (signupError.message.includes('already registered')) {
        console.log('✅ User already exists, testing signin...')
        
        const { data: signinData, error: signinError } = await supabase.auth.signInWithPassword({
          email: testEmail,
          password: testPassword
        })
        
        if (signinError) {
          console.error('❌ Signin failed:', signinError.message)
        } else {
          console.log('✅ Signin successful')
        }
      } else {
        console.error('❌ Signup failed:', signupError.message)
      }
    } else {
      console.log('✅ Signup successful')
    }
    
  } catch (err) {
    console.error('❌ Test failed:', err.message)
  }
}

testConnection()