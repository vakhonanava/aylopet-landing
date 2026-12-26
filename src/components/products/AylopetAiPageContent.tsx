"use client";

import Link from "next/link";
import {
  Clock3,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";
import { FilmHero } from "@/components/film/FilmHero";
import { lead, lightButton, textLink } from "@/components/home/styles";
import { ChatInterface } from "@/components/portal/chat/ChatInterface";
import { SiteFooter } from "@/components/marketing/SiteFooter";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { getProducts } from "@/lib/content/products";

const COPY = {
  ka: {
    startChat: "დაიწყე საუბარი AylopetAI-თან",
    joinWaitlist: "შემოუერთდი waitlist-ს",
    chatEyebrow: "ინტერაქტიული ასისტენტი",
    chatTitle: "რამდენიმე მარტივი შეკითხვა = პერსონალურ გეგმას",
    chatBody:
      "უპასუხე რამდენიმე ძირითად შეკითხვას შენი ოთხფეხა მეგობრის შესახებ, AylopetAI კი მყისიერად დააგენერირებს პერსონალიზირებულ რაციონს, რომელიც აკმაყოფილებს საერთაშორისო სტანდარტებს.",
    benefits: [
      {
        icon: MessageCircle,
        title: "ინტერაქტიული კონსულტაცია",
        body: "ცოცხალი დიალოგი და არა მკაცრი კითხვარი. დასვი კითხვები, გაუზიარე დეტალები და მიიღე პერსონალური რჩევები რეალურ დროში.",
      },
      {
        icon: Clock3,
        title: "კვების გეგმა წუთებში",
        body: "პორციები, მაკრონუტრიენტები და FEDIAF სტანდარტებზე დაფუძნებული რჩევა.",
      },
      {
        icon: ShieldCheck,
        title: "უსაფრთხო მიდგომა",
        body: "ალერგიები, მგრძნობელობა და ჯანმრთელობის ისტორია ჩართულია ფორმულაში.",
      },
    ],
  },
  en: {
    startChat: "Start chatting with AylopetAI",
    joinWaitlist: "Join the waitlist",
    chatEyebrow: "Live chat",
    chatTitle: "One question at a time, a personalized plan",
    chatBody:
      "Answer short questions about your dog's age, weight, activity, and health. AylopetAI builds an individualized nutrition recommendation in real time.",
    benefits: [
      {
        icon: MessageCircle,
        title: "Conversational guidance",
        body: "Not a rigid form, but a living dialogue that uses your dog's real data.",
      },
      {
        icon: Clock3,
        title: "A plan in minutes",
        body: "Portions, macros, and guidance grounded in FEDIAF standards.",
      },
      {
        icon: ShieldCheck,
        title: "Safety first",
        body: "Allergies, sensitivities, and health history shape the formula.",
      },
    ],
  },
} as const;

export function AylopetAiPageContent() {
  const { locale } = useLocale();
  const ai = getProducts(locale).ai;
  const c = COPY[locale];

  return (
    <>
      <main className="flex-1 bg-[var(--background-main)]">
        <FilmHero shot="ai" title={ai.title}>
          <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-3 lg:mt-8">
            {ai.metrics.map((metric) => (
              <div key={metric.label} className="flex flex-col-reverse">
                <dt className="text-base text-[#dfe8df]">{metric.label}</dt>
                <dd className="font-display text-3xl font-semibold">{metric.value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-2">
            <a href="#chat" className={lightButton}>
              {c.startChat}
            </a>
            <Link href="/onboarding/platform" className={`${textLink} focus-visible:outline-white`}>
              {c.joinWaitlist}
            </Link>
          </div>
        </FilmHero>

        <section className="border-b border-[var(--border-light)] bg-white/50 py-16 lg:py-20">
          <p className={`${lead} mx-auto mb-12 max-w-3xl px-6 text-[var(--text-body)] lg:px-8`}>{ai.body}</p>
          <div className="mx-auto grid max-w-6xl gap-4 px-6 sm:grid-cols-3 lg:px-8">
            {c.benefits.map(({ icon: Icon, title, body }) => (
              <div
                key={title}
                className="rounded-[1.5rem] border border-[var(--border-light)] bg-white/80 p-5 shadow-soft backdrop-blur-md"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--brand-accent-soft)] text-[var(--brand-primary)]">
                  <Icon className="h-4 w-4" />
                </span>
                <h2 className="mt-4 font-display text-lg font-semibold text-[var(--forest-deep)]">
                  {title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-body)]">
                  {body}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section id="chat" className="scroll-mt-28 py-14 lg:py-20">
          <div className="mx-auto max-w-6xl px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--terracotta)]">
                {c.chatEyebrow}
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold text-[var(--forest-deep)] sm:text-4xl">
                {c.chatTitle}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[var(--text-body)]">
                {c.chatBody}
              </p>
            </div>
            <div className="mx-auto mt-10 max-w-3xl">
              <ChatInterface />
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
