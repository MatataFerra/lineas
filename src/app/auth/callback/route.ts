import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";

/** Tipos de enlace que llegan por correo: el mágico y la confirmación de una cuenta nueva. */
const EMAIL_TYPES: readonly EmailOtpType[] = ["email", "magiclink", "signup"];

/**
 * Destino del enlace del correo. Acepta dos formas:
 * - `token_hash` + `type`: la plantilla apunta directo a este dominio (sin pasar
 *   por supabase.co, que hace ver el correo como phishing) y se verifica acá.
 * - `code`: el flujo PKCE por defecto, si el enlace pasó por Supabase.
 * En ambos casos redirige adonde estaba el usuario.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const next = safeNext(searchParams.get("next"));
  const tokenHash = searchParams.get("token_hash");
  const type = emailType(searchParams.get("type"));
  const code = searchParams.get("code");

  const supabase = await createServerSupabase();
  if (supabase) {
    const result =
      tokenHash && type
        ? await supabase.auth.verifyOtp({ token_hash: tokenHash, type })
        : code
          ? await supabase.auth.exchangeCodeForSession(code)
          : null;
    if (result && !result.error) return NextResponse.redirect(new URL(next, origin));
    if (result?.error) console.error("[auth/callback]", result.error.message);
  }

  return NextResponse.redirect(new URL("/ingresar?error=enlace", origin));
}

function emailType(value: string | null): EmailOtpType | null {
  return EMAIL_TYPES.find((t) => t === value) ?? null;
}

/** Solo rutas internas: evita redirecciones abiertas a otros dominios. */
function safeNext(value: string | null): string {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return "/";
  return value;
}
