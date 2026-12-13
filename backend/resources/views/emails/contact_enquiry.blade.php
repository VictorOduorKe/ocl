<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>New Citizen Contact Enquiry</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #1e293b; background-color: #f8fafc; padding: 24px;">
    <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; border: 1px solid #e2e8f0; overflow: hidden;">
        <div style="background-color: #0b192c; color: #ffffff; padding: 24px; border-bottom: 4px solid #f59e0b;">
            <h1 style="margin: 0; font-size: 20px; font-weight: 800;">Open Civic AI Lab</h1>
            <p style="margin: 4px 0 0 0; font-size: 13px; color: #cbd5e1;">New Citizen Contact Enquiry Received</p>
        </div>
        <div style="padding: 24px;">
            <div style="background-color: #f1f5f9; padding: 12px 16px; border-radius: 8px; margin-bottom: 20px;">
                <p style="margin: 0; font-size: 13px; font-weight: 700; color: #0b192c;">
                    Reference Number: <span style="font-family: monospace; color: #b45309;">{{ $enquiry->reference_number }}</span>
                </p>
            </div>
            <table style="width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 20px;">
                <tr>
                    <td style="padding: 6px 0; font-weight: 700; color: #64748b; width: 140px;">Sender Name:</td>
                    <td style="padding: 6px 0; color: #0f172a;">{{ $enquiry->full_name }}</td>
                </tr>
                <tr>
                    <td style="padding: 6px 0; font-weight: 700; color: #64748b;">Sender Email:</td>
                    <td style="padding: 6px 0; color: #0f172a;"><a href="mailto:{{ $enquiry->email }}">{{ $enquiry->email }}</a></td>
                </tr>
                @if($enquiry->phone)
                <tr>
                    <td style="padding: 6px 0; font-weight: 700; color: #64748b;">Phone:</td>
                    <td style="padding: 6px 0; color: #0f172a;">{{ $enquiry->phone }}</td>
                </tr>
                @endif
                <tr>
                    <td style="padding: 6px 0; font-weight: 700; color: #64748b;">Category:</td>
                    <td style="padding: 6px 0; color: #0f172a;"><strong>{{ $enquiry->category }}</strong></td>
                </tr>
                <tr>
                    <td style="padding: 6px 0; font-weight: 700; color: #64748b;">Subject:</td>
                    <td style="padding: 6px 0; color: #0f172a;">{{ $enquiry->subject }}</td>
                </tr>
            </table>
            <div style="background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin-bottom: 20px;">
                <p style="margin: 0 0 8px 0; font-size: 12px; font-weight: 700; color: #64748b; text-transform: uppercase;">Enquiry Message:</p>
                <p style="margin: 0; font-size: 14px; color: #334155; white-space: pre-line;">{{ $enquiry->message }}</p>
            </div>
            <p style="font-size: 12px; color: #94a3b8; margin: 0;">
                Submitted at {{ $enquiry->created_at->format('Y-m-d H:i:s T') }} via CivicWatch AI Public Portal.
            </p>
        </div>
    </div>
</body>
</html>

