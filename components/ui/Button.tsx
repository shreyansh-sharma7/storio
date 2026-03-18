import { ActivityIndicator, Pressable, Text } from 'react-native'

interface ButtonProps {
  label: string
  onPress: () => void
  isLoading?: boolean
  disabled?: boolean
  variant?: 'primary' | 'secondary'
}

export function Button({
  label,
  onPress,
  isLoading = false,
  disabled = false,
  variant = 'primary',
}: ButtonProps) {
  const isPrimary = variant === 'primary'

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || isLoading}
      className={`rounded-xl py-3 px-6 items-center justify-center ${
        isPrimary
          ? 'bg-indigo-500 active:bg-indigo-600'
          : 'bg-white border border-indigo-500'
      } ${disabled || isLoading ? 'opacity-50' : ''}`}
    >
      {isLoading ? (
        <ActivityIndicator color={isPrimary ? '#ffffff' : '#6366f1'} />
      ) : (
        <Text
          className={`text-base font-semibold ${isPrimary ? 'text-white' : 'text-indigo-500'}`}
        >
          {label}
        </Text>
      )}
    </Pressable>
  )
}
