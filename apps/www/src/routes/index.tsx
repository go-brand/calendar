import { createFileRoute } from '@tanstack/react-router';
import { HomeLayout } from 'fumadocs-ui/layouts/home';
import { CalendarBugs } from '@/components/landing/calendar-bugs';
import { CalendarCode } from '@/components/landing/calendar-code';
import { CalendarHero } from '@/components/landing/calendar-hero';
import { TiempoCallout } from '@/components/landing/tiempo-callout';
import { HOME_PAGE_META, HOME_PAGE_STRUCTURED_DATA } from '@/lib/homepage';
import { baseOptions } from '@/lib/layout.shared';

export const Route = createFileRoute('/')({
  head: () => ({
    meta: [
      { title: HOME_PAGE_META.title },
      { name: 'description', content: HOME_PAGE_META.description },
      { property: 'og:title', content: HOME_PAGE_META.title },
      { property: 'og:description', content: HOME_PAGE_META.description },
      { property: 'og:type', content: 'website' },
      { property: 'og:url', content: HOME_PAGE_META.canonicalUrl },
      { property: 'og:site_name', content: 'PostFast Calendar' },
      { name: 'twitter:card', content: 'summary' },
      { name: 'twitter:title', content: HOME_PAGE_META.title },
      { name: 'twitter:description', content: HOME_PAGE_META.description },
    ],
    links: [{ rel: 'canonical', href: HOME_PAGE_META.canonicalUrl }],
    scripts: [
      {
        type: 'application/ld+json',
        children: JSON.stringify(HOME_PAGE_STRUCTURED_DATA),
      },
    ],
  }),
  component: Home,
});

function Home() {
  return (
    <HomeLayout {...baseOptions()}>
      <main id="main-content" className="calendar-landing">
        <div className="landing-shell">
          <CalendarHero />
          <CalendarBugs />
          <CalendarCode />
          <TiempoCallout />
        </div>
      </main>
      <footer className="border-t border-fd-border px-4 py-8 text-center text-sm text-fd-muted-foreground">
        Open source under MIT. Sponsored by{' '}
        <a className="text-fd-foreground hover:underline" href="https://post.fast?ref=calendar">
          PostFast
        </a>
        ,{' '}
        <a className="text-fd-foreground hover:underline" href="https://usesupportbox.com?ref=calendar">
          Supportbox
        </a>{' '}
        and{' '}
        <a className="text-fd-foreground hover:underline" href="https://maccimo.com?ref=calendar">
          Maccimo
        </a>
        .
      </footer>
    </HomeLayout>
  );
}
