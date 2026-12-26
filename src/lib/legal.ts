/**
 * Terms, Privacy and Refund text for the website. Drafted in Stage 8 (Contracts and Policies) and
 * meant to be reviewed by a lawyer or CA; edit the words here, the pages and footer follow.
 */
import { SITE } from './site'

type Block = string | string[]
export type LegalDoc = {
  path: string
  title: string
  heading: [string, string]
  description: string
  updated: string
  intro: string
  sections: { title: string; body: Block[] }[]
  related: { label: string; href: string }[]
}

const UPDATED = '8 December 2026'
const who = `${SITE.founder}, trading as ${SITE.name} (Udyam ${SITE.udyam}), a remote business based in ${SITE.region}`
const contact = `${SITE.email} or ${SITE.phone}`

export const REFUND_POLICY: LegalDoc = {
  path: '/refund-policy',
  title: 'Refund and Cancellation Policy',
  heading: ['Refund &', 'cancellation'],
  description: `How refunds and cancellations work for ${SITE.name} client projects, Academy courses and templates.`,
  updated: '18 December 2026',
  intro: `This policy covers payments to ${who}. Questions: ${contact}.`,
  sections: [
    { title: 'Client projects', body: [[
      'Before work starts: if you cancel before we begin, we refund your deposit in full.',
      'After work starts: the deposit covers planning and work already done and is not refundable. If the project is cancelled later, you pay for work completed up to that date, as your service agreement sets out, and receive everything completed and paid for.',
      'If we cannot deliver what the signed scope describes and cannot fix it within the review period, we refund the payments for the part we could not deliver.',
      'Your signed service agreement takes priority over this page if the two differ.',
    ]] },
    { title: 'Academy courses', body: [[
      'You can ask for a full refund within 7 days of purchase. Email us from the address you bought with and include your payment ID.',
      'After 7 days, course purchases are not refundable, because the full course is available immediately.',
      'If you paid twice by mistake, or paid but could not access the course and we cannot fix it, we refund at any time.',
    ]] },
    { title: 'Website and automation templates', body: [[
      'Template files can be downloaded as soon as you pay, so template purchases are not refundable just because you changed your mind.',
      'If the template does not work as its page, demo or setup guide describe, email us within 30 days of purchase with your payment ID and what went wrong. If we cannot fix it within 7 days of your email, we refund you in full.',
      'If you paid twice by mistake, or paid but could not download the files and we cannot fix it, we refund at any time.',
    ]] },
    { title: 'How refunds are paid', body: ['Refunds go back to the original payment method through Razorpay. We start the refund within 2 working days of approving it; your bank may take a further 5–10 working days to show it.'] },
    { title: 'Payments that failed', body: ['If money left your account but the order shows as failed, it is usually reversed automatically by the payment provider. If it has not appeared within 7 working days, email us with the payment ID.'] },
    { title: 'Delivery', body: ['All our products and services are delivered online. Nothing is shipped.'] },
  ],
  related: [{ label: 'Terms of Service', href: '/terms' }, { label: 'Privacy Policy', href: '/privacy' }],
}

