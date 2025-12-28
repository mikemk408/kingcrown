import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"
import Stripe from "stripe"

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2024-06-20",
})

export async function POST(req: Request) {
  const formData = await req.formData()
  const projectId = formData.get("projectId") as string

  const supabase = await createServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return new NextResponse("Unauthorized", { status: 401 })
  }

  try {
    // <CHANGE> Fetch dynamic pricing from database instead of hardcoded price ID
    const { data: pricingConfig } = await supabase
      .from("pricing_config")
      .select("price_id, amount")
      .eq("product_name", "Professional Video SEO")
      .single()

    if (!pricingConfig) {
      throw new Error("Pricing configuration not found")
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price: pricingConfig.price_id, // <CHANGE> Now uses dynamic price from database
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/studio/${projectId}?success=true`,
      cancel_url: `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/studio/${projectId}?canceled=true`,
      metadata: {
        projectId,
        userId: user.id,
        type: "seo_upsell",
      },
    })

    return NextResponse.redirect(session.url!, { status: 303 })
  } catch (err: any) {
    console.error("[v0] Stripe Error:", err)
    return new NextResponse("Error creating checkout session", { status: 500 })
  }
}
