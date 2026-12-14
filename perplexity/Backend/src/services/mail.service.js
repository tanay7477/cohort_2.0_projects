// import nodemailer from 'nodemailer'
// //read notes

// const transporter = nodemailer.createTransport({
//     service:'gmail',
//     auth:{
//         type:'OAuth2' ,
//         user: process.env.GOOGLE_USER,
//         clientSecret: process.env.GOOGLE_CLIENT_SECRET,
//         refreshToken: process.env.GOOGLE_REFRESH_TOKEN,
//         clientId: process.env.GOOGLE_CLIENT_ID

//     }
// })

// transporter.verify()
//     .then(() => {
//         console.log('Email trabsporter Ready for send emails')
//     })
//     .catch((err) => {
//         console.error("Error occurred while verifying email transporter:", err)
//     })

// export async function sendEmail({to,subject,html,text}){
//     const mailoptions = {
//         from: process.env.GOOGLE_USER,
//         to,
//         subject,
//         html,
//         text
//     };

//     const details = await transporter.sendMail(mailoptions)
//     console.log('Email sent successfully:', details)
// }

import { google } from "googleapis";

const oAuth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    "https://developers.google.com/oauthplayground"
);

oAuth2Client.setCredentials({
    refresh_token: process.env.GOOGLE_REFRESH_TOKEN,
});

const gmail = google.gmail({ version: "v1", auth: oAuth2Client });

export async function sendEmail({ to, subject, html, text }) {
    const encodedSubject = `=?UTF-8?B?${Buffer.from(subject).toString("base64")}?=`;

    const message = [
        `From: ${process.env.GOOGLE_USER}`,
        `To: ${to}`,
        `Subject: ${encodedSubject}`,
        "MIME-Version: 1.0",
        'Content-Type: text/html; charset="UTF-8"',
        "",
        html || text || "",
    ].join("\r\n");

    const res = await gmail.users.messages.send({
        userId: "me",
        requestBody: { raw: Buffer.from(message).toString("base64url") },
    });

    console.log("Email sent successfully:", res.data.id);
}