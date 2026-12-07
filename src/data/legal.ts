import { company, CONTACT_EMAIL } from "@/data/site";

/**
 * Terms, privacy, and data protection copy for /legal.
 * Update LEGAL_EFFECTIVE_DATE whenever the substance changes, and keep the privacy
 * section in step with the services the site actually sends visitor input to.
 */
export const LEGAL_EFFECTIVE_DATE = "December 7, 2026";

export const legalSummary = [
  "We never sell your personal data.",
  "We never share it for advertising or anyone else’s marketing.",
  "We keep what you send us private and use it only to respond to you and provide what you asked for.",
  "The same privacy rights apply in all 50 states and Washington, D.C.",
];

type LegalClause = {
  title: string;
  paragraphs?: string[];
  bullets?: string[];
};

export type LegalDocument = {
  id: string;
  title: string;
  intro: string;
  clauses: LegalClause[];
};

export const legalDocuments: LegalDocument[] = [
  {
    id: "terms",
    title: "Terms and Conditions",
    intro: `These terms are an agreement between you and ${company.name} (“we,” “us”), based in ${company.location}. They cover your use of this website and the demos we make available through it. If you do not agree with them, please do not use the site.`,
    clauses: [
      {
        title: "Who may use the site",
        paragraphs: [
          "The site is intended for adults in the United States, including all 50 states and Washington, D.C. You must be at least 18, or the age of majority where you live if that is higher.",
        ],
      },
      {
        title: "Acceptable use",
        paragraphs: ["When you use the site or its demos, you agree not to:"],
        bullets: [
          "Break the law or infringe anyone’s rights.",
          "Submit content you do not have the right to share, or another person’s private information without permission.",
          "Upload malware, probe or disrupt the site, or try to get around its security.",
          "Scrape or overload the demos, or use them to generate harmful or deceptive content.",
        ],
      },
      {
        title: "AI output and demos",
        paragraphs: [
          "The digital assistant, dashboards, document assistant, and translation workflow are demonstrations. AI output can be wrong, incomplete, or out of date. Check anything important before you rely on it.",
        ],
      },
      {
        title: "No professional advice",
        paragraphs: [
          "Nothing on this site is investment, financial, legal, tax, or other professional advice. The stock dashboard is a technical demonstration. It is not a recommendation or an offer to buy or sell any security, and past performance does not predict future results.",
          "Using the site or sending us a message does not create a client relationship. Consulting work is governed by a separate written agreement.",
        ],
      },
      {
        title: "Ownership",
        paragraphs: [
          `The site’s text, design, and logo belong to ${company.name} or its licensors. Open-source code we link to is covered by its own license. You keep ownership of whatever you submit, and you allow us to use it only to respond to you and provide what you asked for.`,
        ],
      },
      {
        title: "Other websites and products",
        paragraphs: [
          "The site links to and embeds services run on other platforms. Those platforms have their own terms and privacy policies, and we are not responsible for how third parties run them. The Standing Chair is a separate product; check that site for the terms and policies that apply to it.",
        ],
      },
      {
        title: "Disclaimer of warranties",
        paragraphs: [
          "To the fullest extent the law allows, the site and demos are provided “as is” and “as available,” without warranties of any kind, express or implied, including merchantability, fitness for a particular purpose, and non-infringement.",
        ],
      },
      {
        title: "Limitation of liability",
        paragraphs: [
          `To the fullest extent the law allows, ${company.name} is not liable for indirect, incidental, special, consequential, or punitive damages arising from your use of the site, and our total liability for claims about the site is limited to $100.`,
          "Some states do not allow certain disclaimers or limits. Where that is the case, they apply to you only as far as your state permits. Nothing in these terms limits liability that cannot legally be limited, such as liability for fraud, gross negligence, or intentional misconduct.",
        ],
      },
      {
        title: "Governing law and your state’s protections",
        paragraphs: [
          "Texas law governs these terms, without regard to conflict-of-law rules. Disputes will be heard in the state or federal courts in Bexar County, Texas, unless the law where you live lets you bring the claim there.",
          "These terms do not take away any consumer or privacy right that your home state’s law says cannot be waived. If there is a conflict, that law controls. Please contact us first so we can try to resolve the issue informally.",
        ],
      },
      {
        title: "Changes and general terms",
        paragraphs: [
          "We may update these terms by posting a new version with a new effective date. Changes apply going forward. If part of these terms cannot be enforced, the rest stays in effect.",
        ],
      },
    ],
  },
  {
    id: "privacy",
    title: "Privacy Policy",
    intro:
      "This policy explains what happens to your information when you visit the site, send us a message, or submit a query to one of our demos.",
    clauses: [
      {
        title: "What we collect",
        bullets: [
          "Contact requests: your name, email address, company country and size, the solution you are interested in, your message, and whether you would like a meeting. We also receive anything you email us directly.",
          "Questions and prompts you type into the digital assistant, document assistant, or dashboards.",
          "Text, files, language choices, and the email address you submit to the translation form.",
          "Technical data, such as IP address, browser type, and pages requested, which hosting and embedded services receive automatically.",
        ],
      },
      {
        title: "How we use it",
        paragraphs: ["We use your information only to:"],
        bullets: [
          "Review your request, reply to you, and provide the answer, translation, or service you requested.",
          "Keep the site and demos working and secure, including blocking spam and bots.",
          "Meet legal obligations.",
        ],
      },
      {
        title: "We never sell your data",
        paragraphs: [
          "We do not sell personal information, rent it, or trade it. We do not share it for targeted or cross-context behavioral advertising, give it to others for their own direct marketing, or use it for profiling that produces legal or similarly significant effects. This applies to everyone, including minors.",
        ],
      },
      {
        title: "Who handles it for us",
        paragraphs: [
          "We keep your information private. Running the site and demos does require service providers to process some of it, and they handle it under their own terms:",
        ],
        bullets: [
          "Lovable and other hosting and email providers, for the website and our inbox.",
          "Supabase, to receive contact requests.",
          "Cloudflare Turnstile, which checks your IP address and browser signals to keep bots off the contact form.",
          "Hugging Face, for the digital assistant.",
          "Streamlit, OpenAI, and Supabase, for the dashboards and document assistant.",
          "n8n and connected translation and email services, for the translation form.",
          "Google Fonts, which receives your IP address when the page loads its typeface.",
        ],
      },
      {
        title: "When the law requires disclosure",
        paragraphs: [
          "We may disclose information if a law, subpoena, or court order requires it, or to protect someone’s safety or legal rights. If the business is ever transferred, your information would remain subject to the promises made here unless you agree otherwise.",
        ],
      },
      {
        title: "Cookies and tracking signals",
        paragraphs: [
          "Our own site code does not use advertising cookies or analytics trackers. Hosting and embedded services may set cookies they need to work. Because we do not sell data or track you across sites, there is nothing to switch off when your browser sends a Do Not Track or Global Privacy Control signal; everyone is already treated as opted out.",
        ],
      },
      {
        title: "Your rights in all 50 states",
        paragraphs: [
          "Privacy laws differ from state to state, and many do not apply to businesses our size. We offer the same rights to residents of every state and Washington, D.C., whether or not your state requires it. You may ask us to:",
        ],
        bullets: [
          "Confirm whether we have your personal information, and give you a copy in a portable format.",
          "Tell you which third parties have received it.",
          "Correct it.",
          "Delete it.",
          "Stop using it, or withdraw consent you gave earlier.",
        ],
      },
      {
        title: "How to make a request",
        paragraphs: [
          `Email ${CONTACT_EMAIL} with the subject “Privacy request” and tell us your state. An authorized agent may ask for you. We may need to verify your identity, usually by confirming your email address.`,
          "We respond within 45 days at no charge. If a request is complex, we may extend that once by up to 45 days and will tell you why. If we decline, reply with “Privacy appeal” and we will answer in writing within 45 days. You may also contact your state attorney general. We will never penalize you for using these rights.",
        ],
      },
      {
        title: "Children",
        paragraphs: [
          "The site is not directed to children, and we do not knowingly collect personal information from anyone under 13. If you believe a child has sent us information, contact us and we will delete it.",
        ],
      },
      {
        title: "Changes to this policy",
        paragraphs: [
          "We will post updates here with a new effective date. We will not apply a materially different use to information we already have without your consent.",
        ],
      },
    ],
  },
  {
    id: "data-protection",
    title: "Data Protection Acknowledgement",
    intro:
      "This is our commitment to you about the data you submit, and what you acknowledge when you choose to submit it.",
    clauses: [
      {
        title: "What we commit to",
        bullets: [
          "Privacy: we keep your data private, never sell it, and limit its use to the purposes in the Privacy Policy.",
          "Minimum data: we ask only for what we need to help you.",
          "Reasonable security: we use administrative and technical safeguards suited to the data we hold.",
          "Limited retention: we keep data only as long as needed for the purpose you sent it, or as the law requires.",
          "Breach notice: if a breach affects your personal information, we will notify you and the relevant authorities as your state’s law requires.",
        ],
      },
      {
        title: "Please do not submit sensitive information",
        paragraphs: [
          "The contact form and demos are not built for sensitive data. Please leave out Social Security and government ID numbers, bank or card numbers, passwords, health or biometric information, precise location, information about children, and confidential business or client records.",
        ],
      },
      {
        title: "What you acknowledge",
        paragraphs: ["By submitting a message, query, or file, you acknowledge that:"],
        bullets: [
          "You had the chance to read these terms and this privacy information.",
          "You have the right to share what you submit.",
          "The service providers listed in the Privacy Policy may process it to deliver what you asked for.",
          "No internet transmission or storage system can be guaranteed completely secure.",
        ],
      },
      {
        title: "Your rights stay yours",
        paragraphs: [
          "This acknowledgement does not waive any right you have under federal law or the law of your state.",
        ],
      },
    ],
  },
];
