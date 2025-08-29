import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Skip middleware for API routes, static files, etc. //
  if (pathname.startsWith('/api') || pathname.startsWith('/_next') || pathname.includes('.')) {
    return NextResponse.next();
  }

  // Check if this is a tenant route
  const tenantRouteMatch = pathname.match(/^\/([^\/]+)\/(admin|projects|streams)/);
  if (!tenantRouteMatch) {
    return NextResponse.next();
  }

  const [, companySlug, routeType] = tenantRouteMatch;

  try {
    // Get the JWT token
    const token = await getToken({ req: request });
    
    if (!token || !token.sub) {
      return redirectToSignIn(request);
    }

    // Extract user info from JWT token (no database call needed)
    const userId = token.uid as string;
    const userRole = token.role as string;
    const userCompanyId = token.companyId as string;
    const tokenCompanySlug = token.companySlug as string;
    const userStatus = token.userStatus as string;
    const companyStatus = token.companyStatus as string;

    // Basic validation
    if (!userId || !userRole || !tokenCompanySlug) {
      console.error('Missing required token data:', { userId, userRole, tokenCompanySlug });
      return redirectToSignIn(request);
    }

    // Check if user is trying to access the right company
    if (tokenCompanySlug !== companySlug) {
      // User is trying to access a different company
      // For super users (ADMIN/OWNER), we'll need to validate this in the page component
      // For now, we'll allow it and let the page component handle cross-company access
      const isSuper = userRole === 'ADMIN' || userRole === 'OWNER';
      if (!isSuper) {
        return new NextResponse('Forbidden - Cannot access other companies', { status: 403 });
      }
    }

    // Check permissions based on route type
    const isSuper = userRole === 'ADMIN' || userRole === 'OWNER';
    
    // Admin routes require OWNER/ADMIN role
    if (pathname.includes('/admin/')) {
      if (!isSuper) {
        return new NextResponse('Forbidden — OWNER/ADMIN only', { status: 403 });
      }
    }

    // Check if company is active (unless user is super)
    if (companyStatus !== 'ACTIVE' && !isSuper) {
      return new NextResponse('Company is not active', { status: 403 });
    }

    // Check if user is active
    if (userStatus !== 'ACTIVE') {
      return new NextResponse('User account is not active', { status: 403 });
    }

    // Add user and company info to headers for use in page components
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set('x-user-id', userId);
    requestHeaders.set('x-user-role', userRole);
    requestHeaders.set('x-user-company-id', userCompanyId || '');
    requestHeaders.set('x-company-slug', companySlug); // Use the slug from URL
    requestHeaders.set('x-token-company-slug', tokenCompanySlug); // User's actual company

    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });

  } catch (error) {
    console.error('Middleware error:', error);
    return redirectToSignIn(request);
  }
}

function redirectToSignIn(request: NextRequest) {
  const signInUrl = new URL('/signin', request.url);
  signInUrl.searchParams.set('callbackUrl', request.url);
  return NextResponse.redirect(signInUrl);
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
