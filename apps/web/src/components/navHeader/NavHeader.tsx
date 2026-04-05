'use client';

import Link from 'next/link';
import { ProfileMenu } from '@/components/profileMenu';
import { CloseIcon, SearchIcon } from '@/icons';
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
            <span className="flex items-center gap-1.5">
              <span className="text-base leading-none">+</span>
              Create
            </span>
          </Link>
        )}
        <button
          className={styles.searchBtn}
          onClick={handleSearchToggle}
          aria-label={searchOpen ? 'Close search' : 'Search'}
        >
          {searchOpen ? <CloseIcon /> : <SearchIcon />}
        </button>

        <ProfileMenu />
      </div>
    </header>
  );
}
