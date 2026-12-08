import { NextResponse } from 'next/server';
import crypto from 'crypto';

function getSecret(): string {
  return process.env.OTP_SIGNING_SECRET || process.env.AUTH_SECRET || 'mstore-otp-secret-key-2026';
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const otpToken = String(body.otpToken || '').trim();
    const code = String(body.code || '').replace(/\D/g, '').trim();

    if (!otpToken || code.length !== 6) {
      return NextResponse.json({ valid: false, message: 'Enter a valid 6-digit OTP code.' }, { status: 400 });
    }

    const parts = otpToken.split('.');
    if (parts.length !== 2) {
      return NextResponse.json({ valid: false, message: 'Invalid OTP token.' }, { status: 400 });
    }

    const [encodedPayload, signature] = parts;
    const expectedSig = crypto
      .createHmac('sha256', getSecret())
      .update(encodedPayload)
      .digest('base64url');

    const sigBuf = Buffer.from(signature);
    const expBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return NextResponse.json({ valid: false, message: 'OTP signature verification failed.' }, { status: 401 });
    }

    const payload = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8'));
    if (Date.now() > Number(payload.expiresAt || 0)) {
      return NextResponse.json({ valid: false, message: 'OTP code has expired. Request a new code.' }, { status: 400 });
    }

    if (String(payload.code) !== code) {
      return NextResponse.json({ valid: false, message: 'Incorrect OTP code. Please check and try again.' }, { status: 400 });
    }

    return NextResponse.json({ valid: true, target: payload.target });
  } catch {
    return NextResponse.json({ valid: false, message: 'OTP verification error.' }, { status: 500 });
  }
}
