import { useState } from 'react'
import { View, Text, TextInput, KeyboardTypeOptions } from 'react-native'

interface InputProps {
  label: string
  value: string
  onChangeText: (text: string) => void
  placeholder?: string
  secureTextEntry?: boolean
  keyboardType?: KeyboardTypeOptions
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters'
  errorMessage?: string
}

export function Input({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry,
  keyboardType,
  autoCapitalize,
  errorMessage,
}: InputProps) {
  const [focused, setFocused] = useState(false)

  return (
    <View className="gap-1">
      <Text className="text-sm font-medium text-gray-700">{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        className={`rounded-lg px-4 py-3 text-base text-gray-900 bg-white border ${focused ? 'border-indigo-500' : 'border-gray-200'}`}
        placeholderTextColor="#9ca3af"
      />
      {errorMessage ? (
        <Text className="text-sm text-red-500">{errorMessage}</Text>
      ) : null}
    </View>
  )
}
