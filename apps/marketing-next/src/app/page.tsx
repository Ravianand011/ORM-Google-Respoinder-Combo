import type { Metadata } from "next";
import { staticIndexBody } from "../lib/staticBodies";
import MarketingInteractivity from "./_components/MarketingInteractivity";

export const metadata: Metadata = {
  title:
    "ReplyIQ — Automated Review Response Software | AI-Powered Reputation Management",
  description:
    "ReplyIQ automatically responds to customer reviews on Google My Business, Google Maps, Zomato, and Yelp using AI. Protect your business reputation with smart, polite, professional responses — 24/7. Trusted by 500+ businesses.",
  keywords:
    "automated review response software, Google My Business review automation, AI review reply tool, review management software India, reputation management software",
  alternates: {
    canonical: "https://replyiq.click/",
  },
  openGraph: {
    title: "ReplyIQ — Automate Your Review Replies",
    description:
      "AI-powered review response automation for Google My Business, Google Maps, Zomato & Yelp. Get instant, professional responses to every customer review.",
    url: "https://replyiq.click/",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
  },
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "How does ReplyIQ generate responses to reviews?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "ReplyIQ uses advanced AI to read each review, detect the customer's sentiment, and craft a reply personalized to their comment. Positive reviews get warm, appreciative responses. Negative reviews get empathetic, solution-focused replies.",
      },
    },
    {
      "@type": "Question",
      name: "Which review platforms does ReplyIQ support?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "ReplyIQ supports Google My Business, Google Maps, Zomato, and Yelp with full auto-reply capability. Tripadvisor, Swiggy, and MakeMyTrip are coming soon.",
      },
    },
    {
      "@type": "Question",
      name: "Will the AI responses sound like a real human wrote them?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. ReplyIQ reads the reviewer's name, rating, language, and tone before writing a response so each reply feels natural, relevant, and professional.",
      },
    },
  ],
};

const softwareApplicationSchema = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "ReplyIQ",
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  url: "https://replyiq.click",
  description:
    "ReplyIQ is AI-powered automated review response software for Google My Business, Google Maps, Zomato, Yelp, and more. Monitor customer reviews, generate personalized replies, and protect your online reputation.",
  offers: [
    { "@type": "Offer", name: "Starter", priceCurrency: "INR", price: "999" },
    { "@type": "Offer", name: "Pro", priceCurrency: "INR", price: "2499" },
    { "@type": "Offer", name: "Agency", priceCurrency: "INR", price: "5999" },
  ],
};

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "ReplyIQ",
  url: "https://replyiq.click",
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "sales",
    email: "hello@replyiq.click",
    url: "https://replyiq.click",
  },
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(softwareApplicationSchema),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(organizationSchema),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqSchema),
        }}
      />

      <div dangerouslySetInnerHTML={{ __html: staticIndexBody }} />
      <MarketingInteractivity />
    </>
  );
}
