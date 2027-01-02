import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  const response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;
  const protectedPath =
    pathname === "/dashboard" ||
    pathname.startsWith("/dashboard/") ||
    pathname === "/onboarding" ||
    pathname.startsWith("/onboarding/") ||
    pathname === "/work-types" ||
    pathname.startsWith("/work-types/") ||
    pathname === "/workers" ||
    pathname.startsWith("/workers/") ||
    pathname === "/rates" ||
    pathname.startsWith("/rates/") ||
    pathname === "/daily-entry" ||
    pathname.startsWith("/daily-entry/") ||
    pathname === "/expenses" ||
    pathname.startsWith("/expenses/") ||
    pathname === "/weather" ||
    pathname.startsWith("/weather/") ||
    pathname === "/assistant" ||
    pathname.startsWith("/assistant/");

  if (protectedPath && !user) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.search = "";
    return NextResponse.redirect(loginUrl);
  }

  return response;
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/onboarding/:path*",
    "/work-types/:path*",
    "/workers/:path*",
    "/rates/:path*",
    "/daily-entry/:path*",
    "/expenses/:path*",
    "/weather/:path*",
    "/assistant/:path*",
  ],
};
