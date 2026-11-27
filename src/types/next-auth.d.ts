import { DefaultSession } from 'next-auth';

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      fontSize: number;
      dyslexiaMode: boolean;
    } & DefaultSession['user'];
  }

  interface User {
    id: string;
    fontSize?: number;
    dyslexiaMode?: boolean;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id?: string;
    fontSize?: number;
    dyslexiaMode?: boolean;
  }
}
