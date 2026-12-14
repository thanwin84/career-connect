import { Logo } from '@/components/ui';
import { FaTimes } from 'react-icons/fa';
import UserDashboardLinks from './UserDashboardLinks';
import { TriggerButton } from '@/components/ui/sheet';

type Props = {
  className?: string;
};
export default function SmallSidebar({ className }: Props) {
  return (
    <div className={`w-full h-full p-4 bg-surface rounded-xl text-ink ${className}`}>
      <TriggerButton className='text-muted hover:text-danger transition-colors'>
        <FaTimes size='1.25rem' />
      </TriggerButton>

      <div className='pt-4 pb-6'>
        <Logo className='w-44 mx-auto' />
      </div>
      <UserDashboardLinks />
    </div>
  );
}
