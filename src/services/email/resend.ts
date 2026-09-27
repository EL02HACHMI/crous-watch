interface ResendEmail {
    to: string;
    subject: string;
    html: string;
}

export async function sendResendEmail(email: ResendEmail): Promise<boolean> {
    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.EMAIL_FROM || 'onboarding@resend.dev';

    if (!apiKey) {
        console.warn('Email notification skipped: RESEND_API_KEY is not configured.');
        return false;
    }

    const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            from,
            to: [email.to],
            subject: email.subject,
            html: email.html,
        }),
    });

    if (!response.ok) {
        const details = await response.text();
        throw new Error(`Resend email failed (${response.status}): ${details}`);
    }

    return true;
}
