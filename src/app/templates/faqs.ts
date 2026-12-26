export const TEMPLATE_FAQS = [
  { q: 'What do I get after I pay?', a: 'A download button appears on the template page straight away. You get the full source code as a zip, a setup guide and the licence. You can download again any time from the same account.' },
  { q: 'Do I need to know coding?', a: 'Basic comfort with editing a text file helps. All names, prices and timings are in one file. If you would rather not touch code, add our setup service and we put it online with your content.' },
  { q: 'Where can I host it?', a: 'Free on Vercel, or on Hostinger and most web hosts as a static site. The setup guide covers both.' },
  { q: 'Which licence do I need?', a: 'Standard covers one website for one business. Agency covers up to 10 client websites. Neither lets you resell the template itself.' },
  { q: 'Can I get a refund?', a: 'Files download as soon as you pay, so there are no refunds for a change of mind. If the template does not work as its page and demo describe, email us within 30 days with your payment ID. If we cannot fix it within 7 days, you get a full refund. Paid twice by mistake? We refund that at any time.' },
  { q: 'Is GST added?', a: 'No. CodewithTanvir is not registered under GST, so the price you see is the price you pay.' },
]

type Faq = { q: string; a: string }

/** Questions for a website template that differs from the Next.js ones, by slug. The licence, refund and GST answers are shared. */
const WEBSITE_FAQS: Record<string, Faq[]> = {
  'sutravani-saree-store': [
    { q: 'What do I get after I pay?', a: 'A download button appears on this page straight away. You get the website and the phone app as a zip of HTML, CSS and JavaScript files with the sample pictures, a setup guide and the licence. You can download again any time from the same account.' },
    { q: 'Can I take orders with it straight away?', a: 'Not yet. The checkout is a demo: it takes no payment and sends no order. A developer needs to connect a payment provider, such as Razorpay, and a place to store orders. The newsletter form also needs your mailing list. The setup guide shows where each one goes, and you can ask us for our setup service.' },
    { q: 'Can I use the pictures?', a: 'They are AI-generated samples to show the design. Replace them with photos of the pieces you really sell before you launch. The products, prices, delivery times and return terms are made up too.' },
    { q: 'Is the phone app on the Play Store or App Store?', a: 'No. It is a web app: customers open it in their phone’s browser and can add it to the home screen. It needs a host with HTTPS.' },
    { q: 'Do I need to know coding?', a: 'Basic comfort with editing a text file is enough for products, prices and pictures. Connecting payments and orders needs a developer.' },
    { q: 'Where can I host it?', a: 'On Hostinger or any web host with HTTPS: upload the files, there is nothing to build. The setup guide covers it.' },
  ],
}

const SHARED_WEBSITE_QUESTIONS = ['Which licence do I need?', 'Can I get a refund?', 'Is GST added?']

export const websiteFaqs = (slug: string): Faq[] =>
  WEBSITE_FAQS[slug] ? [...WEBSITE_FAQS[slug], ...TEMPLATE_FAQS.filter(f => SHARED_WEBSITE_QUESTIONS.includes(f.q))] : TEMPLATE_FAQS

const WORKFLOW_COMMON_FAQS: Faq[] = [
  { q: 'Which licence do I need?', a: 'Standard covers one business. Agency covers up to 10 client businesses. Neither lets you resell or share the workflow file itself.' },
  { q: 'Can I get a refund?', a: 'Files download as soon as you pay, so there are no refunds for a change of mind. If the workflow does not work as this page and its guide describe, email us within 30 days with your payment ID. If we cannot fix it within 7 days, you get a full refund. Paid twice by mistake? We refund that at any time.' },
  { q: 'Is GST added?', a: 'No. CodewithTanvir is not registered under GST, so the price you see is the price you pay.' },
]

