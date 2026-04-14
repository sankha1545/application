import { eq } from 'drizzle-orm';
import { ZodError, z } from 'zod';

import { getAuth } from '@/lib/server/auth';
import { getDb, schema } from '@/lib/server/db';
import { uploadToCloudinary } from '@/lib/server/cloudinary';

const bodySchema = z.object({
  image: z.instanceof(File),
});

export async function POST(request: Request) {
  try {
    const auth = getAuth();
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = (await request.formData()) as unknown as {
      get(name: string): FormDataEntryValue | null;
    };
    const body = bodySchema.parse({
      image: formData.get('image'),
    });

    const uploaded = await uploadToCloudinary(body.image);

    const existingProfile = await getDb().query.userProfiles.findFirst({
      where: eq(schema.userProfiles.userId, session.user.id),
    });

    await auth.api.updateUser({
      headers: request.headers,
      body: {
        name: session.user.name,
        image: uploaded.url,
      },
    });

    await getDb()
      .insert(schema.userProfiles)
      .values({
        userId: session.user.id,
        firstName: existingProfile?.firstName ?? session.user.name?.split(' ')?.[0] ?? '',
        lastName:
          existingProfile?.lastName ?? session.user.name?.split(' ')?.slice(1).join(' ') ?? '',
        email: session.user.email,
        country: existingProfile?.country ?? null,
        state: existingProfile?.state ?? null,
        address: existingProfile?.address ?? null,
        avatarUrl: uploaded.url,
        authSource: existingProfile?.authSource ?? 'manual',
        onboardingCompletedAt:
          existingProfile?.onboardingCompletedAt ?? new Date(),
      })
      .onConflictDoUpdate({
        target: schema.userProfiles.userId,
        set: {
          avatarUrl: uploaded.url,
          updatedAt: new Date(),
        },
      });

    return Response.json({
      success: true,
      avatarUrl: uploaded.url,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return Response.json({ error: 'Please choose an image to upload.' }, { status: 400 });
    }

    if (error instanceof Error && error.message === 'Cloudinary is not configured.') {
      return Response.json(
        { error: 'Cloudinary is not configured on the server.' },
        { status: 503 },
      );
    }

    console.error('Profile picture upload failed:', error);
    return Response.json({ error: 'Unable to upload your profile picture.' }, { status: 500 });
  }
}
