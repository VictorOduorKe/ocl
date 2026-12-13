<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Confirm Your Subscription</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #1e293b; background-color: #f8fafc; padding: 24px;">
    <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; border: 1px solid #e2e8f0; overflow: hidden;">
        <div style="background-color: #0b192c; color: #ffffff; padding: 24px; border-bottom: 4px solid #f59e0b;">
            <h1 style="margin: 0; font-size: 20px; font-weight: 800;">CivicWatch AI Kenya</h1>
            <p style="margin: 4px 0 0 0; font-size: 13px; color: #cbd5e1;">Open Civic AI Lab Updates</p>
        </div>
        <div style="padding: 24px;">
            <h2 style="font-size: 18px; font-weight: 700; color: #0b192c; margin-top: 0;">Please Confirm Your Email Subscription</h2>
            <p style="font-size: 14px; color: #475569; leading-relaxed: true;">
                Thank you for your interest in receiving public engagement updates, constitutional accountability advisories, and civic innovation announcements from Open Civic AI Lab.
            </p>
            <p style="font-size: 14px; color: #475569;">
                Under Kenya Data Protection Act standards and double opt-in verification principles, please confirm your subscription by clicking the button below:
            </p>
            <div style="text-align: center; margin: 32px 0;">
                <a href="{{ $verificationUrl }}" style="display: inline-block; background-color: #0b192c; color: #ffffff; font-weight: 700; font-size: 14px; text-decoration: none; padding: 12px 28px; border-radius: 8px; border-bottom: 2px solid #f59e0b;">
                    Confirm My Subscription
                </a>
            </div>
            <p style="font-size: 12px; color: #64748b;">
                Or copy and paste this link into your browser:<br>
                <a href="{{ $verificationUrl }}" style="color: #0284c7; word-break: break-all;">{{ $verificationUrl }}</a>
            </p>
            <p style="font-size: 12px; color: #94a3b8; border-top: 1px solid #f1f5f9; padding-top: 16px; margin-top: 24px;">
                If you did not request this subscription, no action is needed. Your email will not be activated without verification.
            </p>
        </div>
    </div>
</body>
</html>

