import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  // Edge runtime with Prisma in auth() can crash.
  // We rely on Server Components (layout.tsx) for route protection instead.
  return NextResponse.next()
}

export const config = {
  matcher: [],
}
