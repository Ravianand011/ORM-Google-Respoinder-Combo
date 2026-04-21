import type { Metadata } from "next";
import { staticBlogBody } from "../../lib/staticBodies";
import MarketingInteractivity from "../_components/MarketingInteractivity";

export const metadata: Metadata = {
  title: "ReplyIQ Blog | Review Management Insights",
  description:
    "Learn how to respond to Google reviews, improve your online reputation in India, and automate review management with ReplyIQ (Google My Business, Google Maps, Zomato & Yelp).",
  alternates: {
    canonical: "https://replyiq.click/blog/",
  },
  openGraph: {
    title: "ReplyIQ Blog — Review Management Insights",
    description:
      "Practical guides for automated review response software, online reputation management, and AI-powered review replies.",
    url: "https://replyiq.click/blog/",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default function BlogPage() {
  return (
    <>
      <div dangerouslySetInnerHTML={{ __html: staticBlogBody }} />
      <MarketingInteractivity />
    </>
  );
}

