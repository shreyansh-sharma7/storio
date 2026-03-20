import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { signUp, updateUserProfile } from "@/scripts/users";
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

export default function SignupScreen() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSignUp() {
    if (!name || !email || !password || !confirmPassword) {
      setError("Please fill in all fields.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setError(null);
    setIsLoading(true);

    const { data: session, error: signUpError } = await signUp(
      email,
      password,
      name,
    );
    if (signUpError) {
      setIsLoading(false);
      setError(signUpError);
      return;
    }

    // Write name to users table
    const { error: profileError } = await updateUserProfile(session!.user.id, {
      name,
    });
    setIsLoading(false);
    if (profileError) {
      setError(profileError);
      return;
    }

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
            <View className="gap-2 flex items-center text-center">
              <Image
                source={require("@/assets/images/storio_logo.jpeg")}
                className="w-96 h-48"
                resizeMode="contain"
              />
              <Text className="text-2xl font-bold text-gray-900">
                Create account
              </Text>
              <Text className="text-base text-gray-500">
                Find or list storage near you
              </Text>
            </View>

            <View className="gap-4">
              <Input
                label="Full name"
                value={name}
                onChangeText={setName}
                placeholder="Jane Smith"
                autoCapitalize="words"
              />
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
              <Input
                label="Confirm password"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="••••••••"
                secureTextEntry
              />
              {error ? (
                <Text className="text-sm text-red-500">{error}</Text>
              ) : null}
            </View>

            <View className="gap-4">
              <Button
                label="Create account"
                onPress={handleSignUp}
                isLoading={isLoading}
              />
              <Pressable onPress={() => router.push("/(auth)/login")}>
                <Text className="text-center text-sm text-gray-500">
                  Already have an account?{" "}
                  <Text className="text-indigo-500 font-semibold">Sign in</Text>
                </Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
