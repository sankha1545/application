import { getMissingServerEnvKeys } from '@/lib/server/env';

export function createEnvNotConfiguredResponse() {
  return Response.json(
    {
      error:
        'Server environment is not configured. Create a .env file using .env.example before using auth APIs.',
      missing: getMissingServerEnvKeys(),
    },
    { status: 503 },
  );
}
