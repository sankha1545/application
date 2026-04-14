import { expo } from '@better-auth/expo';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { betterAuth } from 'better-auth';
import { emailOTP } from 'better-auth/plugins';

import { getDb, schema } from '@/lib/server/db';
import { getServerEnv } from '@/lib/server/env';
import { sendOtpEmail } from '@/lib/server/mail';

let authInstance: unknown = null;

export function getAuth() {
  if (!authInstance) {
    const env = getServerEnv();

    authInstance = betterAuth({
      secret: env.BETTER_AUTH_SECRET,
      baseURL: env.BETTER_AUTH_URL,
      database: drizzleAdapter(getDb(), {
        provider: 'pg',
        schema,
      }),
      trustedOrigins: [
        'myapp://',
        'myapp://*',
        ...(process.env.NODE_ENV === 'development'
          ? ['exp://', 'exp://**', 'http://localhost:8081', 'http://127.0.0.1:8081']
          : []),
      ],
      emailAndPassword: {
        enabled: true,
        disableSignUp: false,
      },
      socialProviders: {
        google: {
          clientId: env.GOOGLE_CLIENT_ID,
          clientSecret: env.GOOGLE_CLIENT_SECRET,
        },
      },
      plugins: [
        expo(),
        emailOTP({
          expiresIn: 600,
          otpLength: 6,
          overrideDefaultEmailVerification: true,
          async sendVerificationOTP({ email, otp, type }) {
            if (type === 'email-verification') {
              await sendOtpEmail(email, otp, 'verify-email');
            }

            if (type === 'forget-password') {
              await sendOtpEmail(email, otp, 'reset-password');
            }
          },
        }),
      ],
    }) as unknown;
  }

  return authInstance as ReturnType<typeof betterAuth>;
}
