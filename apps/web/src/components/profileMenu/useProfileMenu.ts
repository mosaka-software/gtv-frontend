import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthContext } from '@/providers/AuthProvider';
import { useSeriesByOwner } from '@/queries/useSeriesByOwner';

export function useProfileMenu() {
  const { userId, signOut } = useAuthContext();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const { data: mySeries } = useSeriesByOwner(userId);
  const hasSeries = (mySeries?.length ?? 0) > 0;

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    if (menuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpen]);

  function navigate(path: string) {
    router.push(path);
    setMenuOpen(false);
  }

  async function handleSignOut() {
    await signOut();
    setMenuOpen(false);
    router.push('/');
  }

  return {
    userId,
    menuOpen,
    menuRef,
    hasSeries,
    toggleMenu: () => setMenuOpen(!menuOpen),
    navigate,
    handleSignOut,
  };
}