export const PRIVACY_POLICY: LegalDoc = {
  path: '/privacy',
  title: 'Privacy Policy',
  heading: ['Privacy', 'policy'],
  description: `What personal data ${SITE.name} collects, why, who it is shared with, and your rights.`,
  updated: '26 December 2026',
  intro: `This notice explains how ${who} ("we") handles personal data on this website and in our services. For privacy questions or complaints, contact ${SITE.founder} at ${contact}.`,
  sections: [
    { title: 'What we collect and why', body: [[
      'Account details (name, email, sign-in data) when you create an account, to give you access to your dashboard and courses.',
      'Contact form details (name, email, budget, message) to reply to your enquiry. New enquiries are also emailed to us so we can answer quickly.',
      'Free website check requests (name, business name, email, optional WhatsApp number, website and type of business) to do the check and send you the report. WhatsApp numbers are only used for questions about your check.',
      'Email updates: only if you tick the box on the website check form, we use your name, email and business details to send you website tips and offers through Hostinger Reach. We keep the wording you agreed to and the time. Every email has an unsubscribe link, and unticking or ignoring the box does not affect your free check.',
      'Job applications (contact details, CV link and answers) to assess your application.',
      'Payment records (amount, status, payment ID). Card and bank details are handled by Razorpay; we never see or store them.',
      'Messages you send to the website chat assistant, to answer your question.',
      'Anonymous usage statistics (pages visited, device type), to improve the site. These do not identify you.',
      'Visits from a link in an email we sent to your business: the link carries a code for your business, so we can see that it was opened, which page it opened and whether the WhatsApp or contact link was tapped. We use this to decide whether to follow up. Visits without such a link are not recorded this way.',
    ]] },
    { title: 'Legal basis', body: ['We use your data with your consent (for example when you send a form or chat message) or because we need it to provide what you asked for (an account, a course, a project). You can withdraw consent at any time by emailing us; we will stop using that data, though some services may no longer work.'] },
    { title: 'Who receives your data', body: ['We use these service providers. Some of them store data outside India.', [
      'Clerk: accounts and sign-in',
      'Supabase: our database (enquiries, applications, payment records, courses)',
      'Razorpay: payments',
      'Google: application forms, enquiry email alerts and our record of businesses we have contacted',
      'n8n: visit alerts from links in our emails, and handling replies to them',
      'Hostinger: our email updates (Hostinger Reach), for people who agreed to them',
      'Vercel: hosting and anonymous usage statistics',
    ], 'We never sell your personal data.'] },
    { title: 'How long we keep it', body: [[
      'Enquiries: up to 24 months after our last contact.',
      'Records of businesses we have emailed, including link visits: up to 24 months after our last contact.',
      'Website check requests: up to 24 months after our last contact. Email-update records: until you unsubscribe, then a record that you unsubscribed so we do not email you again.',
      'Job applications that are not successful: up to 6 months after the role closes.',
      'Payment records: as long as tax law requires.',
      'Accounts: until you ask us to delete them.',
    ]] },
    { title: 'Your rights', body: [`You can ask us for a copy of your data, to correct it, or to delete it. Email ${SITE.email}; we reply within 7 days. If you are not satisfied with our answer, you may complain to the Data Protection Board of India.`] },
    { title: 'Children', body: ['Our services and job openings are for people aged 18 or over. We do not knowingly collect data about children.'] },
    { title: 'Security and data breaches', body: ['We use encrypted connections, access controls and server-side checks to protect your data. If a breach affects your data, we will tell you and the authorities as the law requires.'] },
    { title: 'Cookies', body: ['We use only the cookies needed for sign-in and security. Our usage statistics do not use tracking cookies.'] },
    { title: 'Changes', body: ['We may update this notice. The latest version, with its date, is always on this page.'] },
  ],
  related: [{ label: 'Terms of Service', href: '/terms' }, { label: 'Refund Policy', href: '/refund-policy' }],
}

export const TERMS: LegalDoc = {
  path: '/terms',
  title: 'Terms of Service',
  heading: ['Terms of', 'service'],
  description: `The rules for using the ${SITE.name} website, courses and development services.`,
  updated: UPDATED,
  intro: `These terms apply to this website, our Academy courses and our development services, provided by ${who}. Questions: ${contact}.`,
  sections: [
    { title: '1. Using this website', body: ['By using this website you agree to these terms. If you do not agree, please do not use it. Please do not misuse the site, try to break its security, or use it for anything unlawful.'] },
    { title: '2. Client projects', body: ['Each project has its own written proposal, quotation and service agreement. These set the scope, price, timeline, payment stages, ownership and support. If they differ from these terms, the signed documents apply.'] },
    { title: '3. Prices and payment', body: ['Prices are in Indian rupees and are fixed for the agreed scope. We are not registered for GST, so no GST is charged. Online payments are processed by Razorpay.'] },
    { title: '4. Academy courses', body: ['A course purchase gives you personal access to the course through your account. Please do not share your login or copy the course content. Refunds follow our Refund Policy.'] },
    { title: '5. Accounts', body: ['Keep your login secure; you are responsible for activity on your account. We may suspend accounts used for abuse, fraud or unlawful activity.'] },
    { title: '6. Ownership', body: ['The content of this website and our courses belongs to us. Ownership of client project work is set out in the service agreement.'] },
    { title: '7. AI assistant', body: ['The chat assistant on this site gives general information and may make mistakes. It cannot make commitments on our behalf; only a written proposal or agreement can.'] },
    { title: '8. Liability', body: ['We take care to keep this site accurate and available, but we cannot guarantee it is error-free. We are not liable for indirect losses. Our total liability for any service is limited to the amount you paid for that service, except where the law does not allow this.'] },
    { title: '9. Law and disputes', body: ['Indian law applies. We will first try to resolve any dispute by talking. If that fails, the courts at Anand, Gujarat, have jurisdiction.'] },
    { title: '10. Changes', body: ['We may update these terms. The latest version, with its date, is always on this page.'] },
  ],
  related: [{ label: 'Privacy Policy', href: '/privacy' }, { label: 'Refund Policy', href: '/refund-policy' }],
}
