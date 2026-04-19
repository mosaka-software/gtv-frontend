import { useState, useRef, useEffect } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useScrollPosition } from '@/hooks/useScrollPosition';
import { analyticsService, useAuth, whitelistService } from '@guillotine/shared';

export function useNavHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const scrollY = useScrollPosition();
  const { userId } = useAuth();

  const isStudio = pathname === '/studio';
  const scrolled = scrollY > 80;

  const [searchOpen, setSearchOpen] = useState(() => !!searchParams.get('q'));
  const searchRef = useRef<HTMLInputElement>(null);
  const [waitlistOpen, setWaitlistOpen] = useState(false);
  const [checkingWhitelist, setCheckingWhitelist] = useState(false);

  useEffect(() => {
    if (searchOpen && searchRef.current) {
      searchRef.current.focus();
    }
  }, [searchOpen]);

  function handleSearchToggle() {
    if (searchOpen) {
      setSearchOpen(false);
      router.push(pathname);
    } else {
      setSearchOpen(true);
    }
  }

  function handleSearchChange(value: string) {
    if (value) {
      router.push(`${pathname}?q=${encodeURIComponent(value)}`);
      analyticsService.track('search_query', { query: value });
    } else {
      router.push(pathname);
    }
  }

  async function handleCreateClick() {
    if (!userId) {
      setWaitlistOpen(true);
      return;
    }
    setCheckingWhitelist(true);
    try {
      const result = await whitelistService.check();
      if (result.whitelisted) {
        router.push('/studio');
      } else {
        setWaitlistOpen(true);
      }
    } catch {
      setWaitlistOpen(true);
    } finally {
      setCheckingWhitelist(false);
    }
  }

  return {
    isStudio,
    scrolled,
    searchOpen,
    searchRef,
    searchQuery: searchParams.get('q') ?? '',
    handleSearchToggle,
    handleSearchChange,
    waitlistOpen,
    setWaitlistOpen,
    checkingWhitelist,
    handleCreateClick,
  };
}
