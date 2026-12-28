import { FC, ReactNode } from 'react';

import { Link } from 'react-router-dom';

import {
  BarChart3,
  Building2,
  ChevronRight,
  FileText,
  Home,
  Landmark,
  Scale,
} from 'lucide-react';

import { SEO } from '@/components/layout/SEO';
import { mainNavigation } from '@/data/navigation';
import { config } from '@/lib/lguConfig';

interface SitemapSection {
  title: string;
  icon: ReactNode;
  links: {
    title: string;
    url: string;
    description?: string;
  }[];
}

const SECTION_ICONS: Record<string, ReactNode> = {
  '/services': <FileText className='w-5 h-5' />,
  '/government': <Building2 className='w-5 h-5' />,
  '/statistics': <BarChart3 className='w-5 h-5' />,
  '/openlgu': <Scale className='w-5 h-5' />,
  '/transparency': <Landmark className='w-5 h-5' />,
};

const SitemapPage: FC = () => {
  const sitemapSections: SitemapSection[] = [
    {
      title: 'Main Pages',
      icon: <Home className='w-5 h-5' />,
      links: [
        { title: 'Home', url: '/', description: 'Main landing page' },
        {
          title: 'About',
          url: '/about',
          description: 'About the volunteers behind this portal',
        },
        {
          title: 'Contribute',
          url: '/contribute',
          description: 'Suggest a service or correct information',
        },
        {
          title: 'Contact',
          url: '/contact',
          description: 'Get in touch with the volunteers',
        },
        {
          title: 'Accessibility',
          url: '/accessibility',
          description: 'Accessibility statement and features',
        },
        {
          title: 'Search',
          url: '/search',
          description: 'Search the entire site',
        },
        {
          title: 'Weather',
          url: '/data/weather',
          description: `Current weather in ${config.lgu.name}`,
        },
        {
          title: 'Foreign Exchange Rates',
          url: '/data/forex',
          description: 'Current foreign exchange rates',
        },
      ],
    },
    // Built from the main menu, so disabled modules never appear here
    ...mainNavigation.map(section => ({
      title: section.label,
      icon: SECTION_ICONS[section.href] ?? <FileText className='w-5 h-5' />,
      links: (section.children ?? []).map(child => ({
        title: child.label,
        url: child.href,
      })),
    })),
  ];

  return (
    <div className='py-12 min-h-screen bg-kapwa-bg-surface-raised'>
      <SEO
        title='Sitemap'
        description='Complete sitemap — find all pages and services available on this portal.'
        keywords={[
          'sitemap',
          'navigation',
          'government services',
          'philippines government',
          'website map',
        ]}
      />

      <div className='container mx-auto px-4 py-8 md:py-12'>
        <div className='mx-auto max-w-5xl'>
          <div className='overflow-hidden rounded-xl bg-kapwa-bg-surface shadow-xs'>
            <div className='p-6 border-b border-kapwa-border-weak md:p-8'>
              <h1 className='text-kapwa-text-strong kapwa-heading-xl font-extrabold'>
                Sitemap
              </h1>
              <p className='mt-2 text-kapwa-text-support'>
                A complete guide to all pages and services available on{' '}
                {config.portal.name}
              </p>
            </div>

            <div className='p-6 md:p-8'>
              <div className='space-y-12'>
                {sitemapSections.map((section, index) => (
                  <div key={index}>
                    <div className='flex items-center mb-4'>
                      <div className='p-2 mr-3 rounded-md bg-kapwa-bg-surface text-kapwa-text-brand'>
                        {section.icon}
                      </div>
                      <h2 className='text-xl font-bold text-kapwa-text-strong'>
                        {section.title}
                      </h2>
                    </div>

                    <div className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3'>
                      {section.links.map((link, linkIndex) => (
                        <Link
                          key={linkIndex}
                          to={link.url}
                          className='flex flex-col p-4 rounded-lg border transition-colors group hover:border-kapwa-border-brand hover:bg-kapwa-bg-surface-brand-active border-kapwa-border-weak'
                        >
                          <div className='flex justify-between items-center mb-2'>
                            <h3 className='font-medium group-hover:text-kapwa-text-brand text-kapwa-text-strong'>
                              {link.title}
                            </h3>
                            <ChevronRight className='w-4 h-4 group-hover:text-kapwa-text-link text-kapwa-text-disabled' />
                          </div>
                          {link.description && (
                            <p className='text-sm text-kapwa-text-support'>
                              {link.description}
                            </p>
                          )}
                        </Link>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className='mt-8 text-sm text-center text-kapwa-text-support'>
            <p>
              Can&apos;t find what you&apos;re looking for? Try using our{' '}
              <Link
                to='/search'
                className='text-kapwa-text-brand underline hover:no-underline'
              >
                search feature
              </Link>
              .
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SitemapPage;
