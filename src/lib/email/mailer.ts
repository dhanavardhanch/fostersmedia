import { Resend } from "resend";
import { getEmailFrom, getSiteUrl, isResendConfigured } from "@/lib/env";

export interface EmailMessage {
  to: string;
  subject: string;
  html: string;
  text: string;
}

export interface EmailSendResult {
  sent: boolean;
  provider: "resend" | "local-log";
  id?: string;
  error?: string;
}

const recentSentEmails: Array<EmailMessage & { sentAt: string; provider: string }> = [];

export function getRecentEmailLog() {
  return recentSentEmails.slice(0, 25);
}

function wrapEditorialHtml(title: string, bodyHtml: string, cta?: { label: string; url: string }) {
  return `<!DOCTYPE html>
<html>
  <body style="margin:0;padding:32px 16px;background:#F4F3EF;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:#0D0D0C;">
    <table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#FFFFFF;border:1px solid #DFDDD6;">
      <tr>
        <td style="padding:24px 28px;background:#0D0D0C;color:#F4F3EF;">
          <div style="font-family:Georgia,serif;font-size:20px;letter-spacing:-0.02em;">fosters media</div>
          <div style="font-size:11px;letter-spacing:0.16em;text-transform:uppercase;color:#A99D91;margin-top:4px;">Creator Operations</div>
        </td>
      </tr>
      <tr>
        <td style="padding:28px;">
          <h1 style="margin:0 0 14px;font-family:Georgia,serif;font-size:22px;font-weight:500;color:#0D0D0C;">${title}</h1>
          <div style="font-size:14px;line-height:1.65;color:#2E2620;">${bodyHtml}</div>
          ${
            cta
              ? `<div style="margin-top:24px;"><a href="${cta.url}" style="display:inline-block;background:#66655F;color:#FFFFFF;text-decoration:none;padding:11px 20px;font-size:13px;font-weight:500;border-radius:2px;">${cta.label}</a></div>`
              : ""
          }
        </td>
      </tr>
      <tr>
        <td style="padding:18px 28px;border-top:1px solid #EBE9E3;font-size:11px;color:#6B5F55;">
          Fosters Media · Mumbai &amp; Bengaluru · Automated notification from your campaign portal.
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export async function sendEmail(message: EmailMessage): Promise<EmailSendResult> {
  if (!isResendConfigured()) {
    recentSentEmails.unshift({
      ...message,
      sentAt: new Date().toISOString(),
      provider: "local-log",
    });
    return { sent: true, provider: "local-log", id: `local_${Date.now()}` };
  }

  try {
    const resend = new Resend(process.env.RESEND_API_KEY);
    const { data, error } = await resend.emails.send({
      from: getEmailFrom(),
      to: message.to,
      subject: message.subject,
      html: message.html,
      text: message.text,
    });
    if (error) {
      return { sent: false, provider: "resend", error: error.message };
    }
    recentSentEmails.unshift({
      ...message,
      sentAt: new Date().toISOString(),
      provider: "resend",
    });
    return { sent: true, provider: "resend", id: data?.id };
  } catch (err) {
    return {
      sent: false,
      provider: "resend",
      error: err instanceof Error ? err.message : "Email dispatch failed",
    };
  }
}

export const emailTemplates = {
  creatorInvite(params: { fullName: string; email: string; tempPassword?: string }) {
    const siteUrl = getSiteUrl();
    const extra = params.tempPassword
      ? `<p style="margin:12px 0;">A temporary password has been generated for your first sign-in. You will be prompted to set a new password immediately after logging in.</p>`
      : `<p style="margin:12px 0;">Use your invite link or Google sign-in with <strong>${params.email}</strong> to activate your Fosters Media Creator Portal.</p>`;
    return {
      subject: "Your Fosters Media Creator Portal account is ready",
      html: wrapEditorialHtml(
        `Welcome to Fosters Media, ${params.fullName.split(" ")[0]}`,
        `<p style="margin:0 0 12px;">Your creator account has been provisioned by the Fosters Media producer team. Inside your portal you can review assigned campaign briefs, upload visit proofs, and track INR settlements.</p>${extra}`,
        { label: "Sign in to Creator Portal", url: `${siteUrl}/login` }
      ),
      text: `Welcome to Fosters Media, ${params.fullName}. Sign in at ${siteUrl}/login using ${params.email}.`,
    };
  },

  campaignAssigned(params: {
    creatorName: string;
    creatorEmail: string;
    campaignTitle: string;
    brandName: string;
    feeFormatted: string;
    visitsCount: number;
    campaignPin: string;
    campaignId: string;
  }) {
    const siteUrl = getSiteUrl();
    return {
      subject: `Campaign assigned: ${params.campaignTitle} (PIN inside)`,
      html: wrapEditorialHtml(
        `New assignment: ${params.campaignTitle}`,
        `<p>Hi ${params.creatorName.split(" ")[0]},</p><p>You have been assigned to <strong>${params.campaignTitle}</strong> for <strong>${params.brandName}</strong>.</p><p><strong>Agreed Fee:</strong> ${params.feeFormatted}<br/><strong>Scheduled Visits:</strong> ${params.visitsCount}</p><div style="margin:18px 0;padding:14px 16px;background:#F4F3EF;border:1px solid #DFDDD6;"><div style="font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#6B5F55;">Creator Portal Access</div><div style="margin-top:6px;font-size:13px;"><strong>Email:</strong> ${params.creatorEmail}<br/><strong>Campaign PIN:</strong> <span style="font-family:monospace;font-size:16px;letter-spacing:0.18em;color:#0D0D0C;">${params.campaignPin}</span></div></div><p>Sign in with your email and this Campaign PIN to view the brief and upload your visit proofs.</p>`,
        { label: "Open Creator Login", url: `${siteUrl}/login` }
      ),
      text: `You have been assigned to ${params.campaignTitle} (${params.brandName}). Agreed fee: ${params.feeFormatted}. Log in at ${siteUrl}/login using email ${params.creatorEmail} and Campaign PIN ${params.campaignPin}.`,
    };
  },

  visitReviewed(params: {
    creatorName: string;
    visitTitle: string;
    campaignTitle: string;
    status: "approved" | "needs_changes" | "rejected";
    note: string;
    visitId: string;
  }) {
    const siteUrl = getSiteUrl();
    const labelMap = {
      approved: "Visit Approved",
      needs_changes: "Changes Requested on Visit Proof",
      rejected: "Visit Submission Rejected",
    };
    return {
      subject: `${labelMap[params.status]}: ${params.visitTitle}`,
      html: wrapEditorialHtml(
        labelMap[params.status],
        `<p>Hi ${params.creatorName.split(" ")[0]},</p><p>Your submission for <strong>${params.visitTitle}</strong> (${params.campaignTitle}) has been marked <strong>${params.status.replace("_", " ")}</strong>.</p>${params.note ? `<p style="padding:12px 14px;background:#F4F3EF;border-left:2px solid #66655F;"><strong>Producer Note:</strong> ${params.note}</p>` : ""}`,
        { label: "Open Visit Submission", url: `${siteUrl}/creator/visits/${params.visitId}` }
      ),
      text: `Your submission for ${params.visitTitle} (${params.campaignTitle}) is now ${params.status}. ${params.note}`,
    };
  },

  paymentPaid(params: {
    creatorName: string;
    campaignTitle: string;
    amountFormatted: string;
    method: string;
    referenceNo: string;
  }) {
    const siteUrl = getSiteUrl();
    return {
      subject: `Payout settled: ${params.amountFormatted} (${params.campaignTitle})`,
      html: wrapEditorialHtml(
        `Settlement completed — ${params.amountFormatted}`,
        `<p>Hi ${params.creatorName.split(" ")[0]},</p><p>Your payout for <strong>${params.campaignTitle}</strong> has been marked paid.</p><p><strong>Amount:</strong> ${params.amountFormatted}<br/><strong>Method:</strong> ${params.method.toUpperCase()}<br/><strong>Reference No:</strong> ${params.referenceNo}</p>`,
        { label: "View Settlements & Receipt", url: `${siteUrl}/creator/payments` }
      ),
      text: `Your payout of ${params.amountFormatted} for ${params.campaignTitle} was settled via ${params.method.toUpperCase()} (Ref: ${params.referenceNo}).`,
    };
  },
};
