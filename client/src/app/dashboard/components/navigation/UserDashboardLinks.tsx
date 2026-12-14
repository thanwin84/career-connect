import { useSheetContext } from '@/components/ui/sheet/Sheet';
import { permissions } from '@/config/permissions';
import links from '@/config/userDashboardLinks';
import { useUserStore } from '@/lib/store/userStore';
import { NavLink } from 'react-router-dom';

type Props = {
  className?: string;
};
const commonStyle =
  'w-full flex items-center px-3 py-2.5 rounded-lg mb-1.5 gap-3.5 text-sm font-medium transition-colors';
const linkStyle = 'text-muted hover:text-ink hover:bg-surface-subtle';
const loadingStyle = 'text-primary-ink bg-primary-soft/60';
const activeStyle = 'text-primary-ink bg-primary-soft font-semibold';

export default function UserDashboardLinks({ className }: Props) {
  const { toggleOpen, showSmallSidebar } = useSheetContext();
  const userStore = useUserStore();

  return (
    <div className={`w-full  ${className}`}>
      {links.map((link) => {
        const { text, path, icon } = link;
        if (
          !userStore.permissions.includes(permissions.VIEW_ADMIN_DASHBOARD) &&
          path === 'admin'
        ) {
          return null;
        }
        return (
          <NavLink
            onClick={showSmallSidebar ? toggleOpen : () => {}}
            className={({ isActive, isPending }) => {
              return `${commonStyle} ${
                isActive ? activeStyle : isPending ? loadingStyle : linkStyle
              }`;
            }}
            to={path}
            key={text}
            end
          >
            <span className='my-auto '>{icon}</span>
            <span className=''>{text}</span>
          </NavLink>
        );
      })}
    </div>
  );
}
