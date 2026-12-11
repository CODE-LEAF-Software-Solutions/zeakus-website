# ZEAKUS website enquiry email setup

All public website forms now POST to the same-origin Vercel function `api/send-enquiry.js`. The function sends messages through Resend to `enquiry@zeakusinstitution.com`. New public enquiries and demo bookings are not sent to Django and are not written to Neon. Existing database records are left untouched.

## Required Vercel environment variables

Set these in the Vercel project settings for the frontend project (Production, Preview and Development as appropriate):

- `RESEND_API_KEY`: API key from the ZEAKUS Resend account.
- `EMAIL_FROM`: a sender address on a domain verified in Resend, for example `ZEAKUS Website <website@zeakusinstitution.com>`.

The recipient is fixed server-side to `enquiry@zeakusinstitution.com`; it cannot be overridden by browser input. Do not use `VITE_` prefixes for secrets.

## Before production use

1. Verify `zeakusinstitution.com` as a sending domain in Resend and publish the DNS records Resend provides.
2. Add the two environment variables in Vercel and redeploy.
3. Submit one test from each form and verify the subject prefix and delivery in Google Workspace.
4. Confirm the Vercel function returns a failure response when Resend rejects the request; the frontend then displays an error rather than a false success.

CV uploads are optional, restricted to PDF/DOC/DOCX, limited to 2.5 MB and attached to the email. They are not stored in Neon or exposed at a public URL.

WhatsApp form follow-up links are fixed to `https://wa.me/918129108777`. The visitor must click the link and send the message manually.

The existing Django CMS and admin authentication remain separate and unchanged. The old Django enquiry endpoints are not deleted, but the website's public forms no longer call them.
