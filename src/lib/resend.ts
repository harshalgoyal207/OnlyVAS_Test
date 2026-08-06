import { Resend } from 'resend';

if (!process.env.RESEND_API_KEY) {
  console.warn("Missing RESEND_API_KEY environment variable. Emails will not be sent.");
}

export const resend = new Resend(process.env.RESEND_API_KEY || "re_dummy");

export const sendEmail = async ({
  to,
  subject,
  html,
}: {
  to: string;
  subject: string;
  html: string;
}) => {
  if (!process.env.RESEND_API_KEY) {
    console.log("Simulating email send (No API Key):", { to, subject });
    return { success: true };
  }

  try {
    const data = await resend.emails.send({
      from: 'OnlyVAs <notifications@onlyvas.com>', // Update this to your verified domain later
      to,
      subject,
      html,
    });
    
    return { success: true, data };
  } catch (error) {
    console.error("Email send failed:", error);
    return { success: false, error };
  }
};
