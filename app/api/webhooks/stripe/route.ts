import { type NextRequest, NextResponse } from "next/server"
import { headers } from "next/headers"
import Stripe from "stripe"
import { createClient } from "@/lib/supabase/server"
import { resetUserMinutes } from "@/lib/usage"

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2024-11-20.acacia",
})

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!

export async function POST(request: NextRequest) {
  const body = await request.text()
  const headersList = await headers()
  const signature = headersList.get("stripe-signature")!

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret)
  } catch (err) {
    console.error("[v0] Webhook signature verification failed:", err)
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 })
  }

  const supabase = await createServerClient()

  try {
    switch (event.type) {
      case "invoice.payment_succeeded": {
        const invoice = event.data.object as Stripe.Invoice
        const customerId = invoice.customer as string
        const subscriptionId = invoice.subscription as string

        // Find user by Stripe customer ID
        const { data: profile } = await supabase
          .from("profiles")
          .select("id")
          .eq("stripe_customer_id", customerId)
          .single()

        if (profile) {
          console.log("[v0] Resetting minutes for user:", profile.id)
          await resetUserMinutes(profile.id)

          // Update subscription renewal date
          await supabase
            .from("user_credits")
            .update({
              last_reset_at: new Date().toISOString(),
            })
            .eq("user_id", profile.id)
        }
        break
      }

      case "customer.subscription.updated": {
        const subscription = event.data.object as Stripe.Subscription
        const customerId = subscription.customer as string

        const { data: profile } = await supabase
          .from("profiles")
          .select("id")
          .eq("stripe_customer_id", customerId)
          .single()

        if (profile) {
          // Determine plan type from subscription
          const metadata = subscription.metadata
          let planType: "free" | "pro" | "enterprise" = "free"
          let minuteLimit = 20

          // Map Stripe plan to internal plan type
          if (subscription.items.data[0]?.price.nickname?.toLowerCase().includes("pro")) {
            planType = "pro"
            minuteLimit = 200
          } else if (subscription.items.data[0]?.price.nickname?.toLowerCase().includes("enterprise")) {
            planType = "enterprise"
            minuteLimit = 1000
          }

          console.log("[v0] Updating subscription plan for user:", profile.id, "to", planType)

          await supabase
            .from("user_credits")
            .update({
              plan_type: planType,
              minute_limit: minuteLimit,
            })
            .eq("user_id", profile.id)
        }
        break
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription
        const customerId = subscription.customer as string

        const { data: profile } = await supabase
          .from("profiles")
          .select("id")
          .eq("stripe_customer_id", customerId)
          .single()

        if (profile) {
          console.log("[v0] Downgrading user to free plan:", profile.id)

          // Downgrade to free plan
          await supabase
            .from("user_credits")
            .update({
              plan_type: "free",
              minute_limit: 20,
              minutes_used: 0,
            })
            .eq("user_id", profile.id)
        }
        break
      }

      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session
        const customerId = session.customer as string
        const userId = session.client_reference_id

        if (userId && customerId) {
          // Link Stripe customer ID to user profile
          await supabase.from("profiles").update({ stripe_customer_id: customerId }).eq("id", userId)

          console.log("[v0] Linked Stripe customer", customerId, "to user", userId)
        }
        break
      }

      default:
        console.log(`[v0] Unhandled event type: ${event.type}`)
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error("[v0] Error processing webhook:", error)
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 })
  }
}
