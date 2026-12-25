import dotenv from 'dotenv'
dotenv.config()
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

// Resend does not throw when an email fails, it only returns the error.
// So both functions below return true when the email went out and false when not.
const wasSent = ({ error }) => {
  if (error) console.error('Email not sent:', error.message) // see the logs on Render
  return !error
}

export const sendVerificationEmail = async (email, token) => {
  const url = `${process.env.CLIENT_URL}/verify/${token}`
  const result = await resend.emails.send({
    from: 'UniMarket <noreply@rntechnicalservices.com>',
    to: email,
    subject: 'Verify your UniMarket account',
    html: `
      <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
        <h2 style="color: #0D3D3A;">Welcome to UniMarket!</h2>
        <p>Click the button below to verify your email address.</p>
        <a href="${url}" style="display: inline-block; background: #2DD4BF; color: #0D3D3A; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 500; margin: 16px 0;">
          Verify Email
        </a>
        <p style="color: #4F6B69; font-size: 13px;">This link expires in 24 hours.</p>
      </div>
    `
  })
  return wasSent(result)
}

export const sendResetEmail = async (email, token) => {
  const url = `${process.env.CLIENT_URL}/reset-password/${token}`
  const result = await resend.emails.send({
    from: 'UniMarket <noreply@rntechnicalservices.com>',
    to: email,
    subject: 'Reset your UniMarket password',
    html: `
      <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
        <h2 style="color: #0D3D3A;">Reset your password</h2>
        <p>Click the button below to reset your password.</p>
        <a href="${url}" style="display: inline-block; background: #2DD4BF; color: #0D3D3A; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 500; margin: 16px 0;">
          Reset Password
        </a>
        <p style="color: #4F6B69; font-size: 13px;">This link expires in 1 hour. If you didn't request this, ignore this email.</p>
      </div>
    `
  })
  return wasSent(result)
}

