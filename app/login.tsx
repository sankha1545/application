import AntDesign from "@expo/vector-icons/AntDesign";
import { useRouter } from "expo-router";
import { Button } from "heroui-native/button";
import { Tabs } from "heroui-native/tabs";
import { useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

import { AuthPage } from "@/components/auth/auth-page";
import { HeroInput } from "@/components/auth/hero-input";
import { LoadingScreen } from "@/components/auth/loading-screen";
import { PasswordInput } from "@/components/auth/password-input";
import { authClient } from "@/lib/auth-client";
import { loginSchema, signupEmailSchema } from "@/lib/validators/auth";
import { useAuthFlow } from "@/providers/auth-flow-provider";

type AuthMode = "login" | "signup";

export default function LoginScreen() {
  const router = useRouter();
  const { sessionStatus, showSuccessToast } = useAuthFlow();

  const [mode, setMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (sessionStatus === "loading") {
    return (
      <View style={styles.loadingShell}>
        <LoadingScreen label="Checking your sign-in status..." />

        <View style={styles.loadingFallback}>
          <Text style={styles.loadingFallbackText}>Loading session...</Text>
        </View>
      </View>
    );
  }

  const isLogin = mode === "login";

  const handleEmailFlow = async () => {
    setError(null);
    setIsBusy(true);

    try {
      if (isLogin) {
        const values = loginSchema.parse({ email, password });

        const result = await authClient.signIn.email(values);

        if (result.error) {
          throw new Error(result.error.message ?? "Unable to sign in.");
        }

        router.replace("/");
        return;
      }

      const values = signupEmailSchema.parse({ email });

      const result = await authClient.emailOtp.sendVerificationOtp({
        email: values.email.toLowerCase(),
        type: "email-verification",
      });

      if (result.error) {
        throw new Error(result.error.message ?? "Unable to send the OTP.");
      }

      router.push({
        pathname: "/verify-email",
        params: { email: values.email.toLowerCase() },
      });
    } catch (caughtError) {
      console.error("Auth error:", caughtError);
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Something went wrong."
      );
    } finally {
      setIsBusy(false);
    }
  };

  const handleGoogleAuth = async () => {
    setError(null);
    setIsBusy(true);

    try {
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/",
      });

      if (result.error) {
        throw new Error(result.error.message ?? "Google sign-in failed.");
      }

      showSuccessToast(
        "Google sign-in complete",
        "Redirecting you to account setup..."
      );
    } catch (caughtError) {
      console.error("Google auth error:", caughtError);
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Something went wrong."
      );
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <View style={styles.screen}>
      <AuthPage
        eyebrow={isLogin ? "Welcome back" : "Create account"}
        subtitle="Sign in quickly or start account creation with email OTP or Google."
        title={
          isLogin ? "Login to NomNomNow" : "Create your NomNomNow account"
        }
      >
        <View style={styles.stack}>
          <Tabs value={mode} onValueChange={(value) => setMode(value as AuthMode)}>
            <Tabs.List className="w-full rounded-2xl bg-surface-secondary p-1">
              <Tabs.Trigger
                className="flex-1 rounded-xl px-4 py-2.5"
                value="login"
              >
                <Tabs.Label>Login</Tabs.Label>
              </Tabs.Trigger>

              <Tabs.Trigger
                className="flex-1 rounded-xl px-4 py-2.5"
                value="signup"
              >
                <Tabs.Label>Sign Up</Tabs.Label>
              </Tabs.Trigger>

              <Tabs.Indicator className="rounded-xl bg-background" />
            </Tabs.List>
          </Tabs>

          <HeroInput
            autoCapitalize="none"
            keyboardType="email-address"
            label="Email"
            onChangeText={setEmail}
            placeholder="hello@example.com"
            value={email}
          />

          {isLogin && (
            <PasswordInput
              isVisible={isPasswordVisible}
              label="Password"
              onChangeText={setPassword}
              placeholder="Enter your password"
              onToggleVisibility={() => setIsPasswordVisible((prev) => !prev)}
              value={password}
            />
          )}

          {isLogin && (
            <Text
              style={styles.forgotPassword}
              onPress={() => router.push("/forgot-password")}
            >
              Forgot password?
            </Text>
          )}

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <Button
            className="h-14 w-full items-center justify-center rounded-2xl bg-accent px-4"
            isDisabled={isBusy}
            onPress={handleEmailFlow}
          >
            <View style={styles.buttonContent}>
              {isBusy && <ActivityIndicator size="small" />}
              <Text style={[styles.buttonText, isBusy && styles.buttonTextBusy]}>
                {isBusy
                  ? "Please wait..."
                  : isLogin
                  ? "Login"
                  : "Continue with email OTP"}
              </Text>
            </View>
          </Button>

          <Button
            className="h-14 w-full items-center justify-center rounded-2xl bg-surface-secondary px-4"
            isDisabled={isBusy}
            onPress={handleGoogleAuth}
            variant="secondary"
          >
            <View style={styles.buttonContent}>
              {isBusy ? (
                <ActivityIndicator size="small" />
              ) : (
                <AntDesign name="google" size={18} />
              )}
              <Text style={[styles.buttonText, styles.buttonTextWithIcon]}>
                {isBusy
                  ? "Connecting..."
                  : isLogin
                  ? "Continue with Google"
                  : "Sign up with Google"}
              </Text>
            </View>
          </Button>
        </View>
      </AuthPage>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  loadingShell: {
    flex: 1,
  },
  loadingFallback: {
    position: "absolute",
    bottom: 40,
    alignSelf: "center",
  },
  loadingFallbackText: {
    color: "#4b5563",
  },
  stack: {
    width: "100%",
    gap: 14,
  },
  forgotPassword: {
    alignSelf: "flex-end",
    marginTop: 2,
    color: "#0f172a",
    fontSize: 13,
    fontWeight: "600",
  },
  error: {
    color: "#b91c1c",
    fontSize: 13,
    lineHeight: 19,
  },
  buttonContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: {
    marginLeft: 10,
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
  },
  buttonTextBusy: {
    marginLeft: 8,
  },
  buttonTextWithIcon: {
    marginLeft: 10,
  },
});
