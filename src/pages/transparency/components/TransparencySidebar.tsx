import { CreditCard, Hammer, Truck } from 'lucide-react';

import {
  SidebarContainer,
  SidebarItem,
  SidebarList,
} from '@/components/navigation/SidebarNavigation';
import { config } from '@/lib/lguConfig';

const sections = [
  {
    name: 'Budget & Finances',
    slug: 'financial',
    icon: CreditCard,
  },
  {
    name: 'Procurement',
    slug: 'procurement',
    icon: Hammer,
  },
  {
    name: 'DPWH Projects',
    slug: 'infrastructure',
    icon: Truck,
  },
].filter(
  section => section.slug !== 'financial' || config.features.financialReports
);

export default function TransparencySidebar() {
  return (
    <SidebarContainer title='Transparency'>
      <SidebarList>
        {sections.map(section => (
          <SidebarItem
            key={section.slug}
            label={section.name}
            icon={section.icon}
            path={`${section.slug}`}
          />
        ))}
      </SidebarList>
    </SidebarContainer>
  );
}
