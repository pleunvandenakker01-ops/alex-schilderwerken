import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { naam, telefoon, email, werkType, omschrijving } = body;

  if (!naam || !telefoon || !email) {
    return NextResponse.json({ error: "Verplichte velden ontbreken" }, { status: 400 });
  }

  const gmailUser = process.env.GMAIL_USER;
  const gmailPass = process.env.GMAIL_APP_PASSWORD;

  if (!gmailUser || !gmailPass) {
    console.log("Contact form submission:", { naam, telefoon, email, werkType, omschrijving });
    return NextResponse.json({ ok: true });
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: gmailUser,
      pass: gmailPass,
    },
  });

  await transporter.sendMail({
    from: `"Lanotte Schilderwerken" <${gmailUser}>`,
    to: "schildersbedrijf.lanotte@gmail.com",
    replyTo: email,
    subject: `Nieuwe offerte-aanvraag van ${naam}`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #1B3A6B;">Nieuwe offerte-aanvraag</h2>
        <table style="width: 100%; border-collapse: collapse;">
          <tr><td style="padding: 8px 0; color: #888; font-size: 13px;">Naam</td><td style="padding: 8px 0;">${naam}</td></tr>
          <tr><td style="padding: 8px 0; color: #888; font-size: 13px;">Telefoon</td><td style="padding: 8px 0;"><a href="tel:${telefoon}">${telefoon}</a></td></tr>
          <tr><td style="padding: 8px 0; color: #888; font-size: 13px;">E-mail</td><td style="padding: 8px 0;"><a href="mailto:${email}">${email}</a></td></tr>
          <tr><td style="padding: 8px 0; color: #888; font-size: 13px;">Type werk</td><td style="padding: 8px 0;">${werkType || "Niet opgegeven"}</td></tr>
        </table>
        ${omschrijving ? `<h3 style="color: #1B3A6B; margin-top: 20px;">Omschrijving</h3><p style="color: #555; line-height: 1.6;">${omschrijving}</p>` : ""}
      </div>
    `,
  });

  return NextResponse.json({ ok: true });
}
