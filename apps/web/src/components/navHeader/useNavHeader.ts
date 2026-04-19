import { useState, useRef, useEffect } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useScrollPosition } from '@/hooks/useScrollPosition';
import { analyticsService } from '@guillotine/shared';

export function useNavHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const scrollY = useScrollPosition();

  const isStudio = pathname === '/studio';
  const scrolled = scrollY > 80;

  const [searchOpen, setSearchOpen] = useState(() => !!searchParams.get('q'));
  const searchRef = useRef<HTMLInputElement>(null);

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

  return {
    isStudio,
    scrolled,
    searchOpen,
    searchRef,
    searchQuery: searchParams.get('q') ?? '',
    handleSearchToggle,
    handleSearchChange,
  };
}
