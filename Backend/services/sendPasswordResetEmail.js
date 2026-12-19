const sendPasswordResetEmail = async ({ to, resetUrl }) => {
  const apiKey = process.env.RESEND_API_KEY
  const from = process.env.RESET_EMAIL_FROM
  if (!apiKey || !from) {
    const error = new Error("Password reset email is not configured")
    error.code = "EMAIL_NOT_CONFIGURED"
    throw error
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    signal: AbortSignal.timeout(10000),
    body: JSON.stringify({
      from,
      to: [to],
      subject: "Reset your EchoFlow password",
      text: `We received a request to reset your EchoFlow password. Use this link within 30 minutes:\n\n${resetUrl}\n\nIf you did not request this, you can ignore this email.`,
      html: `<p>We received a request to reset your EchoFlow password.</p><p><a href="${resetUrl}">Reset your password</a></p><p>This link expires in 30 minutes. If you did not request this, you can ignore this email.</p>`,
    }),
  })

  if (!response.ok) {
    throw new Error("Email provider rejected the password reset email")
  }
}

module.exports = sendPasswordResetEmail
