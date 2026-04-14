import { getAuth } from '@/lib/server/auth';
import { createEnvNotConfiguredResponse } from '@/lib/server/api-errors';

export async function GET(request: Request) {
  try {
    return getAuth().handler(request);
  } catch {
    return createEnvNotConfiguredResponse();
  }
}

export async function POST(request: Request) {
  try {
    return getAuth().handler(request);
  } catch {
    return createEnvNotConfiguredResponse();
  }
}
