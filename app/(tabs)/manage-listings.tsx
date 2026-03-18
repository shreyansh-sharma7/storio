import { useEffect, useState } from 'react'
import { View, Text, ActivityIndicator } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useAuth } from '@/context/AuthContext'
import { getUser, signOut } from '@/scripts/users'
import { Button } from '@/components/ui/Button'
import type { UserProfile } from '@/lib/types'

export default function ProfileScreen() {
  const { user } = useAuth()
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [isLoadingProfile, setIsLoadingProfile] = useState(true)
  const [isSigningOut, setIsSigningOut] = useState(false)

  useEffect(() => {
    if (!user) return
    getUser(user.id).then(({ data }) => {
      if (data) setProfile(data)
      setIsLoadingProfile(false)
    })
  }, [user])

  async function handleSignOut() {
    setIsSigningOut(true)
    await signOut()
    // AuthContext updates → root layout guard redirects to /(auth)/login
  }

  const displayName = profile?.name || user?.email || '—'
  const initials = displayName
    .split(' ')
    .map((w: string) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="px-4 pt-6 gap-6">
        <Text className="text-2xl font-bold text-gray-900">Profile</Text>

        {isLoadingProfile ? (
          <ActivityIndicator color="#6366f1" />
        ) : (
          <>
            {/* Avatar + name */}
            <View className="items-center gap-3 py-6 bg-white rounded-xl shadow-sm">
              <View className="w-20 h-20 rounded-full bg-indigo-100 items-center justify-center">
                <Text className="text-2xl font-bold text-indigo-500">{initials}</Text>
              </View>
              <View className="items-center gap-1">
                <Text className="text-lg font-semibold text-gray-900">{displayName}</Text>
                <Text className="text-sm text-gray-500">{user?.email}</Text>
              </View>
            </View>

            {/* Member since */}
            <View className="bg-white rounded-xl shadow-sm px-4 py-3 gap-1">
              <Text className="text-sm font-medium text-gray-500">Member since</Text>
              <Text className="text-base text-gray-900">
                {profile?.created_at
                  ? new Date(profile.created_at).toLocaleDateString('en-CA', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })
                  : '—'}
              </Text>
            </View>
          </>
        )}

        <Button
          label="Sign out"
          onPress={handleSignOut}
          isLoading={isSigningOut}
          variant="secondary"
        />
      </View>
    </SafeAreaView>
  )
}
