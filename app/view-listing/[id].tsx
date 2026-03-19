import { Button } from "@/components/ui/Button";
import { getListing, getListingPhotoUrls } from "@/scripts/listings";
import type {
  AccessibilityType,
  ListingFeature,
  ListingWithHost,
  StorageType,
  UserProfile,
} from "@/lib/types";
import { Ionicons } from "@expo/vector-icons";
import { Stack, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  FlatList,
  Image,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// --- Constants ---

const SCREEN_WIDTH = Dimensions.get("window").width;

const TYPE_LABELS: Record<StorageType, string> = {
  garage: "Garage",
  basement: "Basement",
  outdoor: "Outdoor",
  locker: "Locker",
  other: "Other",
};

const ACCESS_LABELS: Record<AccessibilityType, string> = {
  daily: "Daily access",
  weekly: "Weekly access",
  "24/7": "24/7 access",
};

const FEATURE_META: Record<ListingFeature, { icon: string; label: string }> = {
  security_cameras: { icon: "videocam-outline", label: "Security cameras" },
  climate_controlled: {
    icon: "thermometer-outline",
    label: "Climate controlled",
  },
  well_lit: { icon: "sunny-outline", label: "Well-lit" },
};

const FAKE_REVIEWS = [
  {
    name: "Sarah K.",
    rating: 5,
    date: "January 2025",
    body: "Great space, clean and easy to access. Host was very responsive.",
  },
  {
    name: "Marcus T.",
    rating: 4,
    date: "November 2024",
    body: "Exactly as described. Solid value for the price in this area.",
  },
  {
    name: "Priya N.",
    rating: 5,
    date: "October 2024",
    body: "Perfect for my furniture while I was between apartments.",
  },
];

// --- Sub-components ---

interface PhotoCarouselProps {
  urls: string[];
  activeIndex: number;
  onIndexChange: (index: number) => void;
}

function PhotoCarousel({ urls, activeIndex, onIndexChange }: PhotoCarouselProps) {
  const safeUrls = urls ?? [];

  if (safeUrls.length === 0) {
    return (
      <View
        style={{ width: SCREEN_WIDTH, height: 260 }}
        className="bg-gray-100 items-center justify-center gap-2"
      >
        <Ionicons name="image-outline" size={48} color="#d1d5db" />
        <Text className="text-sm text-gray-400">No photos available</Text>
      </View>
    );
  }

  return (
    <View>
      <FlatList
        data={safeUrls}
        keyExtractor={(_, i) => String(i)}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => {
          const index = Math.round(
            e.nativeEvent.contentOffset.x / SCREEN_WIDTH
          );
          onIndexChange(index);
        }}
        renderItem={({ item }) => (
          <Image
            source={{ uri: item }}
            style={{ width: SCREEN_WIDTH, height: 260 }}
            resizeMode="cover"
          />
        )}
      />
      {safeUrls.length > 1 && (
        <View className="flex-row justify-center gap-1.5 mt-2">
          {safeUrls.map((_, i) => (
            <View
              key={i}
              className={`w-2 h-2 rounded-full ${
                i === activeIndex ? "bg-indigo-500" : "bg-gray-300"
              }`}
            />
          ))}
        </View>
      )}
    </View>
  );
}

interface BadgeRowProps {
  listing: ListingWithHost;
}

function BadgeRow({ listing }: BadgeRowProps) {
  return (
    <View className="flex-row items-center gap-2 flex-wrap">
      <View className="bg-indigo-50 rounded-lg px-2.5 py-1">
        <Text className="text-xs font-medium text-indigo-600">
          {TYPE_LABELS[listing.type]}
        </Text>
      </View>
      <Text className="text-sm text-gray-500">{listing.size_sqft} sq ft</Text>
      {listing.accessibility && (
        <View className="bg-gray-100 rounded-lg px-2.5 py-1">
          <Text className="text-xs font-medium text-gray-600">
            {ACCESS_LABELS[listing.accessibility]}
          </Text>
        </View>
      )}
    </View>
  );
}

interface SectionBlockProps {
  title: string;
  children: React.ReactNode;
}

function SectionBlock({ title, children }: SectionBlockProps) {
  return (
    <View className="gap-2">
      <Text className="text-lg font-semibold text-gray-900">{title}</Text>
      {children}
    </View>
  );
}

interface FeatureChipsProps {
  features: ListingFeature[];
}

function FeatureChips({ features }: FeatureChipsProps) {
  return (
    <View className="flex-row flex-wrap gap-2">
      {features.map((f) => {
        const meta = FEATURE_META[f];
        return (
          <View
            key={f}
            className="flex-row items-center gap-1.5 bg-gray-100 rounded-lg px-3 py-1.5"
          >
            <Ionicons name={meta.icon as any} size={15} color="#4b5563" />
            <Text className="text-sm text-gray-600">{meta.label}</Text>
          </View>
        );
      })}
    </View>
  );
}

interface HostSnippetProps {
  host: UserProfile | null;
}

