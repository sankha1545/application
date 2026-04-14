import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';

import { AuthPage } from '@/components/auth/auth-page';
import { HeroInput } from '@/components/auth/hero-input';
import { OtpInput } from '@/components/auth/otp-input';
import { PasswordInput } from '@/components/auth/password-input';
import { PasswordStrengthMeter } from '@/components/auth/password-strength-meter';
import { Button } from 'heroui-native/button';
import { authClient } from '@/lib/auth-client';
import {
  forgotPasswordRequestSchema,
  forgotPasswordResetSchema,
} from '@/lib/validators/auth';
import { useAuthFlow } from '@/providers/auth-flow-provider';

const RESEND_WINDOW_SECONDS = 30;

type Step = 'request' | 'verify-reset';

export default function ForgotPasswordScreen() {
  const { showSuccessToast } = useAuthFlow();
  const [step, setStep] = useState<Step>('request');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(RESEND_WINDOW_SECONDS);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (step !== 'verify-reset' || secondsLeft <= 0) {
      return;
    }

    const timer = setTimeout(() => setSecondsLeft((current) => current - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft, step]);

  const handleRequestOtp = async () => {
    setError(null);
    setIsBusy(true);

    try {
      const values = forgotPasswordRequestSchema.parse({ email });
      const result = await authClient.emailOtp.requestPasswordReset({
        email: values.email.toLowerCase(),
      });

      if (result.error) {
        throw new Error(result.error.message ?? 'Unable to send the reset OTP.');
      }

      setEmail(values.email.toLowerCase());
      setSecondsLeft(RESEND_WINDOW_SECONDS);
      setStep('verify-reset');
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Something went wrong.');
    } finally {
      setIsBusy(false);
    }
  };

  const handleResetPassword = async () => {
    setError(null);
    setIsBusy(true);

    try {
      const values = forgotPasswordResetSchema.parse({
        email,
        otp,
        password,
        confirmPassword,
      });

      const result = await authClient.emailOtp.resetPassword({
        email: values.email,
        otp: values.otp,
        password: values.password,
      });

      if (result.error) {
        throw new Error(result.error.message ?? 'Unable to reset your password.');
      }

      showSuccessToast('Password updated', 'You can now sign in with your new password.');
      setStep('request');
      setOtp('');
      setPassword('');
      setConfirmPassword('');
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Something went wrong.');
    } finally {
      setIsBusy(false);
    }
  };

  const handleResend = async () => {
    setError(null);
    setIsBusy(true);

    try {
      const result = await authClient.emailOtp.requestPasswordReset({ email });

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
      eyebrow="Password Help"
      subtitle="Request a reset OTP, verify it, and choose a fresh password. The OTP expires in 10 minutes."
      title="Reset your password."
      scrollable={step === 'verify-reset'}>
      {step === 'request' ? (
        <HeroInput
          autoCapitalize="none"
          keyboardType="email-address"
          label="Email"
          onChangeText={setEmail}
          placeholder="hello@example.com"
          value={email}
        />
      ) : (
        <>
          <Text className="rounded-2xl bg-surface-secondary px-4 py-4 text-sm leading-6 text-foreground">
            Enter the 6-digit OTP sent to {email}.
          </Text>
          <OtpInput onChange={setOtp} value={otp} />
          <PasswordInput
            isVisible={isPasswordVisible}
            label="New password"
            onChangeText={setPassword}
            onToggleVisibility={() => setIsPasswordVisible((current) => !current)}
            placeholder="Create a new password"
            value={password}
          />
          <PasswordStrengthMeter password={password} />
          <PasswordInput
            isVisible={isConfirmPasswordVisible}
            label="Retype password"
            onChangeText={setConfirmPassword}
            onToggleVisibility={() => setIsConfirmPasswordVisible((current) => !current)}
            placeholder="Retype your new password"
            value={confirmPassword}
          />
        </>
      )}

      {error ? <Text className="text-sm text-danger">{error}</Text> : null}

      <Button
        className="h-14 items-center justify-center rounded-2xl bg-accent px-4 shadow-sm"
        isDisabled={isBusy}
        onPress={step === 'request' ? handleRequestOtp : handleResetPassword}>
        <View className="flex-row items-center justify-center">
          <Text className="text-base font-semibold text-accent-foreground">
            {step === 'request' ? 'Send reset OTP' : 'Reset password'}
          </Text>
        </View>
      </Button>

      {step === 'verify-reset' ? (
        <Button
          className="h-14 items-center justify-center rounded-2xl border border-black/6 bg-surface-secondary px-4"
          isDisabled={isBusy || secondsLeft > 0}
          onPress={handleResend}
          variant="secondary">
          <View className="flex-row items-center justify-center">
            <Text className="text-base font-semibold text-foreground">
              {secondsLeft > 0 ? `Resend OTP in ${secondsLeft}s` : 'Resend OTP'}
            </Text>
          </View>
        </Button>
      ) : null}
    </AuthPage>
  );
}
