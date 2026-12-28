import lguConfig from '../../config/lgu.config.json';

export interface LGUConfig {
  lgu: {
    name: string;
    fullName: string;
    province: string;
    districtEngineeringOffice?: string;
    region: string;
    /** ISO-like region code (e.g. "040000000") */
    regionCode: string;
    type: 'municipality' | 'city' | 'province';
    /** Official government sites. Leave empty to hide the links. */
    officialWebsite: string;
    provinceWebsite: string;
  };
  portal: {
    name: string;
    domain: string;
    baseUrl: string;
    description: string;
    brandColor: string;
    footerBrandName: string;
    logoWhitePath: string;
    navbarLogoPath: string;
    defaultOgImagePath: string;
    faviconPath: string;
    faviconSvgPath: string;
    appleTouchIconPath: string;
    githubUrl: string;
    discordUrl: string;
    facebookUrl: string;
    contactEmail: string;
  };
  location: {
    coordinates: { lat: number; lon: number };
    weather: { defaultCity: string };
    /** Landline area code without the leading 0 */
    phoneAreaCode: string;
  };
  transparency: {
    procurement: {
      organizationName: string;
      externalDashboard: string;
    };
    infrastructure: {
      searchString: string;
      exactMatchTargets: string[];
    };
  };
  dataPaths: Record<string, string>;
  features: {
    openLGU: boolean;
    transparency: boolean;
    tourism: boolean;
    /** Needs this LGU's own data in src/data/statistics/ */
    statistics: boolean;
    /** Needs this LGU's own data in src/data/transparency/sre.json */
    financialReports: boolean;
    /** Needs this LGU's own data in src/data/about/ */
    history: boolean;
  };
  services: {
    /**
     * False while the service directory still holds the template's entries.
     * Shows a warning, drops "Official" labels, and hides application links.
     */
    verified: boolean;
  };
  news: {
    /** LGU homepage to read news posts from. Empty turns the feed off. */
    sourceUrl: string;
  };
}

export const config = lguConfig as LGUConfig;
export default config;
