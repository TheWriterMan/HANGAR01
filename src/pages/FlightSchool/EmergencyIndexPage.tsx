import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import PageHeader from '../../components/layout/PageHeader';
import SEO from '../../components/seo/SEO';
import { getEmergencyPages } from '../../services/emergency';
import { getAircraftList } from '../../services/aircraft';
import { formatAircraftName } from '../../utils/aircraft';
import { aircraftImageSrcSet, aircraftImageUrl } from '../../utils/images';

/** Flight School's emergency checklists: one card for each page in content/emergency. */
const EmergencyIndexPage: React.FC = () => {
  const pages = getEmergencyPages();
  const aircraftList = getAircraftList();

  return (
    <div className="min-h-screen bg-base pb-24">
      <SEO
        title="Emergency checklists"
        description="Emergency checklists for MSFS add-on aircraft: how to tell which checklist applies, how to set the failure up in the sim, and the steps, with their sources."
        path="/flight-school/emergency"
      />
      <div className="container-content pt-8 md:pt-16">
        <PageHeader
          title="EMERGENCY CHECKLISTS"
          subtitle="Practise a failure in the sim: tell which checklist applies, set the failure up, then fly the steps. Each page names its sources."
          backLink={{ to: '/', label: 'Return home' }}
        />

        <ul className="grid gap-6 md:grid-cols-2">
          {pages.map((page) => {
            const aircraft = aircraftList.find((ac) => ac.slug === page.aircraftSlug);
            return (
              <li key={page.id}>
                <Link
                  to={`/flight-school/emergency/${page.id}`}
                  className="group block h-full border border-border transition-colors duration-fast hover:border-accent/40"
                >
                  <div className="aspect-video overflow-hidden bg-surface">
                    <img
                      src={aircraftImageUrl(page.aircraftSlug, 'small')}
                      srcSet={aircraftImageSrcSet(page.aircraftSlug)}
                      sizes="(min-width: 768px) 50vw, 100vw"
                      width={640}
                      height={360}
                      alt=""
                      className="h-full w-full object-cover opacity-70 transition-[opacity,transform] duration-base group-hover:scale-105 group-hover:opacity-100"
                    />
                  </div>
                  <div className="p-5">
                    {aircraft && (
                      <p className="mb-1 text-xs uppercase text-muted">
                        {aircraft.addon && aircraft.addon !== 'Microsoft'
                          ? `${aircraft.addon} · `
                          : ''}
                        {formatAircraftName(aircraft)}
                      </p>
                    )}
                    <h2 className="type-subheading mb-2 flex items-center gap-2 text-primary group-hover:text-accent">
                      {page.title}
                      <ArrowRight
                        size={14}
                        aria-hidden="true"
                        className="text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-accent"
                      />
                    </h2>
                    <p className="type-caption text-muted">{page.description}</p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};

export default EmergencyIndexPage;
