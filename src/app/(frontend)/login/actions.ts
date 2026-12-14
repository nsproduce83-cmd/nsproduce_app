"use server";

import { isAllowedMemberEmail } from "@/libs/client";

export async function checkAllowedEmail(email: string): Promise<boolean> {
  try {
    return await isAllowedMemberEmail(email);
  } catch (error) {
    console.error("Allowed member check error:", error);
    return false;
  }
}
