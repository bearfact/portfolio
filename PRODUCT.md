# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: employers and recruiters checking JD Crone's background for a senior engineering role, either leadership (director, head of engineering) or senior individual contributor (staff, principal, architect). Their job is to judge whether JD can lead teams and still build, then follow up.

## Product Purpose

DigDays is JD Crone's personal portfolio. It presents past work with enough depth for an employer to assess experience and judgment. Success means an interested employer follows up through LinkedIn.

## Positioning

A hands-on leader who still ships full products: after startup and director-level roles, JD built Dogleg Live, a complete golf tournament app. The leadership history supports this claim; it does not replace it.

## Operating Context

- Visitors move from the home page to the project list, then to individual write-ups or live project sites.
- LinkedIn is the contact route and holds the fuller professional background. GitHub shows code.

## Capabilities and Constraints

- Routes: home, `/projects`, five write-ups (`/projects/dogleg-live`, `/projects/trendline-plus`, `/projects/vennvillage`, `/projects/hellofresh`, `/projects/redjade`) and `/trivia`.
- Solid Ratio and Shinesty have summary cards that link to external sites; they have no write-ups.
- Content is hand-written JSX. There is no CMS or data file.
- `/trivia` depends on the public Open Trivia DB API.
- No email address or resume is published, by choice. Do not add either without JD's request.
- The trivia game and the home page's rainbow block grid exist today but are not binding commitments.

## Brand Commitments

- Keep the DigDays name. It is a personal site name, not a company.
- The public name on the site is Joseph Crone, matching LinkedIn.
- Keep the digger, the pixel-art worker in the homepage intro and the trivia dig site (`public/digger-sprite.png`).
- Do not describe DigDays as a company or use a company "we".

## Evidence on Hand

- **Dogleg Live** (Sep 2026): live at dogleg.live; screenshots at `public/dogleg-dash.jpeg`, `public/dogleg-login.jpeg`, `public/dogleg-stats.jpeg`.
- **Trendline +** (Dec 2026): offline golf scoring and stat tracking app built with Flutter, running on Android; no public link. Screenshots at `public/trendline-*.png`.
- **Venn Village** (Jan 2027): map of where hobbies overlap in the US; live at vennvillage.com. Screenshots at `public/vennvillage-*.png`.
- **Green Chef / HelloFresh** (May 2018 to June 2021): joined as Staff Engineer, promoted to Director of Engineering. The write-up reports the Boulder team growing from 10 to 30 people and active users growing 5x.
- **RedJade** (Dec 2013 to March 2018): sensory-testing software built from the ground up; the company was sold in 2018.
- **Solid Ratio** (June 2023): Amazon and Shopify sales analytics app, built by JD alone; screenshot at `public/solid-ratio.png`.
- **Shinesty** (Jan 2022): Shopify frontend rebuilt in React and Next.js by JD alone.
- Absent: testimonials, press, named references and named RedJade clients. Do not invent them or add metrics beyond those in the write-ups.

## Product Principles

1. Lead with proof that JD still builds; use leadership history to add weight.
2. Let the work and its real outcomes make the case, not self-description.
3. Speak as one person, in the first person.
4. Keep an employer's path to the work and to LinkedIn easy to find; playful features must not obstruct it.

## Accessibility & Inclusion

No formal standard has been set. The site already respects `prefers-reduced-motion` in the intro and trivia game, and trivia announces progress to screen readers. Preserve both.
