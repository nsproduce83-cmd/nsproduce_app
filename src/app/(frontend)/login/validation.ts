export type FieldErrors = {
  email?: string;
  password?: string;
  privacy?: string;
  captcha?: string;
};

export function validateEmail(email: string): string | undefined {
  if (!email.trim()) return "メールアドレスを入力してください。";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return "正しいメールアドレスの形式で入力してください。";
  }
  return undefined;
}

export function validateStrictPassword(pw: string): string | undefined {
  if (!pw) return "パスワードを入力してください。";
  if (pw.length < 8) return "パスワードは8文字以上で入力してください。";
  if (!/[a-z]/.test(pw)) return "英小文字（a〜z）を1文字以上含めてください。";
  if (!/[A-Z]/.test(pw)) return "英大文字（A〜Z）を1文字以上含めてください。";
  if (!/[0-9]/.test(pw)) return "数字（0〜9）を1文字以上含めてください。";
  if (!/[^a-zA-Z0-9]/.test(pw)) {
    return "記号（!@#$%^&* など）を1文字以上含めてください。";
  }
  return undefined;
}

export function translateAuthError(message: string): string {
  const msg = message.toLowerCase();

  if (msg.includes("new password should be different from the old password")) {
    return "現在設定されているパスワードと同じパスワードは設定できません。別のパスワードを入力してください。";
  }
  if (msg.includes("invalid login credentials")) {
    return "メールアドレスまたはパスワードが正しくありません。";
  }
  if (msg.includes("user already registered") || msg.includes("already been registered")) {
    return "このメールアドレスはすでに会員登録されています。ログイン画面よりログインしてください。";
  }
  if (msg.includes("email not confirmed")) {
    return "メールアドレスの本登録（認証）が完了していません。届いた確認メール内のリンクをクリックしてください。";
  }
  if (msg.includes("captcha") || msg.includes("timeout-or-duplicate")) {
    return "認証チェックの有効期限が切れました。お手数ですが再度認証チェックを行ってください。";
  }
  if (msg.includes("rate limit") || msg.includes("too many requests") || msg.includes("for security purposes")) {
    return "短時間にリクエストが集中しています。1分ほどおいてから再度お試しください。";
  }
  if (msg.includes("password should be at least")) {
    return "パスワードは8文字以上で、英大文字・英小文字・数字・記号をすべて含めてください。";
  }
  if (msg.includes("auth session missing") || msg.includes("session expired")) {
    return "セッションの有効期限が切れました。再度ログイン（またはメールのリンクからやり直し）を行ってください。";
  }

  return "処理中にエラーが発生しました。入力内容をご確認のうえ、時間をおいて再度お試しください。";
}