function HostSnippet({ host }: HostSnippetProps) {
  if (!host) {
    return <Text className="text-sm text-gray-500">Host unavailable</Text>;
  }

  const initial = host.name?.charAt(0).toUpperCase() ?? "?";
  const memberYear = new Date(host.created_at).getFullYear();

  return (
    <View className="flex-row items-center gap-3 py-1">
      {host.avatar_url ? (
        <Image
          source={{ uri: host.avatar_url }}
          className="w-12 h-12 rounded-full bg-gray-100"
        />
      ) : (
        <View className="w-12 h-12 rounded-full bg-indigo-100 items-center justify-center">
          <Text className="text-lg font-semibold text-indigo-600">
            {initial}
          </Text>
        </View>
      )}
      <View className="flex-1 gap-0.5">
        <Text className="text-base font-semibold text-gray-900">
          {host.name}
        </Text>
        <Text className="text-sm text-gray-500">Member since {memberYear}</Text>
      </View>
    </View>
  );
}

function ReviewsSection() {
  return (
    <View>
      {FAKE_REVIEWS.map((review, index) => (
        <View
          key={review.name}
          className={`gap-1.5 py-3 ${
            index < FAKE_REVIEWS.length - 1 ? "border-b border-gray-100" : ""
          }`}
        >
          <View className="flex-row items-center justify-between">
            <Text className="text-sm font-semibold text-gray-900">
              {review.name}
            </Text>
            <Text className="text-xs text-gray-400">{review.date}</Text>
          </View>
          <View className="flex-row gap-0.5">
            {[1, 2, 3, 4, 5].map((star) => (
              <Ionicons
                key={star}
                name={star <= review.rating ? "star" : "star-outline"}
                size={14}
                color="#6366f1"
              />
            ))}
          </View>
          <Text className="text-sm text-gray-600 leading-relaxed">
            {review.body}
          </Text>
        </View>
      ))}
    </View>
  );
}

// --- Screen ---

export default function ViewListing() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const [listing, setListing] = useState<ListingWithHost | null>(null);
  const [photoUrls, setPhotoUrls] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);

  useEffect(() => {
    async function load() {
      setIsLoading(true);
      const [listingResult, photosResult] = await Promise.all([
        getListing(id),
        getListingPhotoUrls(id),
      ]);
      if (listingResult.error) {
        setError(listingResult.error);
        setIsLoading(false);
        return;
      }
      setListing(listingResult.data);
      setPhotoUrls(photosResult.data ?? []);
      setIsLoading(false);
    }
    load();
  }, [id]);

  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-white">
      <Stack.Screen options={{ title: listing?.title ?? "" }} />

      {/* Loading */}
      {isLoading && (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#6366f1" />
        </View>
      )}

      {/* Error */}
      {!isLoading && error && (
        <View className="flex-1 items-center justify-center px-8">
          <Text className="text-base text-red-500 text-center">{error}</Text>
        </View>
      )}

      {/* Content */}
      {!isLoading && !error && listing && (
        <>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 24 }}
          >
            <PhotoCarousel
              urls={photoUrls}
              activeIndex={activePhotoIndex}
              onIndexChange={setActivePhotoIndex}
            />

            <View className="px-4 mt-5 gap-4">
              {/* Title */}
              <Text className="text-2xl font-bold text-gray-900">
                {listing.title}
              </Text>

              {/* Badges */}
              <BadgeRow listing={listing} />

              {/* Price */}
              <Text className="text-2xl font-semibold text-indigo-600">
                ${listing.price_per_month}{" "}
                <Text className="text-base font-normal text-gray-500">
                  / month
                </Text>
              </Text>

              {/* Address */}
              <View className="flex-row items-center gap-1.5">
                <Ionicons
                  name="location-outline"
                  size={16}
                  color="#6b7280"
                />
                <Text className="text-sm text-gray-500 flex-1">
                  {listing.address}
                </Text>
              </View>

              <View className="h-px bg-gray-100" />

              {/* Description */}
              <SectionBlock title="About this space">
                <Text className="text-base text-gray-700 leading-relaxed">
                  {listing.description}
                </Text>
              </SectionBlock>

              {/* Features */}
              {listing.features.length > 0 && (
                <SectionBlock title="Features">
                  <FeatureChips features={listing.features} />
                </SectionBlock>
              )}

              <View className="h-px bg-gray-100" />

              {/* Host */}
              <SectionBlock title="Hosted by">
                <HostSnippet host={listing.users ?? null} />
              </SectionBlock>

              <View className="h-px bg-gray-100" />

              {/* Reviews */}
              <SectionBlock title="Reviews">
                <ReviewsSection />
              </SectionBlock>
            </View>
          </ScrollView>

          {/* Sticky CTA */}
          <View className="px-4 py-3 border-t border-gray-100 bg-white">
            <Button
              label="Request to Book"
              onPress={() =>
                Alert.alert("Coming soon", "Booking is not available yet.")
              }
            />
          </View>
        </>
      )}
    </SafeAreaView>
  );
}
