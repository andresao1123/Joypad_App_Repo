import sgMail from "@sendgrid/mail";
import { User } from "../models/user";

sgMail.setApiKey(process.env.SENDGRID_API_KEY!);

export async function sendVerificationEmail(
  to: string,
  verificationUrl: string
) {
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
      templateId: "d-7e81ff466a9f41869aed721e264787fd",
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
