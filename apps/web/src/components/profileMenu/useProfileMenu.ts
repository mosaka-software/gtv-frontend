import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthContext } from '@/providers/AuthProvider';

export function useProfileMenu() {
  const { userId, signOut } = useAuthContext();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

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

  function handleSignOut() {
    signOut();
    setMenuOpen(false);
  }

  return {
    userId,
    menuOpen,
    menuRef,
    toggleMenu: () => setMenuOpen(!menuOpen),
    navigate,
    handleSignOut,
  };
}
