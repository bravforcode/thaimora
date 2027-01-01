export function configuredInquiryChannels(read: (key: string) => string): string[] {
  if (read('INQUIRY_CONSENT_MODE') !== 'assignment-v2' || read('CONTACT_DELIVERY_ENABLED') !== 'true' ||
      !/^[a-f0-9]{64}$/.test(read('CONTACT_WORKER_SECRET')) ||
      !read('TURNSTILE_SECRET_KEY').trim() || !read('TURNSTILE_HOSTNAMES').trim() || !read('RATE_LIMIT_SALT').trim()) return [];
  return [
    ...(read('RESEND_API_KEY').trim() && read('INQUIRY_EMAIL_FROM').trim() ? ['email'] : []),
    ...(read('LINE_CHANNEL_ACCESS_TOKEN').trim() ? ['line'] : []),
  ];
}
