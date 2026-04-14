import { Redirect, useRouter } from 'expo-router';
import { Button } from 'heroui-native/button';
import { useMemo, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

import { AuthShell } from '@/components/auth/auth-shell';
import { HeroInput } from '@/components/auth/hero-input';
import { LoadingScreen } from '@/components/auth/loading-screen';
import { PasswordStrengthMeter } from '@/components/auth/password-strength-meter';
import { PasswordInput } from '@/components/auth/password-input';
import { authClient } from '@/lib/auth-client';
import { apiFetch } from '@/lib/api';
import { onboardingSchema } from '@/lib/validators/auth';
import { useAuthFlow } from '@/providers/auth-flow-provider';

export default function OnboardingScreen() {
  const router = useRouter();
  const {
    accountStatus,
    pendingSignup,
    sessionStatus,
    setPendingSignup,
    showSuccessToast,
  } = useAuthFlow();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  const mode = useMemo(() => {
    if (pendingSignup) {
      return 'email';
    }

    if (accountStatus?.isAuthenticated && !accountStatus.profileCompleted) {
      return 'oauth';
    }

    return 'unknown';
  }, [accountStatus, pendingSignup]);

  const email = pendingSignup?.email ?? accountStatus?.email ?? '';

  if (sessionStatus === 'loading') {
    return <LoadingScreen label="Preparing your account flow..." />;
  }

  if (mode === 'unknown') {
    return <Redirect href="/login" />;
  }

  const handleSubmit = async () => {
    setError(null);
    setIsBusy(true);

    try {
      const values = onboardingSchema.parse({
        firstName,
        lastName,
        email,
        password,
        confirmPassword,
      });

      await apiFetch<{ success: true; mode: 'email' | 'oauth' }>('/api/account/onboard', {
        method: 'POST',
        body: JSON.stringify({
          ...values,
          signupToken: pendingSignup?.token,
        }),
      });

      setPendingSignup(null);

      if (mode === 'oauth') {
        await authClient.signOut();
      }

      showSuccessToast('your account has been created successfully');
      router.replace('/login');
    } catch (caughtError) {
      setError(
        caughtError instanceof Error ? caughtError.message : 'We could not finish account creation.',
      );
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Account Setup"
      subtitle="Verified email is filled in for you. Google users land here directly after OAuth, while email users arrive here right after OTP verification."
      title="Finish your profile."
      scrollable>
      <View className="gap-8">
        <View className="gap-4">
          <View className="flex-row gap-3">
            <View className="flex-1">
              <HeroInput
                label="First name"
                onChangeText={setFirstName}
                placeholder="John"
                value={firstName}
              />
            </View>
            <View className="flex-1">
              <HeroInput
                label="Surname"
                onChangeText={setLastName}
                placeholder="Doe"
                value={lastName}
              />
            </View>
          </View>
        </View>

        <HeroInput editable={false} label="Email" placeholder="Verified email" value={email} />

        <PasswordInput
          isVisible={isPasswordVisible}
          label="Password"
          onChangeText={setPassword}
          onToggleVisibility={() => setIsPasswordVisible((current) => !current)}
          placeholder="Create a password"
          value={password}
        />

        <PasswordStrengthMeter password={password} />

        <PasswordInput
          isVisible={isConfirmPasswordVisible}
          label="Retype password"
          onChangeText={setConfirmPassword}
          onToggleVisibility={() => setIsConfirmPasswordVisible((current) => !current)}
          placeholder="Retype your password"
          value={confirmPassword}
        />

        {error ? <Text className="text-sm text-danger">{error}</Text> : null}

        <Button
          className="h-14 items-center justify-center rounded-2xl bg-accent px-4 shadow-sm"
          isDisabled={isBusy}
          onPress={handleSubmit}>
          <View className="flex-row items-center justify-center">
            {isBusy ? <ActivityIndicator color="#4f3d08" size="small" /> : null}
            <Text className={`text-base font-semibold text-accent-foreground ${isBusy ? 'ml-3' : ''}`}>
              {isBusy ? 'Creating account...' : 'Create account'}
            </Text>
          </View>
        </Button>
      </View>
    </AuthShell>
  );
}
