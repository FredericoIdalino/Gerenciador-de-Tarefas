import NextAuth from "next-auth";
import { authConfig } from "@/Config/nextauth";

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig);

export type Session = Awaited<ReturnType<typeof auth>>;

