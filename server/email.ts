import emailjs from '@emailjs/nodejs';

export async function sendProductCodesEmail(
  toEmail: string,
  discordUsername: string,
  orderId: string,
  items: Array<{ productName: string; codes: string[] }>
) {
  try {
    const serviceId = process.env.EMAILJS_SERVICE_ID;
    const templateId = process.env.EMAILJS_TEMPLATE_ID;
    const publicKey = process.env.EMAILJS_PUBLIC_KEY;
    const privateKey = process.env.EMAILJS_PRIVATE_KEY;

    if (!serviceId || !templateId || !publicKey || !privateKey) {
      throw new Error('EmailJS credentials not configured. Please add EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, EMAILJS_PUBLIC_KEY, and EMAILJS_PRIVATE_KEY to your environment variables.');
    }

    // Format codes for the email template
    const codesText = items
      .map((item) => {
        const codesList = item.codes.map((code) => `  - ${code}`).join('\n');
        return `${item.productName}:\n${codesList}`;
      })
      .join('\n\n');

    const codesHtml = items
      .map(
        (item) => `
        <div style="margin-bottom: 24px;">
          <h3 style="margin: 0 0 12px 0; color: #5865f2; font-size: 18px;">${item.productName}</h3>
          <div style="background: #f3f4f6; padding: 16px; border-radius: 8px; font-family: 'Courier New', monospace;">
            ${item.codes.map((code) => `<div style="margin: 8px 0;">${code}</div>`).join('')}
          </div>
        </div>
      `
      )
      .join('');

    const fullHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; line-height: 1.6; color: #1f2937; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #5865f2 0%, #4752c4 100%); padding: 32px; border-radius: 12px 12px 0 0; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 28px;">Discord Store</h1>
            <p style="color: rgba(255, 255, 255, 0.9); margin: 8px 0 0 0;">Your Order is Ready!</p>
          </div>
          
          <div style="background: white; padding: 32px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 12px 12px;">
            <p style="font-size: 16px; margin-top: 0;">Hello <strong>${discordUsername}</strong>,</p>
            
            <p style="font-size: 16px;">Thank you for your order! Your payment has been confirmed and your product codes are ready.</p>
            
            <div style="margin: 32px 0;">
              <h2 style="margin: 0 0 16px 0; color: #1f2937; font-size: 20px;">Your Product Codes</h2>
              ${codesHtml}
            </div>
            
            <div style="background: #fef3c7; border-left: 4px solid #f59e0b; padding: 16px; margin: 24px 0; border-radius: 4px;">
              <p style="margin: 0; font-size: 14px; color: #92400e;">
                <strong>Important:</strong> Save these codes in a secure location. They cannot be recovered if lost.
              </p>
            </div>
            
            <div style="margin-top: 32px; padding-top: 24px; border-top: 1px solid #e5e7eb; font-size: 14px; color: #6b7280;">
              <p><strong>Order ID:</strong> ${orderId}</p>
              <p style="margin: 16px 0 0 0;">If you have any questions or issues, please reply to this email.</p>
            </div>
          </div>
          
          <div style="text-align: center; margin-top: 24px; padding: 16px; font-size: 12px; color: #9ca3af;">
            <p>Thank you for shopping with Discord Store!</p>
          </div>
        </body>
      </html>
    `;

    // Send email using EmailJS
    const response = await emailjs.send(
      serviceId,
      templateId,
      {
        to_email: toEmail,
        to_name: discordUsername,
        discord_username: discordUsername,
        order_id: orderId,
        product_codes: codesText,
        product_codes_html: codesHtml,
        message_html: fullHtml,
      },
      {
        publicKey: publicKey,
        privateKey: privateKey,
      }
    );

    console.log('Email sent successfully:', response);
    return { success: true };
  } catch (error) {
    console.error('Failed to send email:', error);
    throw error;
  }
}
