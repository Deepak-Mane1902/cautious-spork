
const sendEmail = async (options) => {
  try {
    const BREVO_API_KEY = process.env.BREVO_API_KEY?.trim();
    const SENDER_EMAIL = process.env.SENDER_EMAIL?.trim();

    const BREVO_API_URL = "https://api.brevo.com/v3/smtp/email";

    if (!BREVO_API_KEY) {
      throw new Error("BREVO_API_KEY is missing in .env");
    }

    if (!SENDER_EMAIL) {
      throw new Error("SENDER_EMAIL is missing in .env");
    }

    if (!options?.email || !options?.subject || !options?.message) {
      throw new Error("Recipient email, subject and message are required");
    }

    const data = {
      sender: {
        name: "RealEstate",
        email: SENDER_EMAIL,
      },
      to: [
        {
          email: options.email,
        },
      ],
      subject: options.subject,
      htmlContent: options.message,
    };

    const response = await fetch(BREVO_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "api-key": BREVO_API_KEY,
      },
      body: JSON.stringify(data),
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      console.error("Brevo API Error:", result);

      throw new Error(
        result.message || `Brevo failed with status ${response.status}`
      );
    }

    console.log("Email accepted by Brevo:", result.messageId);

    return result;
  } catch (error) {
    console.error("Email sending failed:", error.message);
    throw error;
  }
};

// Send OTP email
export const sendOTPEmail = async (email, otp, type) => {
  const isAccountVerification = type === "account_verification";

  const subject = isAccountVerification
    ? "Verify Your RealEstate Account"
    : "RealEstate Booking Verification";

  const message = isAccountVerification
    ? "Please use the following OTP to verify your new RealEstate account."
    : "Please use the following OTP to verify and confirm your event booking.";

  const html = `
    <!DOCTYPE html>
    <html>
    <body style="margin:0;padding:30px;background:#f4f6fb;font-family:Arial,sans-serif;">
      <div style="max-width:500px;margin:auto;background:#fff;border-radius:14px;overflow:hidden;">
        <div style="background:#0d9488;padding:25px;text-align:center;">
          <h1 style="color:#fff;margin:0;">RealEstate</h1>
          <p style="color:#d1fae5;margin-bottom:0;">Your trusted property platform</p>
        </div>

        <div style="padding:30px;text-align:center;">
          <h2 style="color:#111827;">${subject}</h2>
          <p style="color:#6b7280;line-height:1.6;">${message}</p>

          <div style="background:#ecfdf5;border:1px dashed #0d9488;border-radius:10px;padding:20px;margin:25px 0;">
            <h1 style="color:#0f766e;letter-spacing:10px;margin:0;">${otp}</h1>
          </div>

          <p style="color:#6b7280;">This OTP is valid for <strong>5 minutes</strong>.</p>
          <p style="color:#dc2626;font-size:13px;">Never share your OTP with anyone.</p>
        </div>

        <div style="background:#f9fafb;padding:18px;text-align:center;">
          <p style="color:#9ca3af;font-size:12px;margin:0;">
            If you didn't request this code, please ignore this email.
          </p>
          <p style="color:#9ca3af;font-size:12px;">
            &copy; ${new Date().getFullYear()} RealEstate
          </p>
        </div>
      </div>
    </body>
    </html>
  `;

  return await sendEmail({
    email,
    subject,
    message: html,
  });
};

export default sendEmail;
