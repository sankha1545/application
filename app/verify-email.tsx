import { useLocalSearchParams, useRouter } from 'expo-router';
import { Button } from 'heroui-native/button';
import { useEffect, useState } from 'react';
import { Text } from 'react-native';

import { AuthPage } from '@/components/auth/auth-page';
import { OtpInput } from '@/components/auth/otp-input';
import { authClient } from '@/lib/auth-client';
import { apiFetch } from '@/lib/api';
import { verifyOtpSchema } from '@/lib/validators/auth';
import { useAuthFlow } from '@/providers/auth-flow-provider';

const RESEND_WINDOW_SECONDS = 30;

export default function VerifyEmailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ email?: string }>();
  const { setPendingSignup } = useAuthFlow();
  const email = params.email ?? '';
  const [otp, setOtp] = useState('');
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(RESEND_WINDOW_SECONDS);

  useEffect(() => {
    if (secondsLeft <= 0) {
      return;
    }

    const timer = setTimeout(() => setSecondsLeft((current) => current - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  const handleVerify = async () => {
    setError(null);
    setIsBusy(true);

    try {
      const values = verifyOtpSchema.parse({ email, otp });
      const payload = await apiFetch<{
        email: string;
        token: string;
        verifiedAt: string;
      }>('/api/account/verify-signup-otp', {
        method: 'POST',
        body: JSON.stringify(values),
      });

      setPendingSignup(payload);
      router.replace('/onboarding');
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Unable to verify this OTP.');
    } finally {
      setIsBusy(false);
    }
  };

  const handleResend = async () => {
    setError(null);
    setIsBusy(true);

    try {
      const result = await authClient.emailOtp.sendVerificationOtp({
        email,
        type: 'email-verification',
      });

      if (result.error) {
        throw new Error(result.error.message ?? 'Unable to resend the OTP.');
      }

      setSecondsLeft(RESEND_WINDOW_SECONDS);
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Unable to resend the OTP.');
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <AuthPage
      eyebrow="Email Check"
      subtitle="The OTP expires 10 minutes after delivery. You can request a new one every 30 seconds."
      title="Enter the code.">
      <Text className="rounded-2xl bg-surface-secondary px-4 py-4 text-sm leading-6 text-foreground">
        We sent a code to {email}.
      </Text>

      <OtpInput onChange={setOtp} value={otp} />

      {error ? <Text className="text-sm text-danger">{error}</Text> : null}

      <Button
        className="h-14 items-center justify-center rounded-2xl bg-accent px-4"
        isDisabled={isBusy}
        onPress={handleVerify}>
        <Text className="text-base font-semibold text-accent-foreground">Verify OTP</Text>
      </Button>

      <Button
        className="h-14 items-center justify-center rounded-2xl bg-surface-secondary px-4"
        isDisabled={isBusy || secondsLeft > 0}
        onPress={handleResend}
        variant="secondary">
        <Text className="text-base font-semibold text-foreground">
          {secondsLeft > 0 ? `Resend OTP in ${secondsLeft}s` : 'Resend OTP'}
        </Text>
      </Button>
    </AuthPage>
  );
}
