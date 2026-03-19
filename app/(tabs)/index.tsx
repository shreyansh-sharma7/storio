import { ListingCard } from "@/components/ListingCard";
import { Button } from "@/components/ui/Button";
import type { AccessibilityType, Listing, StorageType } from "@/lib/types";
import { getListingPhotoUrls, searchListings } from "@/scripts/listings";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// --- Constants ---

const TYPE_OPTIONS: { label: string; value: StorageType | null }[] = [
  { label: "All", value: null },
  { label: "Garage", value: "garage" },
  { label: "Basement", value: "basement" },
  { label: "Outdoor", value: "outdoor" },
  { label: "Locker", value: "locker" },
  { label: "Other", value: "other" },
];

const ACCESS_OPTIONS: { label: string; value: AccessibilityType | null }[] = [
  { label: "Any", value: null },
  { label: "Daily", value: "daily" },
  { label: "Weekly", value: "weekly" },
  { label: "24 / 7", value: "24/7" },
];

const SIZE_OPTIONS: {
  label: string;
  value: "small" | "medium" | "large" | null;
}[] = [
  { label: "Any", value: null },
  { label: "Small (under 50 sq ft)", value: "small" },
  { label: "Medium (50–200 sq ft)", value: "medium" },
  { label: "Large (over 200 sq ft)", value: "large" },
];

const TYPE_LABELS: Record<StorageType, string> = {
  garage: "Garage",
  basement: "Basement",
  outdoor: "Outdoor",
  locker: "Locker",
  other: "Other",
};

const ACCESS_LABELS: Record<AccessibilityType, string> = {
  daily: "Daily",
  weekly: "Weekly",
  "24/7": "24 / 7",
};

const SIZE_LABELS: Record<"small" | "medium" | "large", string> = {
  small: "Small",
  medium: "Medium",
  large: "Large",
};

// --- Sub-components ---

interface FilterChipProps {
  label: string;
  active: boolean;
  onPress: () => void;
}

function FilterChip({ label, active, onPress }: FilterChipProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={{ height: 34, justifyContent: "center" }}
      className={`rounded-full px-4 border ${
        active ? "bg-indigo-500 border-indigo-500" : "bg-white border-gray-200"
      }`}
    >
      <Text
        className={`text-sm font-medium ${active ? "text-white" : "text-gray-600"}`}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

interface FilterModalProps {
  visible: boolean;
  title: string;
  options: { label: string; value: string | null }[];
  selected: string | null;
  onSelect: (value: string | null) => void;
  onClose: () => void;
}

function FilterModal({
  visible,
  title,
  options,
  selected,
  onSelect,
  onClose,
}: FilterModalProps) {
  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View className="flex-1 justify-end">
        <Pressable className="absolute inset-0 bg-black/40" onPress={onClose} />
        <View className="bg-white rounded-t-2xl px-4 pt-3 pb-8">
          <View className="w-10 h-1 bg-gray-200 rounded-full self-center mb-4" />
          <Text className="text-lg font-semibold text-gray-900 mb-4">
            {title}
          </Text>
          {options.map((opt) => (
            <Pressable
              key={opt.label}
              onPress={() => {
                onSelect(opt.value);
                onClose();
              }}
              className="flex-row items-center justify-between py-3 border-b border-gray-100"
            >
              <Text className="text-base text-gray-700">{opt.label}</Text>
              {selected === opt.value && (
                <Ionicons name="checkmark" size={20} color="#6366f1" />
              )}
            </Pressable>
          ))}
        </View>
      </View>
    </Modal>
  );
}

// --- Screen ---

