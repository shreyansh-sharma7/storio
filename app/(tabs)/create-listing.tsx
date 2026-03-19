import { useState } from 'react'
import {
  View,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Image,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter } from 'expo-router'
import * as ImagePicker from 'expo-image-picker'
import { Ionicons } from '@expo/vector-icons'
import { createListing, uploadListingPhotos } from '@/scripts/listings'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import type { AccessibilityType, ListingFeature, StorageType } from '@/lib/types'

const STORAGE_TYPES: { value: StorageType; label: string }[] = [
  { value: 'garage', label: 'Garage' },
  { value: 'basement', label: 'Basement' },
  { value: 'outdoor', label: 'Outdoor' },
  { value: 'locker', label: 'Locker' },
  { value: 'other', label: 'Other' },
]

const ACCESSIBILITY_OPTIONS: { value: AccessibilityType; label: string }[] = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: '24/7', label: '24/7' },
]

const FEATURE_OPTIONS: { value: ListingFeature; label: string }[] = [
  { value: 'security_cameras', label: 'Security cameras' },
  { value: 'climate_controlled', label: 'Climate controlled' },
  { value: 'well_lit', label: 'Well-lit' },
]

const MAX_PHOTOS = 5

interface ChipProps {
  label: string
  selected: boolean
  onPress: () => void
}

function Chip({ label, selected, onPress }: ChipProps) {
  return (
    <Pressable
      onPress={onPress}
      className={`rounded-lg px-4 py-2 border ${
        selected ? 'bg-indigo-500 border-indigo-500' : 'bg-white border-gray-200'
      }`}
    >
      <Text className={`text-sm font-medium ${selected ? 'text-white' : 'text-gray-700'}`}>
        {label}
      </Text>
    </Pressable>
  )
}

type Photo = { uri: string; base64: string; ext: string }

