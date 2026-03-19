import { Image, Text, TouchableOpacity, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import type { Listing, StorageType } from '@/lib/types'

const TYPE_LABELS: Record<StorageType, string> = {
  garage: 'Garage',
  basement: 'Basement',
  outdoor: 'Outdoor',
  locker: 'Locker',
  other: 'Other',
}

interface ListingCardProps {
  listing: Listing
  onPress: () => void
}

export function ListingCard({ listing, onPress }: ListingCardProps) {
  const photoUrl = listing.photo_urls?.[0] ?? null

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      className="mx-4 my-1.5 bg-white rounded-xl shadow-sm"
    >
      <View className="flex-row items-center p-3 gap-3">
        {photoUrl ? (
          <Image
            source={{ uri: photoUrl }}
            className="w-20 h-20 rounded-lg bg-gray-100"
            resizeMode="cover"
          />
        ) : (
          <View className="w-20 h-20 rounded-lg bg-gray-100 items-center justify-center">
            <Ionicons name="image-outline" size={28} color="#d1d5db" />
          </View>
        )}

        <View className="flex-1 gap-1.5">
          <Text
            className="text-base font-semibold text-gray-900"
            numberOfLines={1}
          >
            {listing.title}
          </Text>

          <View className="flex-row items-center gap-2">
            <View className="bg-indigo-50 rounded px-2 py-0.5">
              <Text className="text-xs font-medium text-indigo-600">
                {TYPE_LABELS[listing.type]}
              </Text>
            </View>
            <Text className="text-sm text-gray-500">{listing.size_sqft} sq ft</Text>
          </View>

          <Text className="text-base font-semibold text-indigo-600">
            ${listing.price_per_month} / mo
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  )
}
