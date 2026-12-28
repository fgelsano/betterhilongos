// Changed icon for variety
import { useNavigate, useParams } from 'react-router-dom';

import { MapPinIcon } from 'lucide-react';

import {
  SidebarContainer,
  SidebarItem,
  SidebarList,
} from '@/components/navigation/SidebarNavigation';

import { barangayShortName } from '@/lib/stringUtils';

import barangaysData from '@/data/directory/barangays.json';

export default function BarangaysSidebar() {
  const { barangay: activeSlug } = useParams(); // URL param: /barangays/:barangay
  const navigate = useNavigate();

  return (
    <SidebarContainer title='Barangays'>
      <SidebarList>
        {barangaysData
          .map(brgy => ({
            slug: brgy.slug,
            name: barangayShortName(brgy.barangay_name),
          }))
          .sort((a, b) => a.name.localeCompare(b.name))
          .map(brgy => (
            <SidebarItem
              key={brgy.slug}
              label={brgy.name}
              icon={MapPinIcon}
              isActive={activeSlug === brgy.slug}
              onClick={() =>
                navigate(`/government/barangays/${brgy.slug}`, {
                  state: { scrollToContent: true },
                })
              }
            />
          ))}
      </SidebarList>
    </SidebarContainer>
  );
}
