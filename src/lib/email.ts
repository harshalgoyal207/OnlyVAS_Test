import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY || "re_dummy");

export async function sendVerificationEmail(email: string, otp: string) {
  // Always log the OTP to the console for easy local development testing!
  console.log(`\n========================================`);
  console.log(`🔐 ONLYVAS VERIFICATION CODE: ${otp}`);
  console.log(`✉️  Sent to: ${email}`);
  console.log(`========================================\n`);

  try {
    const { data, error } = await resend.emails.send({
      from: "OnlyVAs <onboarding@resend.dev>", // Replace with verified domain in production
      to: email,
      subject: "Your OnlyVAs Verification Code",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; background-color: #f8fafc; border-radius: 16px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #0f172a; margin: 0; font-size: 28px; font-weight: 800; letter-spacing: -1px;">
              Only<span style="color: #06b6d4;">VAS</span>
            </h1>
          </div>
          
          <div style="background-color: #ffffff; padding: 40px; border-radius: 12px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);">
            <h2 style="color: #0f172a; margin-top: 0; margin-bottom: 20px; font-size: 20px;">Verify your email address</h2>
            <p style="color: #475569; font-size: 16px; line-height: 1.5; margin-bottom: 30px;">
              Welcome to the premium network for creators and top-tier talent. Please use the verification code below to complete your registration.
            </p>
            
            <div style="background-color: #f1f5f9; padding: 20px; border-radius: 8px; text-align: center; margin-bottom: 30px;">
              <span style="font-size: 32px; font-weight: 700; color: #0f172a; letter-spacing: 4px;">${otp}</span>
            </div>
            
            <p style="color: #64748b; font-size: 14px; margin-bottom: 0;">
              This code will expire in 15 minutes. If you didn't request this code, you can safely ignore this email.
            </p>
          </div>
        </div>
      `,
    });

    if (error) {
      console.error("Resend error:", error);
      return false;
    }

    return true;
  } catch (error) {
    console.error("Failed to send verification email:", error);
    return false;
  }
}

export async function sendPasswordResetEmail(email: string, token: string) {
  const resetLink = `${process.env.NEXT_PUBLIC_APP_URL}/reset-password?token=${token}&email=${encodeURIComponent(email)}`;
  
  // Always log the reset link to the console for easy local development testing!
  console.log(`\n========================================`);
  console.log(`🔑 ONLYVAS PASSWORD RESET LINK:`);
  console.log(`🔗 ${resetLink}`);
  console.log(`✉️  Sent to: ${email}`);
  console.log(`========================================\n`);

  try {
    const { data, error } = await resend.emails.send({
      from: "OnlyVAs <onboarding@resend.dev>", // Replace with verified domain in production
      to: email,
      subject: "Reset your OnlyVAs password",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; background-color: #f8fafc; border-radius: 16px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #0f172a; margin: 0; font-size: 28px; font-weight: 800; letter-spacing: -1px;">
              Only<span style="color: #06b6d4;">VAS</span>
            </h1>
          </div>
          
          <div style="background-color: #ffffff; padding: 40px; border-radius: 12px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);">
            <h2 style="color: #0f172a; margin-top: 0; margin-bottom: 20px; font-size: 20px;">Reset your password</h2>
            <p style="color: #475569; font-size: 16px; line-height: 1.5; margin-bottom: 30px;">
              We received a request to reset the password for your OnlyVAs account. Click the button below to choose a new password:
            </p>
            
            <div style="text-align: center; margin-bottom: 30px;">
              <a href="${resetLink}" style="background-color: #0a1931; color: #ffffff; text-decoration: none; padding: 14px 28px; border-radius: 8px; font-weight: bold; display: inline-block;">Reset Password</a>
            </div>
            
            <p style="color: #64748b; font-size: 14px; margin-bottom: 0;">
              This link will expire in 1 hour. If you didn't request a password reset, you can safely ignore this email.
            </p>
          </div>
        </div>
      `,
    });

    if (error) {
      console.error("Resend error:", error);
      return false;
    }

    return true;
  } catch (error) {
    console.error("Failed to send password reset email:", error);
    return false;
  }
}
