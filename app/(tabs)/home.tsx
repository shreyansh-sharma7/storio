import { Button } from "@/components/ui/Button";
import { Image, Modal, PanResponder, Animated, ScrollView, Text, View, Pressable } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { useRef, useState } from "react";

interface SheetContent {
  title: string;
  body: string;
}

const SHEETS: Record<string, SheetContent> = {
  about: {
    title: "About Us",
    body: `Storio is a peer-to-peer storage marketplace built for cities like Toronto, where commercial storage is expensive and inconvenient.

We connect people who have unused space — a garage, basement, driveway, or locker — with people who need affordable, nearby storage. Hosts earn side income. Guests get flexible storage without the commute.

No long-term contracts, no hidden fees. Just neighbours helping neighbours.`,
  },
  howToBook: {
    title: "How to Book",
    body: `1. Browse listings
Search for storage near you. Filter by type (garage, basement, outdoor, locker), size, and price.

2. View a listing
See photos, read the description, and check the host's reviews before deciding.

3. Request to book
Tap "Request to Book" on any listing. The host will review your request and approve or decline.

4. Get access
Once approved, the host's contact information is shared with you so you can coordinate access.

5. Move in
Drop off your stuff and you're done. Payment is arranged directly with your host for now.`,
  },
  terms: {
    title: "Terms of Service",
    body: `By using Storio, you agree to the following:

Use of the platform
Storio is a marketplace that connects hosts and guests. We do not own, inspect, or guarantee any storage space listed on the platform.

Host responsibilities
Hosts are responsible for ensuring their listed space is safe, accurately described, and legally available for use.

Guest responsibilities
Guests must use storage space only for lawful purposes and treat the host's property with care.

Bookings and payments
Bookings are subject to host approval. Payments are currently handled off-platform between hosts and guests. Storio is not liable for any payment disputes.

Liability
Storio is not responsible for loss, theft, or damage to stored items. We strongly recommend guests insure valuable belongings.

Changes to these terms
We may update these terms at any time. Continued use of the app constitutes acceptance of the updated terms.

Contact us at support@storio.app with any questions.`,
  },
};

function InfoBottomSheet({
  content,
  onClose,
}: {
  content: SheetContent | null;
  onClose: () => void;
}) {
  const insets = useSafeAreaInsets();
  const translateY = useRef(new Animated.Value(0)).current;

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gs) => gs.dy > 5,
      onPanResponderMove: (_, gs) => {
        if (gs.dy > 0) translateY.setValue(gs.dy);
      },
      onPanResponderRelease: (_, gs) => {
        if (gs.dy > 80 || gs.vy > 0.8) {
          Animated.timing(translateY, {
            toValue: 800,
            duration: 220,
            useNativeDriver: true,
          }).start(onClose);
        } else {
          Animated.spring(translateY, {
            toValue: 0,
            useNativeDriver: true,
          }).start();
        }
      },
    })
  ).current;

  if (!content) return null;

  return (
    <View className="flex-1 justify-end bg-black/40">
      <Pressable className="absolute inset-0" onPress={onClose} />
      <Animated.View
        style={{ transform: [{ translateY }], paddingBottom: insets.bottom }}
        className="bg-white rounded-t-3xl max-h-4/5"
      >
        {/* drag handle */}
        <View {...panResponder.panHandlers} className="items-center pt-3 pb-2">
          <View className="w-10 h-1 rounded-full bg-gray-300" />
        </View>

        <ScrollView
          className="px-6 pt-2"
          contentContainerStyle={{ paddingBottom: 32 }}
          showsVerticalScrollIndicator={false}
        >
          <Text className="text-2xl font-bold text-gray-900 mb-4">
            {content.title}
          </Text>
          <Text className="text-base text-gray-700 leading-relaxed">
            {content.body}
          </Text>
        </ScrollView>
      </Animated.View>
    </View>
  );
}

export default function HomeScreen() {
  const [activeSheet, setActiveSheet] = useState<keyof typeof SHEETS | null>(null);

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 items-center justify-center px-4 gap-12">
        <Image
          source={require("@/assets/images/storio_logo.jpeg")}
          className="w-11/12 h-64"
          resizeMode="contain"
        />

        <View className="w-full gap-4">
          <View className="flex-row gap-4">
            <View className="flex-1">
              <Button
                label="About Us"
                onPress={() => setActiveSheet("about")}
                variant="secondary"
              />
            </View>
            <View className="flex-1">
              <Button
                label="How to Book"
                onPress={() => setActiveSheet("howToBook")}
                variant="secondary"
              />
            </View>
          </View>
          <Button
            label="Terms of Service"
            onPress={() => setActiveSheet("terms")}
            variant="secondary"
          />
        </View>
      </View>

      <Modal
        visible={activeSheet !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setActiveSheet(null)}
      >
        <InfoBottomSheet
          content={activeSheet ? SHEETS[activeSheet] : null}
          onClose={() => setActiveSheet(null)}
        />
      </Modal>
    </SafeAreaView>
  );
}
