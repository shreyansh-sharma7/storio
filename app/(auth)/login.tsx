import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { signIn } from "@/scripts/users";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSignIn() {
    if (!email || !password) {
      setError("Please enter your email and password.");
      return;
    }
    setError(null);
    setIsLoading(true);
    const { error } = await signIn(email, password);
    setIsLoading(false);
    if (error) setError(error);
    // On success, AuthContext updates → root layout guard redirects to /(tabs)/
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: "center",
            paddingHorizontal: 16,
            paddingVertical: 32,
          }}
          keyboardShouldPersistTaps="handled"
        >
          <View className="gap-8">
            <View className="gap-2 w-full text-center items-center">
              <Image
                source={require("@/assets/images/storio_logo.jpeg")}
                className="w-96 h-48"
                resizeMode="contain"
              />
              <Text className="text-2xl font-bold text-gray-900">
                Welcome back
              </Text>
              <Text className="text-base text-gray-500">
                Sign in to your account
              </Text>
            </View>

            <View className="gap-4">
              <Input
                label="Email"
                value={email}
                onChangeText={setEmail}
                placeholder="you@example.com"
                keyboardType="email-address"
                autoCapitalize="none"
              />
              <Input
                label="Password"
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••"
                secureTextEntry
              />
              {error ? (
                <Text className="text-sm text-red-500">{error}</Text>
              ) : null}
            </View>

            <View className="gap-4">
              <Button
                label="Sign in"
                onPress={handleSignIn}
                isLoading={isLoading}
              />
              <Pressable onPress={() => router.push("/(auth)/signup")}>
                <Text className="text-center text-sm text-gray-500">
                  Don't have an account?{" "}
                  <Text className="text-indigo-500 font-semibold">Sign up</Text>
                </Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
