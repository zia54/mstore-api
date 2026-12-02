import { NextResponse } from 'next/server';

export async function GET() {
  const status = {
    payments: {
      cod: true,
      jazzcashConfigured: Boolean(process.env.JAZZCASH_MERCHANT_ID && process.env.JAZZCASH_HASH_KEY),
      easypaisaConfigured: Boolean(process.env.EASYPAISA_STORE_ID && process.env.EASYPAISA_HASH_KEY),
      stripeConfigured: Boolean(process.env.STRIPE_SECRET_KEY)
    },
    courier: {
      tcsConfigured: Boolean(process.env.TCS_API_KEY),
      leopardsConfigured: Boolean(process.env.LEOPARDS_API_KEY),
      traxConfigured: Boolean(process.env.TRAX_API_TOKEN)
    },
    notifications: {
      emailConfigured: Boolean(process.env.RESEND_API_KEY || process.env.SMTP_HOST),
      smsConfigured: Boolean(process.env.TWILIO_AUTH_TOKEN || process.env.SMS_API_KEY)
    },
    databaseConfigured: Boolean(process.env.DATABASE_URL)
  };
  return NextResponse.json({ status, timestamp: new Date().toISOString() });
}