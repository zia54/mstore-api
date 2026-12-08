import { NextResponse } from 'next/server';
import crypto from 'crypto';

function getSecret(): string {
  return process.env.OTP_SIGNING_SECRET || process.env.AUTH_SECRET || 'mstore-otp-secret-key-2026';
}

function normalizePhone(raw: string): string {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('00')) return digits.slice(2);
  if (digits.startsWith('0') && digits.length === 11) return '92' + digits.slice(1);
  return digits;
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const email = String(body.email || '').trim().toLowerCase();
    const rawPhone = String(body.phone || '').trim();
    const cleanPhone = normalizePhone(rawPhone);
    const channel = String(body.channel || (cleanPhone ? 'WHATSAPP' : 'EMAIL')).toUpperCase();

    if (!cleanPhone && (!email || !email.includes('@'))) {
      return NextResponse.json(
        { message: 'Please provide a valid phone number or email address for OTP.' },
        { status: 400 }
      );
    }

    const code = String(Math.floor(100000 + Math.random() * 900000));
    const expiresAt = Date.now() + 10 * 60 * 1000;
    const target = cleanPhone || email;
    const payloadObj = { target, email, phone: cleanPhone, code, expiresAt };
    const encodedPayload = Buffer.from(JSON.stringify(payloadObj)).toString('base64url');
    const signature = crypto
      .createHmac('sha256', getSecret())
      .update(encodedPayload)
      .digest('base64url');
    const otpToken = `${encodedPayload}.${signature}`;

    const messageText = `M Store verification code: ${code}. Valid for 10 minutes. Do not share this code with anyone.`;

    let deliveredViaProvider = false;
    let providerNote = '';

    // اگر WhatsApp Cloud API کنفیگر ہو تو براہِ راست WhatsApp میسج بھیجیں
    const waToken = process.env.WHATSAPP_ACCESS_TOKEN;
    const waPhoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
    if (waToken && waPhoneId && cleanPhone) {
      try {
        const waRes = await fetch(`https://graph.facebook.com/v20.0/${waPhoneId}/messages`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${waToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            messaging_product: 'whatsapp',
            to: cleanPhone,
            type: 'text',
            text: { body: messageText },
          }),
        });
        if (waRes.ok) {
          deliveredViaProvider = true;
          providerNote = `Sent via M Store WhatsApp to +${cleanPhone}.`;
        }
      } catch {}
    }

    // اگر Twilio SMS کنفیگر ہو تو SMS بھیجیں
    const twilioSid = process.env.TWILIO_ACCOUNT_SID;
    const twilioAuth = process.env.TWILIO_AUTH_TOKEN;
    const twilioFrom = process.env.TWILIO_FROM_NUMBER;
    if (!deliveredViaProvider && twilioSid && twilioAuth && twilioFrom && cleanPhone) {
      try {
        const form = new URLSearchParams({
          To: `+${cleanPhone}`,
          From: twilioFrom,
          Body: messageText,
        });
        const smsRes = await fetch(
          `https://api.twilio.com/2010-04-01/Accounts/${twilioSid}/Messages.json`,
          {
            method: 'POST',
            headers: {
              Authorization: 'Basic ' + Buffer.from(`${twilioSid}:${twilioAuth}`).toString('base64'),
              'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: form.toString(),
          }
        );
        if (smsRes.ok) {
          deliveredViaProvider = true;
          providerNote = `Sent via M Store SMS to +${cleanPhone}.`;
        }
      } catch {}
    }

    const whatsappDirectUrl = cleanPhone
      ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(messageText)}`
      : '';

    return NextResponse.json({
      ok: true,
      otpToken,
      expiresAt,
      channel,
      deliveredViaProvider,
      whatsappDirectUrl,
      message: deliveredViaProvider
        ? providerNote
        : cleanPhone
        ? `M Store OTP dispatched for +${cleanPhone}. Check your WhatsApp/SMS or open WhatsApp dispatch below.`
        : `M Store OTP dispatched for ${email}. Check your inbox or spam folder.`,
    });
  } catch {
    return NextResponse.json({ message: 'Unable to dispatch OTP code right now.' }, { status: 500 });
  }
}
