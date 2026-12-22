import React from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../../components/layout/PageHeader';
import TextSection from '../../components/layout/TextSection';
import SEO from '../../components/seo/SEO';

/** Last substantive change to this page. Update it when what the site stores or sends changes. */
const UPDATED = '4 December 2026';

/**
 * What HANGAR01 stores and sends. The newsletter, contact and report forms collect email
 * addresses. Facts from the code: src/utils/storage.ts and
 * src/utils/progress.ts and src/utils/localChecklists.ts (on the device), api/contact.ts,
 * api/report.ts and api/submit.ts (the forms),
 * src/entry-client.tsx (Vercel's scripts), src/utils/events.ts (the usage counts).
 */
const PrivacyPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-base pb-24">
      <SEO
        title="Privacy"
        description="What HANGAR01 stores and sends: ticks and My Hangar checklists saved only on your device, cookie-free counts of visits and how checklists are used, and what you send through the contact, newsletter, report and submit forms."
        path="/privacy"
      />
      <div className="container-content pt-8 md:pt-16">
        <PageHeader
          title="PRIVACY"
          subtitle={`HANGAR01 has no accounts, no ads and no cookies. Updated ${UPDATED}.`}
          backLink={{ to: '/', label: 'Return home' }}
        />

        <TextSection title="On your device">
          <p>
            Your ticks, your chosen mode for each aircraft and your light or dark theme are saved in
            your browser's storage, so a checklist picks up where you left off. Which items you
            ticked never leaves your device. Checklists you import into My Hangar are kept in the
            same storage and stay on your device unless you submit one to HANGAR01. A report you are
            still writing is kept until you close the tab. Clearing your browser's site data removes
            all of it.
          </p>
        </TextSection>

        <TextSection title="Visit counts">
          <p>
            The site is hosted on Vercel. Vercel's analytics count page visits and measure how fast
            pages load, without cookies and without identifying you: the page, where the visit came
            from, the country, and the type of device and browser. Like any web host, Vercel's
            servers also log your IP address to deliver the site. HANGAR01 also counts how
            checklists are used: the mode you open and switch to, how many items you tick, how far
            you get, how long the page is open, and whether you print or open the report form. These
            counts use no cookies and nothing that identifies you, and HANGAR01 keeps them on
            Cloudflare.
          </p>
        </TextSection>

        <TextSection title="The forms">
          <p>
            <strong className="text-primary font-medium">Contact and newsletter.</strong> The name,
            email address and message you send go to the maker's private Discord channel, where they
            are read and answered. A newsletter address is used only to send HANGAR01 updates.
          </p>
          <p>
            <strong className="text-primary font-medium">Report Inaccuracy.</strong> Your report is
            checked by an automated spam filter run by Groq. A genuine report becomes an issue in
            HANGAR01's GitHub repository, so other people may see its text. Your email address, if
            you give one, is never published: it goes only to the maker's inbox, through the email
            service Resend, so the maker can reply.
          </p>
          <p>
            <strong className="text-primary font-medium">Submit to HANGAR01.</strong> A checklist
            you submit from My Hangar is checked the same way. Its name, aircraft details, your note
            and the whole checklist then become a public issue in HANGAR01's GitHub repository. Your
            email address, if you give one, is never published and goes only to the maker's inbox.
          </p>
        </TextSection>

        <TextSection title="Removing your details">
          <p>
            To have a message, report, submitted checklist or newsletter address deleted, write to{' '}
            <a href="mailto:hi@hangar01.space">hi@hangar01.space</a> or use the{' '}
            <Link to="/contact">contact page</Link>.
          </p>
        </TextSection>
      </div>
    </div>
  );
};

export default PrivacyPage;
