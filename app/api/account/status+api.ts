import { and, eq } from 'drizzle-orm';

import { createEnvNotConfiguredResponse } from '@/lib/server/api-errors';
import { getAuth } from '@/lib/server/auth';
import { getDb, schema } from '@/lib/server/db';

export async function GET(request: Request) {
  try {
    const auth = getAuth();
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session) {
      return Response.json(
        {
          isAuthenticated: false,
          profileCompleted: false,
        },
        { status: 200 },
      );
    }

    const profile = await getDb().query.userProfiles.findFirst({
      where: and(
        eq(schema.userProfiles.userId, session.user.id),
        eq(schema.userProfiles.email, session.user.email),
      ),
    });

    return Response.json({
      isAuthenticated: true,
      email: session.user.email,
      name: session.user.name,
      image: session.user.image ?? null,
      profileCompleted: Boolean(profile),
    });
  } catch {
    return createEnvNotConfiguredResponse();
  }
}
