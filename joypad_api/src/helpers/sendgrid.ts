import sgMail from "@sendgrid/mail";

sgMail.setApiKey(process.env.SENDGRID_API_KEY!);

export async function sendVerificationEmail(
  to: string,
  verificationUrl: string
) {
  try {
    const msg = {
      to,
      from: "Joypad <andresaoperez@hotmail.com>",
      templateId: "d-c6a108c7758c4d5f8fdcd110729e5dcd",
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

export async function sendRecoverPasswordEmail(
  to: string,
  code: string,
  username: string,
  expiry: number
) {
  try {
    const expiryInMinutes = Math.floor(expiry / 60);

    const msg = {
      to,
      from: "Joypad <andresaoperez@hotmail.com>",
      templateId: "d-43966f1085024f378cd81dba5f83ddc0",
      dynamic_template_data: {
        username: username,
        first_number: code.charAt(0),
        second_number: code.charAt(1),
        third_number: code.charAt(2),
        fourth_number: code.charAt(3),
        expiricy: expiryInMinutes,

      },
    };

    await sgMail.send(msg);
    console.log("Verification email sent to", to);
  } catch (error) {
    console.error("Error sending email:", error);
  }
}
