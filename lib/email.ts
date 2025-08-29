import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendInviteEmail(opts: {
  to: string;
  token: string;
  companySlug: string;
  companyName: string;
}) {
  try {
    // Debug: Log environment variables (remove in production!)
    console.log("🔍 Debug Environment Variables:");
    console.log("RESEND_API_KEY exists:", !!process.env.RESEND_API_KEY);
    console.log("RESEND_API_KEY starts with 're_':", process.env.RESEND_API_KEY?.startsWith('re_'));
    console.log("INVITE_FROM:", process.env.INVITE_FROM);
    console.log("APP_URL:", process.env.APP_URL);
    
    // Validate required environment variables
    if (!process.env.RESEND_API_KEY) {
      console.error("❌ Missing RESEND_API_KEY");
      throw new Error("RESEND_API_KEY environment variable is required");
    }
    
    if (!process.env.INVITE_FROM) {
      console.error("❌ Missing INVITE_FROM");
      throw new Error("INVITE_FROM environment variable is required");
    }
    
    if (!process.env.APP_URL) {
      console.error("❌ Missing APP_URL");
      throw new Error("APP_URL environment variable is required");
    }

    const acceptUrl = 
      `${process.env.APP_URL}/accept-invite?token=${encodeURIComponent(opts.token)}` + 
      `&next=${encodeURIComponent(`/${opts.companySlug}/projects`)}`;

    console.log("📧 Attempting to send email:");
    console.log("From:", process.env.INVITE_FROM);
    console.log("To:", opts.to);
    console.log("Subject:", `Invitation to ${opts.companyName}`);
    console.log("Accept URL:", acceptUrl);

    const html = `
      <div style="font-family: system-ui, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #333; margin-bottom: 20px;">You're invited to ${opts.companyName}</h2>
        <p style="color: #666; line-height: 1.5; margin-bottom: 20px;">
          Click the button below to accept your invitation and sign in.
        </p>
        <div style="margin: 30px 0;">
          <a href="${acceptUrl}" 
             style="display: inline-block; padding: 12px 24px; background-color: #007cba; color: white; text-decoration: none; border-radius: 6px; font-weight: 500;">
             Accept invitation
          </a>
        </div>
        <p style="color: #666; line-height: 1.5; margin-bottom: 10px;">
          If the button doesn't work, copy and paste this URL into your browser:
        </p>
        <p style="background-color: #f5f5f5; padding: 10px; border-radius: 4px; word-break: break-all; font-family: monospace; font-size: 14px;">
          ${acceptUrl}
        </p>
      </div>
    `;

    const response = await resend.emails.send({
      from: process.env.INVITE_FROM,
      to: opts.to,
      subject: `Invitation to ${opts.companyName}`,
      html,
    });

    console.log("✅ Email sent successfully:");
    console.log("Response:", JSON.stringify(response, null, 2));

    return { success: true, response };
  } catch (error: any) {
    console.error("❌ Error sending invite email:");
    console.error("Error message:", error.message);
    console.error("Error details:", error);
    
    // Log more specific Resend errors
    if (error.name === 'ResendError') {
      console.error("Resend Error Details:", {
        name: error.name,
        message: error.message,
        cause: error.cause
      });
    }
    
    return { 
      success: false, 
      error: error.message || error.toString() 
    };
  }
}