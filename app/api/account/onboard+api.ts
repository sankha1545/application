import { and, eq, gt } from 'drizzle-orm';
import { z } from 'zod';

import { createEnvNotConfiguredResponse } from '@/lib/server/api-errors';
import { getAuth } from '@/lib/server/auth';
import { getDb, schema } from '@/lib/server/db';
import { passwordSchema } from '@/lib/validators/auth';

const bodySchema = z.object({
  firstName: z.string().min(2),
  lastName: z.string().min(2),
  email: z.string().email(),
  password: passwordSchema,
  signupToken: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const body = bodySchema.parse(await request.json());
    const auth = getAuth();
    const session = await auth.api.getSession({
      headers: request.headers,
    });
    const fullName = `${body.firstName} ${body.lastName}`.trim();

    if (session?.user) {
      await auth.api.setPassword({
        headers: request.headers,
        body: {
          newPassword: body.password,
        },
      });

      await auth.api.updateUser({
        headers: request.headers,
        body: {
          name: fullName,
        },
      });

      await getDb()
        .insert(schema.userProfiles)
        .values({
          userId: session.user.id,
          firstName: body.firstName,
          lastName: body.lastName,
          email: session.user.email,
          country: null,
          state: null,
          address: null,
          avatarUrl: session.user.image ?? null,
          authSource: 'google',
          onboardingCompletedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: schema.userProfiles.userId,
          set: {
            firstName: body.firstName,
            lastName: body.lastName,
            email: session.user.email,
            country: null,
            state: null,
            address: null,
            avatarUrl: session.user.image ?? null,
            authSource: 'google',
            onboardingCompletedAt: new Date(),
            updatedAt: new Date(),
          },
        });

      return Response.json({ success: true, mode: 'oauth' });
    }

    if (!body.signupToken) {
      return Response.json({ error: 'Signup token is required.' }, { status: 400 });
    }

    const pendingSignup = await getDb().query.pendingSignups.findFirst({
      where: and(
        eq(schema.pendingSignups.token, body.signupToken),
        eq(schema.pendingSignups.email, body.email.toLowerCase()),
        gt(schema.pendingSignups.expiresAt, new Date()),
      ),
    });

    if (!pendingSignup) {
      return Response.json(
        { error: 'Your verification session expired. Please request a new OTP.' },
        { status: 400 },
      );
    }

    const signUpResult = await auth.api.signUpEmail({
      body: {
        email: body.email.toLowerCase(),
        password: body.password,
        name: fullName,
      },
    });

    await getDb()
      .update(schema.user)
      .set({
        emailVerified: true,
        updatedAt: new Date(),
      })
      .where(eq(schema.user.id, signUpResult.user.id));

    await getDb().insert(schema.userProfiles).values({
      userId: signUpResult.user.id,
      firstName: body.firstName,
      lastName: body.lastName,
      email: body.email.toLowerCase(),
      country: null,
      state: null,
      address: null,
      avatarUrl: null,
      authSource: 'email',
      onboardingCompletedAt: new Date(),
    });

    await getDb()
      .delete(schema.pendingSignups)
      .where(eq(schema.pendingSignups.id, pendingSignup.id));

    return Response.json({ success: true, mode: 'email' });
  } catch {
    return createEnvNotConfiguredResponse();
  }
}
