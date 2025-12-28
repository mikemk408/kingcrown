import { createServerClient } from "./supabase/server"

export type PlanType = "free" | "pro" | "enterprise"

export interface UserCredits {
  id: string
  user_id: string
  plan_type: PlanType
  minute_limit: number
  minutes_used: number
  last_reset_at: string
}

/**
 * Validates if a user has enough minutes for a project
 */
export async function hasEnoughMinutes(userId: string, requestedMinutes: number): Promise<boolean> {
  const supabase = await createServerClient()

  const { data, error } = await supabase
    .from("user_credits")
    .select("minute_limit, minutes_used")
    .eq("user_id", userId)
    .single()

  if (error || !data) return false

  const remainingMinutes = data.minute_limit - data.minutes_used
  return remainingMinutes >= requestedMinutes
}

/**
 * Deducts minutes from a user's balance and logs the history
 */
export async function deductMinutes(
  userId: string,
  minutes: number,
  projectId: string,
  description: string,
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createServerClient()

  // 1. Check current balance again within transaction/logic
  const { data: credits, error: fetchError } = await supabase
    .from("user_credits")
    .select("id, minutes_used, minute_limit")
    .eq("user_id", userId)
    .single()

  if (fetchError || !credits) return { success: false, error: "Failed to fetch user credits" }

  if (credits.minutes_used + minutes > credits.minute_limit) {
    return { success: false, error: "Insufficient minute balance" }
  }

  // 2. Update the balance
  const { error: updateError } = await supabase
    .from("user_credits")
    .update({
      minutes_used: credits.minutes_used + minutes,
      updated_at: new Date().toISOString(),
    })
    .eq("user_id", userId)

  if (updateError) return { success: false, error: "Failed to update minute balance" }

  // 3. Log the usage history
  const { error: historyError } = await supabase.from("usage_history").insert({
    user_id: userId,
    project_id: projectId,
    minutes_deducted: minutes,
    description,
  })

  if (historyError) {
    console.error("[v0] Failed to log usage history:", historyError)
    // We don't fail the whole operation if history fails, but we log it
  }

  return { success: true }
}

/**
 * Resets user minutes (usually called via webhook on billing renewal)
 */
export async function resetUserMinutes(userId: string): Promise<boolean> {
  const supabase = await createServerClient()

  const { error } = await supabase
    .from("user_credits")
    .update({
      minutes_used: 0,
      last_reset_at: new Date().toISOString(),
    })
    .eq("user_id", userId)

  return !error
}
