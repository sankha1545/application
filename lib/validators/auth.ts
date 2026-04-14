import { z } from 'zod';

export const passwordRequirements = [
  'At least 10 characters',
  'One uppercase letter',
  'One lowercase letter',
  'One number',
  'One special character',
] as const;

export function getPasswordChecks(password: string) {
  return {
    minLength: password.length >= 10,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /\d/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  };
}

export function getPasswordStrength(password: string) {
  const checks = getPasswordChecks(password);
  const score = Object.values(checks).filter(Boolean).length;

  if (!password.length) {
    return {
      score,
      label: 'Add a strong password',
      toneClassName: 'bg-black/8',
      textClassName: 'text-foreground/60',
    };
  }

  if (score <= 2) {
    return {
      score,
      label: 'Weak password',
      toneClassName: 'bg-danger',
      textClassName: 'text-danger',
    };
  }

  if (score <= 4) {
    return {
      score,
      label: 'Almost there',
      toneClassName: 'bg-accent',
      textClassName: 'text-link',
    };
  }

  return {
    score,
    label: 'Strong password',
    toneClassName: 'bg-success',
    textClassName: 'text-success',
  };
}

export const passwordSchema = z
  .string()
  .min(10, 'Password must be at least 10 characters')
  .regex(/[A-Z]/, 'Password must include at least one uppercase letter')
  .regex(/[a-z]/, 'Password must include at least one lowercase letter')
  .regex(/\d/, 'Password must include at least one number')
  .regex(/[^A-Za-z0-9]/, 'Password must include at least one special character');

export const loginSchema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(1, 'Enter your password'),
});

export const signupEmailSchema = z.object({
  email: z.string().email('Enter a valid email'),
});

export const verifyOtpSchema = z.object({
  email: z.string().email(),
  otp: z.string().length(6, 'Enter the 6-digit code'),
});

export const onboardingSchema = z.object({
  firstName: z.string().min(2, 'First name is required'),
  lastName: z.string().min(2, 'Last name is required'),
  email: z.string().email(),
  password: passwordSchema,
  confirmPassword: z.string().min(1, 'Retype your password'),
}).refine((value) => value.password === value.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

export const forgotPasswordRequestSchema = z.object({
  email: z.string().email('Enter a valid email'),
});

export const forgotPasswordResetSchema = z
  .object({
    email: z.string().email(),
    otp: z.string().length(6, 'Enter the 6-digit code'),
    password: passwordSchema,
    confirmPassword: z.string().min(1, 'Retype your password'),
  })
  .refine((value) => value.password === value.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });
