import { expo } from '@better-auth/expo';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { betterAuth } from 'better-auth';
import { emailOTP } from 'better-auth/plugins';

import { db, schema } from '@/lib/server/db';
import { serverEnv } from '@/lib/server/env';
import { sendOtpEmail } from '@/lib/server/mail';

export const auth = betterAuth({
  secret: serverEnv.BETTER_AUTH_SECRET,
  baseURL: serverEnv.BETTER_AUTH_URL,
  database: drizzleAdapter(db, {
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
      clientId: serverEnv.GOOGLE_CLIENT_ID,
      clientSecret: serverEnv.GOOGLE_CLIENT_SECRET,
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
          await sendOtpEmail(email, otp);
        }
      },
    }),
  ],
});