export default function SearchListings() {
  const router = useRouter();

  const [allListings, setAllListings] = useState<Listing[]>([]);
  const [photoUrls, setPhotoUrls] = useState<Record<string, string | null>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchText, setSearchText] = useState("");
  const [typeFilter, setTypeFilter] = useState<StorageType | null>(null);
  const [accessibilityFilter, setAccessibilityFilter] =
    useState<AccessibilityType | null>(null);
  const [sizeFilter, setSizeFilter] = useState<
    "small" | "medium" | "large" | null
  >(null);

  const [openModal, setOpenModal] = useState<
    "type" | "accessibility" | "size" | null
  >(null);

  async function fetchListings() {
    setIsLoading(true);
    setError(null);
    const { data, error } = await searchListings();
    if (error) {
      setError(error);
      setIsLoading(false);
      return;
    }
    const listings = data ?? [];
    setAllListings(listings);
    setIsLoading(false);

    // Fetch first photo URL for each listing in parallel
    const entries = await Promise.all(
      listings.map(async (l) => {
        const { data: urls } = await getListingPhotoUrls(l.id);
        return [l.id, urls?.[0] ?? null] as const;
      })
    );
    setPhotoUrls(Object.fromEntries(entries));
  }

  useEffect(() => {
    fetchListings();
  }, []);

  const filteredListings = allListings.filter((listing) => {
    if (searchText.trim()) {
      const q = searchText.toLowerCase();
      if (
        !listing.title.toLowerCase().includes(q) &&
        !listing.address.toLowerCase().includes(q)
      )
        return false;
    }
    if (typeFilter && listing.type !== typeFilter) return false;
    if (accessibilityFilter && listing.accessibility !== accessibilityFilter)
      return false;
    if (sizeFilter === "small" && listing.size_sqft >= 50) return false;
    if (
      sizeFilter === "medium" &&
      (listing.size_sqft < 50 || listing.size_sqft > 200)
    )
      return false;
    if (sizeFilter === "large" && listing.size_sqft <= 200) return false;
    return true;
  });

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="px-4 pt-4 pb-2">
        <Text className="text-2xl font-bold text-gray-900">Find Storage</Text>
      </View>

      {/* Search bar */}
      <View className="mx-4 mb-3 flex-row items-center bg-white rounded-xl border border-gray-200 px-3 gap-2">
        <Ionicons name="search-outline" size={18} color="#9ca3af" />
        <TextInput
          className="flex-1 text-base text-gray-900 py-2.5"
          placeholder="Search by location or title"
          placeholderTextColor="#9ca3af"
          value={searchText}
          onChangeText={setSearchText}
          autoCorrect={false}
          autoCapitalize="none"
        />
        {searchText.length > 0 && (
          <Pressable onPress={() => setSearchText("")}>
            <Ionicons name="close-circle" size={18} color="#9ca3af" />
          </Pressable>
        )}
      </View>

      {/* Filter chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ flexGrow: 0 }}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingVertical: 8,
          gap: 8,
          height: 55,
        }}
      >
        <FilterChip label="Location" active={false} onPress={() => {}} />
        <FilterChip
          label={typeFilter ? `Type: ${TYPE_LABELS[typeFilter]}` : "Type"}
          active={!!typeFilter}
          onPress={() => setOpenModal("type")}
        />
        <FilterChip
          label={
            accessibilityFilter
              ? `Access: ${ACCESS_LABELS[accessibilityFilter]}`
              : "Access"
          }
          active={!!accessibilityFilter}
          onPress={() => setOpenModal("accessibility")}
        />
        <FilterChip
          label={sizeFilter ? `Size: ${SIZE_LABELS[sizeFilter]}` : "Size"}
          active={!!sizeFilter}
          onPress={() => setOpenModal("size")}
        />
      </ScrollView>

      {/* Results count */}
      {!isLoading && !error && (
        <View className="flex-row items-center justify-between px-4 mb-2">
          <Text className="text-sm text-gray-500">
            {filteredListings.length}{" "}
            {filteredListings.length === 1 ? "result" : "results"}
          </Text>
          <Pressable onPress={fetchListings} hitSlop={8}>
            <Ionicons name="reload-outline" size={16} color="#9ca3af" />
          </Pressable>
        </View>
      )}

      {/* Loading */}
      {isLoading && (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#6366f1" />
        </View>
      )}

      {/* Error */}
      {!isLoading && error && (
        <View className="flex-1 items-center justify-center px-4 gap-3">
          <Text className="text-base text-red-500 text-center">{error}</Text>
          <Button label="Retry" onPress={fetchListings} variant="secondary" />
        </View>
      )}

      {/* Empty state */}
      {!isLoading && !error && filteredListings.length === 0 && (
        <View className="flex-1 items-center justify-center gap-2">
          <Ionicons name="file-tray-outline" size={40} color="#d1d5db" />
          <Text className="text-base text-gray-500">No spaces found</Text>
        </View>
      )}

      {/* Listings */}
      {!isLoading && !error && filteredListings.length > 0 && (
        <FlatList
          data={filteredListings}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ListingCard
              listing={item}
              photoUrl={photoUrls[item.id] ?? null}
              onPress={() => router.push(`/view-listing/${item.id}` as any)}
            />
          )}
          contentContainerStyle={{ paddingTop: 4, paddingBottom: 32 }}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Modals */}
      <FilterModal
        visible={openModal === "type"}
        title="Storage type"
        options={TYPE_OPTIONS}
        selected={typeFilter}
        onSelect={(v) => setTypeFilter(v as StorageType | null)}
        onClose={() => setOpenModal(null)}
      />
      <FilterModal
        visible={openModal === "accessibility"}
        title="Accessibility"
        options={ACCESS_OPTIONS}
        selected={accessibilityFilter}
        onSelect={(v) => setAccessibilityFilter(v as AccessibilityType | null)}
        onClose={() => setOpenModal(null)}
      />
      <FilterModal
        visible={openModal === "size"}
        title="Size"
        options={SIZE_OPTIONS}
        selected={sizeFilter}
        onSelect={(v) =>
          setSizeFilter(v as "small" | "medium" | "large" | null)
        }
        onClose={() => setOpenModal(null)}
      />
    </SafeAreaView>
  );
}
