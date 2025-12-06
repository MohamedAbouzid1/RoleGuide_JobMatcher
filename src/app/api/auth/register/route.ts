import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"
import { registerCandidateSchema, registerEmployerSchema } from "@/lib/validations"
import { UserRole } from "@prisma/client"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { role, ...data } = body

    // Validate based on role
    let validatedData
    if (role === UserRole.CANDIDATE) {
      validatedData = registerCandidateSchema.parse(data)
    } else if (role === UserRole.EMPLOYER) {
      validatedData = registerEmployerSchema.parse(data)
    } else {
      return NextResponse.json(
        { error: "Invalid role" },
        { status: 400 }
      )
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: validatedData.email }
    })

    if (existingUser) {
      return NextResponse.json(
        { error: "User with this email already exists" },
        { status: 400 }
      )
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(validatedData.password, 12)

    // Create user with profile
    if (role === UserRole.CANDIDATE) {
      const { firstName, lastName, currentCountry, profession, ...userData } = validatedData as any

      const user = await prisma.user.create({
        data: {
          email: userData.email,
          hashedPassword,
          role: UserRole.CANDIDATE,
          candidateProfile: {
            create: {
              firstName,
              lastName,
              currentCountry,
              profession,
            }
          }
        },
        include: {
          candidateProfile: true
        }
      })

      return NextResponse.json(
        {
          message: "Candidate registered successfully",
          userId: user.id
        },
        { status: 201 }
      )
    } else {
      const { companyName, contactPerson, contactEmail, industry, city, ...userData } = validatedData as any

      const user = await prisma.user.create({
        data: {
          email: userData.email,
          hashedPassword,
          role: UserRole.EMPLOYER,
          employerProfile: {
            create: {
              companyName,
              contactPerson,
              contactEmail,
              industry,
              city,
            }
          }
        },
        include: {
          employerProfile: true
        }
      })

      return NextResponse.json(
        {
          message: "Employer registered successfully",
          userId: user.id
        },
        { status: 201 }
      )
    }
  } catch (error: any) {
    console.error("Registration error:", error)

    if (error.name === "ZodError") {
      return NextResponse.json(
        { error: "Validation error", details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    )
  }
}