/** Questions for each n8n workflow, by template slug. The licence, refund and GST answers are shared. */
const WORKFLOW_FAQS: Record<string, Faq[]> = {
  'ai-enquiry-assistant': [
    { q: 'What do I get after I pay?', a: 'A download button appears on this page straight away. You get the n8n workflow file to import, a setup guide, a sample Google Sheet and the licence. You can download again any time from the same account.' },
    { q: 'What else do I need?', a: 'An n8n account (n8n Cloud or self-hosted), a Gmail or Google Workspace mailbox, a Google Sheet and a Google Gemini API key. Those are billed by their own companies, and Gemini has a free tier.' },
    { q: 'Do I need to know coding?', a: 'No. You import one file, connect your Google accounts and fill in a Settings box. The setup guide walks through each step in about 10 minutes. If you would rather not do it yourself, ask for our setup service.' },
    { q: 'Will it reply to customers on its own?', a: 'Not unless you switch auto-send on. By default every reply waits for you to press Approve. Even with auto-send on, anything that mentions a price, date, stock, discount or promise still waits for you.' },
  ],
  'clinic-whatsapp-booking': [
    { q: 'What do I get after I pay?', a: 'A download button appears on this page straight away. You get the n8n workflow file to import, a setup guide and the licence. The workflow makes its own Google Sheet the first time you run setup. You can download again any time from the same account.' },
    { q: 'What else do I need?', a: 'An n8n account (n8n Cloud or self-hosted), a WhatsApp Business Platform number from Meta, a Google account for Sheets and Calendar, and a Google Gemini API key. Those are billed by their own companies. Meta charges for messages the clinic starts, such as reminders, and Gemini has a free tier.' },
    { q: 'Will it work with the WhatsApp Business app on my phone?', a: 'No. Automation needs a WhatsApp Business Platform (Cloud API) number, set up in Meta’s developer site. The setup guide shows where to find each ID, and our setup service can do it for you.' },
    { q: 'Does the AI give medical advice?', a: 'No. Gemini only reads what the patient typed, such as the date or the specialist they want. Fixed rules decide every booking, and messages that sound urgent are told to call emergency services.' },
    { q: 'Do I need to know coding?', a: 'No. You import one file, connect your accounts, fill in one Clinic settings box and click setup once. Most of the 30 minutes goes on Meta’s side. If you would rather not do it yourself, ask for our setup service.' },
  ],
  'beauty-parlour-whatsapp': [
    { q: 'What do I get after I pay?', a: 'A download button appears on this page straight away. You get the n8n workflow file to import, a starter spreadsheet with the text of all 8 WhatsApp templates, a setup guide and the licence. You can download again any time from the same account.' },
    { q: 'What else do I need?', a: 'An n8n account (n8n Cloud or self-hosted), a WhatsApp Business Platform number from Meta, a Google account for Sheets and an OpenAI API key. For missed calls you also need a phone number with a service such as Exotel. Those are billed by their own companies, and Meta charges for messages you start, such as reminders and offers.' },
    { q: 'Will it work with the WhatsApp Business app on my phone?', a: 'No. Automation needs a WhatsApp Business Platform (Cloud API) number, set up in Meta’s developer site. The setup guide shows where to find each ID, and our setup service can do it for you.' },
    { q: 'Can I use it without the missed-call part?', a: 'Yes. Leave that step out and everything else works: WhatsApp booking, waitlist, reminders, offers and review requests.' },
    { q: 'Does it handle more than one beautician?', a: 'Yes. Set how many customers you can serve at the same time. Customers pick a time, not a particular beautician, and every service uses one slot of the length you choose.' },
    { q: 'Do I need to know coding?', a: 'No. You import one file, connect your accounts, fill in one Settings box and copy 8 message texts into Meta. Allow about an hour, most of it on Meta’s side. If you would rather not do it yourself, ask for our setup service.' },
  ],
}

export const workflowFaqs = (slug: string): Faq[] => [...(WORKFLOW_FAQS[slug] ?? []), ...WORKFLOW_COMMON_FAQS]
