import { useLocation } from 'react-router-dom';
import { useAuthStore } from '../../store/useAuthStore';
import { useUiStore } from '../../store/useUiStore';

export function AnnouncementBar() {
  const { pathname } = useLocation();
  const openAuth = useUiStore((s) => s.openAuth);
  const user = useAuthStore((s) => s.user);

  if (pathname === '/checkout') return null;

  return (
    <div className="w-full py-2 px-4 text-center text-xs font-medium bg-[#163A34] text-[#F6F3EC]">
      {user ? (
        <span>
          Welcome back, <strong className="text-[#F2B5A3]">{user.name}</strong> · Prepaid Express Shipping across India
        </span>
      ) : (
        <>
          <span>New here? </span>
          <button
            type="button"
            onClick={openAuth}
            className="font-semibold underline underline-offset-2 text-[#F2B5A3] hover:text-[#F6F3EC] cursor-pointer"
          >
            Sign up
          </button>
          <span> to unlock 20% off your first order · Prepaid Express Shipping across India</span>
        </>
      )}
    </div>
  );
}