export default function CreateListingScreen() {
  const router = useRouter()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [storageType, setStorageType] = useState<StorageType | null>(null)
  const [accessibility, setAccessibility] = useState<AccessibilityType | null>(null)
  const [features, setFeatures] = useState<ListingFeature[]>([])
  const [size, setSize] = useState('')
  const [price, setPrice] = useState('')
  const [address, setAddress] = useState('')
  const [photos, setPhotos] = useState<Photo[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function toggleFeature(feature: ListingFeature) {
    setFeatures((prev) =>
      prev.includes(feature) ? prev.filter((f) => f !== feature) : [...prev, feature]
    )
  }

  async function handlePickPhotos() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      base64: true,
      quality: 0.8,
      selectionLimit: MAX_PHOTOS - photos.length,
    })
    if (result.canceled) return

    const newPhotos: Photo[] = result.assets
      .filter((a) => a.base64)
      .map((a) => ({
        uri: a.uri,
        base64: a.base64!,
        ext: a.uri.split('.').pop()?.toLowerCase() ?? 'jpg',
      }))

    setPhotos((prev) => [...prev, ...newPhotos].slice(0, MAX_PHOTOS))
  }

  function handleRemovePhoto(index: number) {
    setPhotos((prev) => prev.filter((_, i) => i !== index))
  }

  async function handlePublish() {
    if (!title.trim()) { setError('Title is required.'); return }
    if (!description.trim()) { setError('Description is required.'); return }
    if (!storageType) { setError('Please select a storage type.'); return }

    const parsedSize = parseFloat(size)
    if (!size || isNaN(parsedSize) || parsedSize <= 0) {
      setError('Size must be a positive number.')
      return
    }

    const parsedPrice = parseFloat(price)
    if (!price || isNaN(parsedPrice) || parsedPrice <= 0) {
      setError('Price must be a positive number.')
      return
    }

    if (!address.trim()) { setError('Address is required.'); return }

    setError(null)
    setIsLoading(true)

    const { data: listing, error: listingError } = await createListing({
      title: title.trim(),
      description: description.trim(),
      type: storageType,
      size_sqft: parsedSize,
      price_per_month: parsedPrice,
      address: address.trim(),
      accessibility,
      features,
    })

    if (listingError) {
      setError(listingError)
      setIsLoading(false)
      return
    }

    if (photos.length > 0) {
      const { error: photoError } = await uploadListingPhotos(listing!.id, photos)
      if (photoError) {
        setError(`Listing created but photos failed to upload: ${photoError}`)
        setIsLoading(false)
        return
      }
    }

    setIsLoading(false)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    router.push(`/view-listing/${listing!.id}` as any)
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 16, paddingVertical: 24 }}
          keyboardShouldPersistTaps="handled"
        >
          <View className="gap-6">
            <Text className="text-2xl font-bold text-gray-900">List your space</Text>

            {/* Basic info */}
            <View className="gap-4">
              <Input
                label="Title"
                value={title}
                onChangeText={setTitle}
                placeholder="e.g. Clean garage in Annex"
                autoCapitalize="sentences"
              />
              <Input
                label="Description"
                value={description}
                onChangeText={setDescription}
                placeholder="Describe the space, access details, any restrictions..."
                autoCapitalize="sentences"
              />
            </View>

            {/* Storage type */}
            <View className="gap-2">
              <Text className="text-sm font-medium text-gray-700">Storage type</Text>
              <View className="flex-row flex-wrap gap-2">
                {STORAGE_TYPES.map((t) => (
                  <Chip
                    key={t.value}
                    label={t.label}
                    selected={storageType === t.value}
                    onPress={() => setStorageType(t.value)}
                  />
                ))}
              </View>
            </View>

            {/* Accessibility */}
            <View className="gap-2">
              <Text className="text-sm font-medium text-gray-700">Accessibility</Text>
              <View className="flex-row flex-wrap gap-2">
                {ACCESSIBILITY_OPTIONS.map((a) => (
                  <Chip
                    key={a.value}
                    label={a.label}
                    selected={accessibility === a.value}
                    onPress={() => setAccessibility(accessibility === a.value ? null : a.value)}
                  />
                ))}
              </View>
            </View>

            {/* Features */}
            <View className="gap-2">
              <Text className="text-sm font-medium text-gray-700">Features</Text>
              <View className="flex-row flex-wrap gap-2">
                {FEATURE_OPTIONS.map((f) => (
                  <Chip
                    key={f.value}
                    label={f.label}
                    selected={features.includes(f.value)}
                    onPress={() => toggleFeature(f.value)}
                  />
                ))}
              </View>
            </View>

            {/* Size & Price */}
            <View className="gap-4">
              <Input
                label="Size (sq ft)"
                value={size}
                onChangeText={setSize}
                placeholder="e.g. 120"
                keyboardType="decimal-pad"
              />
              <Input
                label="Price per month ($)"
                value={price}
                onChangeText={setPrice}
                placeholder="e.g. 150"
                keyboardType="decimal-pad"
              />
            </View>

            {/* Address */}
            <Input
              label="Address"
              value={address}
              onChangeText={setAddress}
              placeholder="e.g. 123 Spadina Ave, Toronto, ON"
              autoCapitalize="words"
            />

            {/* Photos */}
            <View className="gap-2">
              <Text className="text-sm font-medium text-gray-700">
                Photos{' '}
                <Text className="text-gray-400 font-normal">({photos.length}/{MAX_PHOTOS})</Text>
              </Text>
              <View className="flex-row flex-wrap gap-2">
                {photos.map((photo, index) => (
                  <View key={photo.uri} className="relative">
                    <Image
                      source={{ uri: photo.uri }}
                      className="w-24 h-24 rounded-lg bg-gray-100"
                      resizeMode="cover"
                    />
                    <Pressable
                      onPress={() => handleRemovePhoto(index)}
                      className="absolute top-1 right-1 w-5 h-5 rounded-full bg-gray-900/60 items-center justify-center"
                    >
                      <Ionicons name="close" size={12} color="white" />
                    </Pressable>
                  </View>
                ))}
                {photos.length < MAX_PHOTOS && (
                  <Pressable
                    onPress={handlePickPhotos}
                    className="w-24 h-24 rounded-lg border border-dashed border-gray-300 bg-white items-center justify-center gap-1"
                  >
                    <Ionicons name="add" size={24} color="#6366f1" />
                    <Text className="text-xs text-gray-500">Add photo</Text>
                  </Pressable>
                )}
              </View>
            </View>

            {error ? <Text className="text-sm text-red-500">{error}</Text> : null}

            <Button label="Publish listing" onPress={handlePublish} isLoading={isLoading} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}
