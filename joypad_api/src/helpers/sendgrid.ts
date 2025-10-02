import sgMail from "@sendgrid/mail";

sgMail.setApiKey(process.env.SENDGRID_API_KEY!);

export async function sendVerificationEmail(to: string, verificationUrl: string) {
  try {
    const msg = {
      to,
      from: "Joypad <andresaoperez@hotmail.com>", 
      templateId: "d-a0e86f45af5c4082ae604e7f5202ef28", 
      dynamic_template_data: {
        verificationUrl,
      },
    };

    await sgMail.send(msg);
    console.log("Verification email sent to", to);
  } catch (error) {
    console.error("Error sending email:", error);
  }
}
