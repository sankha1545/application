import { eq } from 'drizzle-orm';
import { ZodError } from 'zod';

import { getAuth } from '@/lib/server/auth';
import { getDb, schema } from '@/lib/server/db';
import { profileUpdateSchema } from '@/lib/validators/profile';

function splitName(name: string | null | undefined) {
  const parts = (name ?? '').trim().split(/\s+/).filter(Boolean);

  return {
    firstName: parts[0] ?? '',
    lastName: parts.slice(1).join(' '),
  };
}

export async function GET(request: Request) {
  try {
    const auth = getAuth();
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const profile = await getDb().query.userProfiles.findFirst({
      where: eq(schema.userProfiles.userId, session.user.id),
    });

    return Response.json({
      user: {
        id: session.user.id,
        firstName: profile?.firstName ?? splitName(session.user.name).firstName,
        lastName: profile?.lastName ?? splitName(session.user.name).lastName,
        name: session.user.name,
        email: session.user.email,
        image: session.user.image ?? null,
      },
      profile: {
        firstName: profile?.firstName ?? session.user.name?.split(' ')?.[0] ?? '',
        lastName:
          profile?.lastName ?? session.user.name?.split(' ')?.slice(1).join(' ') ?? '',
        country: profile?.country ?? '',
        state: profile?.state ?? '',
        address: profile?.address ?? '',
        avatarUrl: profile?.avatarUrl ?? session.user.image ?? null,
        authSource: profile?.authSource ?? 'unknown',
        onboardingCompletedAt: profile?.onboardingCompletedAt?.toISOString() ?? null,
      },
    });
  } catch (error) {
    console.error('Profile fetch failed:', error);
    return Response.json({ error: 'Unable to load your profile.' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const auth = getAuth();
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = profileUpdateSchema.parse(await request.json());
    const fullName = `${body.firstName} ${body.lastName}`.trim();
    const existingProfile = await getDb().query.userProfiles.findFirst({
      where: eq(schema.userProfiles.userId, session.user.id),
    });

    await auth.api.updateUser({
      headers: request.headers,
      body: {
        name: fullName,
        ...(existingProfile?.avatarUrl
          ? {
              image: existingProfile.avatarUrl,
            }
          : {}),
      },
    });

    await getDb()
      .insert(schema.userProfiles)
      .values({
        userId: session.user.id,
        firstName: body.firstName,
        lastName: body.lastName,
        email: session.user.email,
        country: body.country || null,
        state: body.state || null,
        address: body.address || null,
        avatarUrl: existingProfile?.avatarUrl ?? session.user.image ?? null,
        authSource: existingProfile?.authSource ?? 'manual',
        onboardingCompletedAt:
          existingProfile?.onboardingCompletedAt ?? new Date(),
      })
      .onConflictDoUpdate({
        target: schema.userProfiles.userId,
        set: {
          firstName: body.firstName,
          lastName: body.lastName,
          email: session.user.email,
          country: body.country || null,
          state: body.state || null,
          address: body.address || null,
          avatarUrl: existingProfile?.avatarUrl ?? session.user.image ?? null,
          authSource: existingProfile?.authSource ?? 'manual',
          updatedAt: new Date(),
        },
      });

    const savedProfile = await getDb().query.userProfiles.findFirst({
      where: eq(schema.userProfiles.userId, session.user.id),
    });

    return Response.json({
      success: true,
      profile: {
        firstName: savedProfile?.firstName ?? body.firstName,
        lastName: savedProfile?.lastName ?? body.lastName,
        country: savedProfile?.country ?? '',
        state: savedProfile?.state ?? '',
        address: savedProfile?.address ?? '',
        avatarUrl: savedProfile?.avatarUrl ?? null,
      },
      user: {
        firstName: body.firstName,
        lastName: body.lastName,
        name: fullName,
        email: session.user.email,
      },
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return Response.json(
        { error: error.issues[0]?.message ?? 'Invalid profile data.' },
        { status: 400 },
      );
    }

    console.error('Profile update failed:', error);
    return Response.json({ error: 'Unable to save your profile.' }, { status: 500 });
  }
}
