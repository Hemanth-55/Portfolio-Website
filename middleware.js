// One link: the old address hemanthkumargopi.vercel.app forwards to hemi5.vercel.app (Hemi's word, 2026-12-14).
// Runs only for page addresses (paths without a file extension), so images, scripts and audio never pass through it.
export const config = { matcher: ['/((?!.*\\.).*)'] };

export default function middleware(request) {
  const host = (request.headers.get('host') || '').toLowerCase();
  if (host === 'hemanthkumargopi.vercel.app') {
    const url = new URL(request.url);
    return Response.redirect(`https://hemi5.vercel.app${url.pathname}${url.search}`, 307);
  }
}
