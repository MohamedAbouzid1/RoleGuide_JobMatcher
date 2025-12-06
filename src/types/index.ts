import { UserRole, UserStatus } from "@prisma/client"

declare module "next-auth" {
  interface User {
    id: string
    email: string
    role: UserRole
    status: string
    preferredLanguage: string
  }

  interface Session {
    user: {
      id: string
      email: string
      role: UserRole
      status: string
      preferredLanguage: string
    }
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string
    role: UserRole
    status: string
    preferredLanguage: string
  }
}
