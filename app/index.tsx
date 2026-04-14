import { Redirect } from "expo-router";
import { View, Text } from "react-native";

import { LoadingScreen } from "@/components/auth/loading-screen";
import { useAuthFlow } from "@/providers/auth-flow-provider";

export default function IndexScreen() {
  const { sessionStatus } = useAuthFlow();

  // 🧠 Debug (remove later)
  console.log("SESSION STATUS:", sessionStatus);

  // ✅ Safe loading state (with fallback UI)
  if (sessionStatus === "loading") {
    return (
      <View style={{ flex: 1 }}>
        <LoadingScreen />

        {/* Fallback in case LoadingScreen is broken */}
        <View
          style={{
            position: "absolute",
            bottom: 40,
            alignSelf: "center",
          }}
        >
          <Text>Checking session...</Text>
        </View>
      </View>
    );
  }

  // ✅ Authenticated user
  if (sessionStatus === "ready") {
    return <Redirect href="/(tabs)" />;
  }

  // ✅ Needs onboarding
  if (sessionStatus === "needs-onboarding") {
    return <Redirect href="/onboarding" />;
  }

  // ✅ Default → signed out
  return <Redirect href="/login" />;
}