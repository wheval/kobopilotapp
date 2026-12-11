import type { Metadata } from "next";

import { LegalPage } from "@/components/marketing/legal-page";

export const metadata: Metadata = {
  title: "Disclaimer",
  description: "Kobopilot is an educational tool. It is not investment advice and uses play money only.",
};

export default function DisclaimerPage() {
  return (
    <LegalPage
      title="Disclaimer"
      intro={
        <p>
          Kobopilot is an educational app for learning how the Nigerian Exchange (NGX) works.
          Nothing in it is investment, financial, tax or legal advice.
        </p>
      }
      sections={[
        {
          heading: "Education, not advice",
          body: (
            <p>
              Lessons, quizzes, charts and Kobo&apos;s answers explain concepts. They are not
              recommendations to buy, sell or hold any security, and they don&apos;t consider your
              personal circumstances. Kobopilot is not registered with the Securities and Exchange
              Commission (SEC) Nigeria as an investment adviser, broker or dealer.
            </p>
          ),
        },
        {
          heading: "Play money only",
          body: (
            <p>
              Paper trading uses ₦1,000,000 of play money. No real money is deposited, traded or paid
              out, and results in the app say nothing about how real trades would perform.
            </p>
          ),
        },
        {
          heading: "Prices may be delayed or simulated",
          body: (
            <p>
              Market prices may be end-of-day, delayed or simulated, and are labelled as simulated when
              no live data source is connected. Don&apos;t use them to make real trading decisions.
            </p>
          ),
        },
        {
          heading: "AI answers can be wrong",
          body: (
            <p>
              Kobo is an AI coach. Its answers are generated automatically and may be inaccurate or
              out of date. Check important facts with official sources such as the NGX and SEC Nigeria.
            </p>
          ),
        },
        {
          heading: "Investing carries risk",
          body: (
            <p>
              Real investments can lose value, and past performance doesn&apos;t predict future
              results. Before investing real money, use an SEC-registered broker and consider speaking
              to a licensed financial adviser.
            </p>
          ),
        },
      ]}
    />
  );
}
