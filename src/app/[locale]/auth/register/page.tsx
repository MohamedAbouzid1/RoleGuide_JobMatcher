"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { registerCandidateSchema, registerEmployerSchema } from "@/lib/validations"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"
import { Profession, UserRole } from "@prisma/client"

export default function RegisterPage() {
  const router = useRouter()
  const [error, setError] = useState<string>("")
  const [isLoading, setIsLoading] = useState(false)
  const [userRole, setUserRole] = useState<UserRole>(UserRole.CANDIDATE)

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(userRole === UserRole.CANDIDATE ? registerCandidateSchema : registerEmployerSchema),
  })

  const onSubmit = async (data: any) => {
    setIsLoading(true)
    setError("")

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...data,
          role: userRole,
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        setError(result.error || "Registration failed")
        setIsLoading(false)
        return
      }

      // Redirect to login page after successful registration
      router.push("/auth/login?registered=true")
    } catch (err) {
      setError("Something went wrong. Please try again.")
      setIsLoading(false)
    }
  }

  const handleRoleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setUserRole(e.target.value as UserRole)
    reset() // Reset form when role changes
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold text-center">Create an Account</CardTitle>
          <CardDescription className="text-center">
            Get started with RoleGuide
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit(onSubmit)}>
          <CardContent className="space-y-4">
            {error && (
              <div className="bg-red-50 text-red-600 p-3 rounded-md text-sm">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="role">I am a</Label>
              <Select
                id="role"
                value={userRole}
                onChange={handleRoleChange}
                disabled={isLoading}
              >
                <option value={UserRole.CANDIDATE}>Job Seeker (Candidate)</option>
                <option value={UserRole.EMPLOYER}>Employer</option>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                {...register("email")}
                disabled={isLoading}
              />
              {errors.email && (
                <p className="text-sm text-red-600">{errors.email.message as string}</p>
              )}
            </div>

            {userRole === UserRole.CANDIDATE ? (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">First Name</Label>
                    <Input
                      id="firstName"
                      {...register("firstName")}
                      disabled={isLoading}
                    />
                    {errors.firstName && (
                      <p className="text-sm text-red-600">{errors.firstName.message as string}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName">Last Name</Label>
                    <Input
                      id="lastName"
                      {...register("lastName")}
                      disabled={isLoading}
                    />
                    {errors.lastName && (
                      <p className="text-sm text-red-600">{errors.lastName.message as string}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="profession">Profession</Label>
                  <Select
                    id="profession"
                    {...register("profession")}
                    disabled={isLoading}
                  >
                    <option value="">Select profession</option>
                    <option value={Profession.NURSE}>Nurse</option>
                    <option value={Profession.PHARMACIST}>Pharmacist</option>
                    <option value={Profession.DOCTOR}>Doctor</option>
                    <option value={Profession.TRUCK_DRIVER}>Truck Driver</option>
                    <option value={Profession.WAREHOUSE_MANAGER}>Warehouse Manager</option>
                    <option value={Profession.SOFTWARE_ENGINEER}>Software Engineer</option>
                    <option value={Profession.OTHER}>Other</option>
                  </Select>
                  {errors.profession && (
                    <p className="text-sm text-red-600">{errors.profession.message as string}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="currentCountry">Current Country</Label>
                  <Input
                    id="currentCountry"
                    {...register("currentCountry")}
                    disabled={isLoading}
                  />
                  {errors.currentCountry && (
                    <p className="text-sm text-red-600">{errors.currentCountry.message as string}</p>
                  )}
                </div>
              </>
            ) : (
              <>
                <div className="space-y-2">
                  <Label htmlFor="companyName">Company Name</Label>
                  <Input
                    id="companyName"
                    {...register("companyName")}
                    disabled={isLoading}
                  />
                  {errors.companyName && (
                    <p className="text-sm text-red-600">{errors.companyName.message as string}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="contactPerson">Contact Person</Label>
                  <Input
                    id="contactPerson"
                    {...register("contactPerson")}
                    disabled={isLoading}
                  />
                  {errors.contactPerson && (
                    <p className="text-sm text-red-600">{errors.contactPerson.message as string}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="contactEmail">Contact Email</Label>
                  <Input
                    id="contactEmail"
                    type="email"
                    {...register("contactEmail")}
                    disabled={isLoading}
                  />
                  {errors.contactEmail && (
                    <p className="text-sm text-red-600">{errors.contactEmail.message as string}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="industry">Industry</Label>
                  <Input
                    id="industry"
                    {...register("industry")}
                    disabled={isLoading}
                  />
                  {errors.industry && (
                    <p className="text-sm text-red-600">{errors.industry.message as string}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="city">City</Label>
                  <Input
                    id="city"
                    {...register("city")}
                    disabled={isLoading}
                  />
                  {errors.city && (
                    <p className="text-sm text-red-600">{errors.city.message as string}</p>
                  )}
                </div>
              </>
            )}

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                {...register("password")}
                disabled={isLoading}
              />
              {errors.password && (
                <p className="text-sm text-red-600">{errors.password.message as string}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="••••••••"
                {...register("confirmPassword")}
                disabled={isLoading}
              />
              {errors.confirmPassword && (
                <p className="text-sm text-red-600">{errors.confirmPassword.message as string}</p>
              )}
            </div>
          </CardContent>
          <CardFooter className="flex flex-col space-y-4">
            <Button
              type="submit"
              className="w-full"
              disabled={isLoading}
            >
              {isLoading ? "Creating account..." : "Create Account"}
            </Button>
            <p className="text-sm text-center text-gray-600">
              Already have an account?{" "}
              <Link href="/auth/login" className="text-blue-600 hover:underline">
                Sign in
              </Link>
            </p>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}
