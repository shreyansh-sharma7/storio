import { supabase } from '@/lib/supabase'
import type { Session, User } from '@supabase/supabase-js'
import type { Result, UserProfile } from '@/lib/types'

// --- Auth ---

export async function signUp(
  email: string,
  password: string,
  name: string
): Promise<Result<Session>> {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { name } },
  })
  if (error) return { data: null, error: error.message }
  if (!data.session) return { data: null, error: 'Check your email to confirm your account.' }
  return { data: data.session, error: null }
}

export async function signIn(
  email: string,
  password: string
): Promise<Result<Session>> {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) return { data: null, error: error.message }
  if (!data.session) return { data: null, error: 'Sign in failed. Please try again.' }
  return { data: data.session, error: null }
}

export async function signOut(): Promise<Result<null>> {
  const { error } = await supabase.auth.signOut()
  if (error) return { data: null, error: error.message }
  return { data: null, error: null }
}

export async function getCurrentUser(): Promise<Result<User>> {
  const { data, error } = await supabase.auth.getUser()
  if (error) return { data: null, error: error.message }
  if (!data.user) return { data: null, error: 'No authenticated user.' }
  return { data: data.user, error: null }
}

export function onAuthStateChange(
  callback: (session: Session | null) => void
): { unsubscribe: () => void } {
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(session)
  })
  return { unsubscribe: data.subscription.unsubscribe }
}

// --- Profile ---

export async function getUser(userId: string): Promise<Result<UserProfile>> {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', userId)
    .single()

  if (error) return { data: null, error: error.message }
  return { data, error: null }
}

export async function updateUserProfile(
  userId: string,
  updates: Partial<Pick<UserProfile, 'name' | 'avatar_url'>>
): Promise<Result<UserProfile>> {
  const { data, error } = await supabase
    .from('users')
    .upsert({ id: userId, ...updates })
    .select()
    .single()

  if (error) return { data: null, error: error.message }
  return { data, error: null }
}
