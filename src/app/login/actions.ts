"use server";

import { client } from "@/libs/client";

export async function checkAllowedEmail(email: string): Promise<boolean> {
  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail) return false;

  try {
    const res = await client.getList({
      endpoint: "allowed-members",
      queries: {
        filters: `email[equals]${normalizedEmail}`,
        limit: 1,
      },
    });
    return res.totalCount > 0;
  } catch (error) {
    console.error("Allowed member check error:", error);
    return false;
  }
}
