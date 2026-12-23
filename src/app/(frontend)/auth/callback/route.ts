import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'

function isAllowedForwardedHost(host: string, origin: string): boolean {
  const normalized = host.toLowerCase().trim()
  if (!normalized || /[\s/\\@]/.test(normalized)) return false
  try {
    const originHost = new URL(origin).host.toLowerCase()
    if (normalized === originHost) return true
  } catch {
    // ignore
  }
  return (
    normalized === 'www.nsproduce.com' ||
    normalized === 'nsproduce.com' ||
    normalized.endsWith('.vercel.app')
  )
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')

  // 先頭が "/" かつプロトコル相対 URL ("//" や "/\") でない内部パスのみ許可
  const nextParam = searchParams.get('next')
  const next =
    nextParam &&
    nextParam.startsWith('/') &&
    !nextParam.startsWith('//') &&
    !nextParam.startsWith('/\\')
      ? nextParam
      : '/works'

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)

    if (!error) {
      const forwardedHost = request.headers.get('x-forwarded-host')
      const isLocalEnv = process.env.NODE_ENV === 'development'

      if (isLocalEnv) {
        return NextResponse.redirect(`${origin}${next}`)
      } else if (forwardedHost && isAllowedForwardedHost(forwardedHost, origin)) {
        return NextResponse.redirect(`https://${forwardedHost}${next}`)
      } else {
        return NextResponse.redirect(`${origin}${next}`)
      }
    }
  }

  // 認証失敗時やリンク期限切れ時はログイン画面へ戻す
  return NextResponse.redirect(`${origin}/login?error=auth_failed`)
}
