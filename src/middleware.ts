import { withAuth } from 'next-auth/middleware';

export default withAuth({
  pages: {
    signIn: '/login',
  },
});

export const config = {
  matcher: ['/', '/result/:path*', '/history/:path*', '/profile/:path*'],
};
