"use server";

import bcrypt from "bcryptjs";
import { signOut } from "@/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";
import { registerSchema } from "@/lib/validations/auth";
import { zodToFieldErrors } from "@/lib/validations/helpers";
import type { ActionResult } from "@/types";

export async function registerAction(
  _prevState: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const raw = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
    confirmPassword: String(formData.get("confirmPassword") ?? ""),
  };

  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the highlighted errors.",
      fieldErrors: zodToFieldErrors(parsed.error),
    };
  }

  try {
    await connectToDatabase();
    const email = parsed.data.email.toLowerCase();
    const existing = await User.findOne({ email }).lean();

    if (existing) {
      return {
        success: false,
        message: "An account with this email already exists.",
        fieldErrors: {
          email: ["This email is already registered."],
        },
      };
    }

    const hashedPassword = await bcrypt.hash(parsed.data.password, 10);

    // Role is strictly forced to USER; admin accounts can only be seeded or updated in DB
    await User.create({
      name: parsed.data.name,
      email,
      password: hashedPassword,
      role: "USER",
    });

    return {
      success: true,
      message: "Account created successfully. You can now sign in.",
    };
  } catch {
    return {
      success: false,
      message: "Unable to create account right now. Please try again.",
    };
  }
}

export async function logoutAction(): Promise<void> {
  await signOut({ redirectTo: "/" });
}
