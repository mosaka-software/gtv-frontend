'use client';

import Link from 'next/link';
import { ProfileMenu } from '@/components/profileMenu';
import { useNavHeader } from './useNavHeader';
import { styles } from './NavHeader.styles';

export function NavHeader() {
  const {
    isStudio,
    scrolled,
    searchOpen,
    searchRef,
    searchQuery,
    handleSearchToggle,
    handleSearchChange,
  } = useNavHeader();

  return (
    <header
      className={`${styles.header} ${scrolled ? styles.headerScrolled : styles.headerTransparent}`}
    >
      <Link href="/" className={styles.logo}>
        GUILLOTINE
      </Link>

      <div className={styles.navRight}>
        {searchOpen && (
          <input
            ref={searchRef}
            type="text"
            className={styles.searchInput}
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
          />
        )}
        {!isStudio && (
          <Link href="/studio" className={styles.createLink}>
            Create
          </Link>
        )}
        <button
          className={styles.searchBtn}
          onClick={handleSearchToggle}
          aria-label={searchOpen ? 'Close search' : 'Search'}
        >
          {searchOpen ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="6" y1="6" x2="18" y2="18" />
              <line x1="18" y1="6" x2="6" y2="18" />
            </svg>
          ) : (
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="7" />
              <line x1="16.5" y1="16.5" x2="21" y2="21" />
            </svg>
          )}
        </button>

        <ProfileMenu />
      </div>
    </header>
  );
}
