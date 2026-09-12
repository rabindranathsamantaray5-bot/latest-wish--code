import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { getAuthenticatedUser } from "./auth.server";

const profileSchema = z.object({
  name: z.string().trim().min(1).max(100).optional(),
  avatarUrl: z.string().url().or(z.literal("")).optional(),
  phone: z.string().trim().max(30).optional(),
});

const mobileRegistrationSchema = z.object({
  name: z.string().trim().min(2).max(60),
  phone: z.string().regex(/^\d{10}$/, "Enter a valid 10-digit mobile number"),
  countryCode: z.enum(["+91", "+1", "+44", "+971"]),
  password: z.string().min(6).max(128),
});

/**
 * Demo mobile registration deliberately creates the Auth user on the server.
 * This avoids Supabase's email-signup path (and its confirmation email/rate
 * limit) for a number that has already been verified by the in-app demo OTP.
 */
export const registerWithMobile = createServerFn({ method: "POST" })
  .validator((input: unknown) => mobileRegistrationSchema.parse(input))
  .handler(async ({ data }) => {
    const internalEmail = `mobile_${data.phone}@wishbhejo.local`;
    const { data: created, error } = await supabaseAdmin.auth.admin.createUser({
      email: internalEmail,
      password: data.password,
      email_confirm: true,
      user_metadata: {
        full_name: data.name,
        phone: `${data.countryCode}${data.phone}`,
        login_method: "mobile",
      },
      app_metadata: { app_role: "user" },
    });

    if (error) {
      if (error.message.toLowerCase().includes("already")) {
        throw new Error("An account with this mobile number already exists. Please sign in instead.");
      }
      throw error;
    }

    return { id: created.user.id };
  });

export const getSessionUser = createServerFn({ method: "GET" }).handler(async () => ({
  user: await getAuthenticatedUser(),
}));

export const updateProfile = createServerFn({ method: "POST" })
  .validator((input: unknown) => profileSchema.parse(input))
  .handler(async ({ data }) => {
    const user = await getAuthenticatedUser();
    if (!user) throw new Error("Unauthorized");

    if (data.name !== undefined) {
      const { error } = await supabaseAdmin
        .from("profiles")
        .update({ name: data.name, updated_at: new Date().toISOString() })
        .eq("id", user.id);
      if (error) throw error;
    }

    const metadata = {
      ...user.user_metadata,
      ...(data.name !== undefined ? { full_name: data.name } : {}),
      ...(data.avatarUrl !== undefined ? { avatar_url: data.avatarUrl } : {}),
      ...(data.phone !== undefined ? { phone: data.phone } : {}),
    };
    const { error: authError } = await supabaseAdmin.auth.admin.updateUserById(user.id, {
      user_metadata: metadata,
    });
    if (authError) throw authError;

    return {
      success: true,
      user: {
        ...user,
        name: data.name ?? user.name,
        avatarUrl: data.avatarUrl ?? user.avatarUrl,
        phone: data.phone ?? user.phone,
        user_metadata: metadata,
      },
    };
  });
