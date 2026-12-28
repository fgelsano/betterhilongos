import { useParams } from 'react-router-dom';

import { Briefcase, GraduationCapIcon, UsersIcon } from 'lucide-react';

import { BarangayHeader } from '@/components/government/BarangayHeader';
import {
  OfficialCard,
  PunongBarangayCard,
} from '@/components/government/OfficialCard';
import {
  Breadcrumb,
  BreadcrumbHome,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/navigation/Breadcrumb';
import { EmptyState } from '@/components/ui/EmptyState';

import { barangayShortName } from '@/lib/stringUtils';

import barangaysData from '@/data/directory/barangays.json';

interface Barangay {
  slug: string;
  barangay_name: string;
  address?: string;
  trunkline?: string[];
  website?: string;
  officials?: { role: string; name: string }[];
}

export default function BarangayDetail() {
  const { barangay: slug } = useParams();
  const barangay = (barangaysData as Barangay[]).find(b => b.slug === slug);

  if (!barangay)
    return <div className='p-20 text-center'>Barangay not found</div>;

  const punongBarangay = barangay.officials?.find(o =>
    o.role.includes('Punong Barangay')
  );
  const kagawads = barangay.officials?.filter(o =>
    o.role.includes('SB Member')
  );
  const skOfficials = barangay.officials?.filter(o => o.role.includes('SK'));
  const secretary = barangay.officials?.find(o => o.role.includes('Secretary'));
  const treasurer = barangay.officials?.find(o => o.role.includes('Treasurer'));

  return (
    <div className='animate-in fade-in space-y-6 pb-20 duration-500'>
      {/* Skip Link for Accessibility */}
      <a
        href='#main-content'
        className='focus:bg-kapwa-bg-surface focus:text-kapwa-text-strong focus:ring-kapwa-border-focus sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:ring-2'
      >
        Skip to main content
      </a>

      {/* --- BREADCRUMBS --- */}
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbHome href='/' />
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href='/government/barangays'>
              Barangays
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>
              {barangayShortName(barangay.barangay_name)}
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* --- COMPACT IDENTITY HEADER --- */}
      <BarangayHeader barangay={barangay} />

      {/* --- OFFICIALS SECTION (Unified) --- */}
      <div className='space-y-6'>
        {/* Section Header */}
        <div className='border-kapwa-border-weak flex items-center gap-2 border-b pb-3'>
          <UsersIcon
            aria-hidden='true'
            className='text-kapwa-text-disabled h-4 w-4'
          />
          <h2
            id='officials-heading'
            className='kapwa-heading-md text-kapwa-text-strong'
          >
            Barangay Officials
          </h2>
        </div>

        {barangay.officials?.length ? (
          <>
            {/* Punong Barangay */}
            {punongBarangay && (
              <div
                className='space-y-2'
                role='group'
                aria-label='Chief Executive'
              >
                <p className='sr-only'>Chief Executive</p>
                <p className='text-kapwa-text-disabled pl-1 text-[10px] font-bold tracking-widest uppercase'>
                  Chief Executive
                </p>
                <PunongBarangayCard official={punongBarangay} />
              </div>
            )}

            {/* Sangguniang Barangay */}
            <div
              className='space-y-2'
              role='group'
              aria-label='Sangguniang Barangay'
            >
              <p className='sr-only'>Sangguniang Barangay</p>
              <p className='text-kapwa-text-disabled pl-1 text-[10px] font-bold tracking-widest uppercase'>
                Sangguniang Barangay
              </p>
              <div className='grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3'>
                {kagawads?.map(kagawad => (
                  <OfficialCard
                    key={kagawad.name}
                    official={kagawad}
                    role='Barangay Kagawad'
                    icon={UsersIcon}
                  />
                ))}
              </div>
            </div>

            {/* Sangguniang Kabataan */}
            {skOfficials && skOfficials.length > 0 && (
              <div
                className='space-y-2'
                role='group'
                aria-label='Sangguniang Kabataan'
              >
                <p className='sr-only'>Sangguniang Kabataan</p>
                <p className='text-kapwa-text-disabled pl-1 text-[10px] font-bold tracking-widest uppercase'>
                  Sangguniang Kabataan
                </p>
                <div className='grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3'>
                  {skOfficials.map(sk => (
                    <OfficialCard
                      key={sk.name}
                      official={sk}
                      role={sk.role.replace('SK ', '')}
                      icon={GraduationCapIcon}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Barangay Administration */}
            <div
              className='space-y-2'
              role='group'
              aria-label='Barangay Administration'
            >
              <p className='sr-only'>Barangay Administration</p>
              <p className='text-kapwa-text-disabled pl-1 text-[10px] font-bold tracking-widest uppercase'>
                Barangay Administration
              </p>
              <div className='grid grid-cols-1 gap-3 md:grid-cols-2'>
                {secretary && (
                  <OfficialCard
                    official={secretary}
                    role='Barangay Secretary'
                    icon={Briefcase}
                  />
                )}
                {treasurer && (
                  <OfficialCard
                    official={treasurer}
                    role='Barangay Treasurer'
                    icon={Briefcase}
                  />
                )}
              </div>
            </div>
          </>
        ) : (
          <EmptyState
            icon={UsersIcon}
            title='Officials not listed yet'
            message='We are still collecting the names of the officials of this barangay. If you know them, you can help.'
            actionHref='/contribute'
            actionLabel='Suggest an update'
          />
        )}
      </div>
    </div>
  );
}
