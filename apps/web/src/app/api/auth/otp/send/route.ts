import { NextResponse } from 'next/server';
import crypto from 'crypto';

function getSecret(): string {
  return process.env.OTP_SIGNING_SECRET || process.env.AUTH_SECRET || 'mstore-marketplace-otp-secret-2026';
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
    const channel = String(body.channel || (cleanPhone ? 'SMS' : 'EMAIL')).toUpperCase();

    if (!cleanPhone && (!email || !email.includes('@'))) {
      return NextResponse.json(
        { message: 'Please enter a valid mobile number or email address.' },
        { status: 400 }
      );
    }

    const code = String(Math.floor(100000 + Math.random() * 900000));
    const expiresAt = Date.now() + 5 * 60 * 1000;
    const codeHash = crypto.createHash('sha256').update(code).digest('hex');

    const payloadObj = {
      target: cleanPhone || email,
      codeHash,
      expiresAt,
      attempts: 0,
    };

    const encodedPayload = Buffer.from(JSON.stringify(payloadObj)).toString('base64url');
    const signature = crypto
      .createHmac('sha256', getSecret())
      .update(encodedPayload)
      .digest('base64url');
    const otpToken = `${encodedPayload}.${signature}`;

    const messageText = `M Store: Your one-time verification code is ${code}. Valid for 5 minutes. Never share this code with anyone.`;

    let delivered = false;
    let deliveryChannelUsed = channel;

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
          delivered = true;
          deliveryChannelUsed = 'WHATSAPP';
        }
      } catch {}
    }

    const twilioSid = process.env.TWILIO_ACCOUNT_SID;
    const twilioAuth = process.env.TWILIO_AUTH_TOKEN;
    const twilioFrom = process.env.TWILIO_FROM_NUMBER;
    if (!delivered && twilioSid && twilioAuth && twilioFrom && cleanPhone) {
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
          delivered = true;
          deliveryChannelUsed = 'SMS';
        }
      } catch {}
    }

    const resendKey = process.env.RESEND_API_KEY;
    const resendFrom = process.env.RESEND_FROM_EMAIL || 'security@mstore.pk';
    if (!delivered && resendKey && email && email.includes('@')) {
      try {
        const mailRes = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: resendFrom,
            to: [email],
            subject: 'M Store Verification Code',
            text: messageText,
          }),
        });
        if (mailRes.ok) {
          delivered = true;
          deliveryChannelUsed = 'EMAIL';
        }
      } catch {}
    }

    const maskedTarget = cleanPhone
      ? `+${cleanPhone.slice(0, 4)}****${cleanPhone.slice(-2)}`
      : email.replace(/(.{2})(.*)(@.*)/, '$1***$3');

    if (!delivered) {
      return NextResponse.json(
        {
          ok: false,
          message:
            'Live SMS/WhatsApp/Email gateway is not configured on the server yet. Add WHATSAPP_ACCESS_TOKEN + WHATSAPP_PHONE_NUMBER_ID, TWILIO_* credentials, or RESEND_API_KEY in environment variables.',
        },
        { status: 503 }
      );
    }

    return NextResponse.json({
      ok: true,
      otpToken,
      expiresAt,
      channel: deliveryChannelUsed,
      message: `M Store verification code sent via ${deliveryChannelUsed} to ${maskedTarget}. Please enter the code you received.`,
    });
  } catch {
    return NextResponse.json({ message: 'Unable to process OTP request.' }, { status: 500 });
  }
}
