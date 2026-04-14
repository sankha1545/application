import { eq } from 'drizzle-orm';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';

import { createEnvNotConfiguredResponse } from '@/lib/server/api-errors';
import { getAuth } from '@/lib/server/auth';
import { getDb, schema } from '@/lib/server/db';

const bodySchema = z.object({
  email: z.string().email(),
  otp: z.string().length(6),
});

export async function POST(request: Request) {
  try {
    const body = bodySchema.parse(await request.json());
    const auth = getAuth() as unknown as {
      api: {
        checkVerificationOTP: (input: {
          body: { email: string; otp: string; type: 'email-verification' };
        }) => Promise<unknown>;
      };
    };

    await auth.api.checkVerificationOTP({
      body: {
        email: body.email,
        otp: body.otp,
        type: 'email-verification',
      },
    });

    const email = body.email.toLowerCase();
    const token = randomUUID();
    const verifiedAt = new Date();
    const expiresAt = new Date(verifiedAt.getTime() + 15 * 60 * 1000);

    await getDb()
      .delete(schema.pendingSignups)
      .where(eq(schema.pendingSignups.email, email));

    await getDb().insert(schema.pendingSignups).values({
      email,
      token,
      verifiedAt,
      expiresAt,
    });

    return Response.json({
      email,
      token,
      verifiedAt: verifiedAt.toISOString(),
      expiresAt: expiresAt.toISOString(),
    });
  } catch {
    return createEnvNotConfiguredResponse();
  }
}
