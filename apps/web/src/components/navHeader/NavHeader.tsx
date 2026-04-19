'use client';

import Link from 'next/link';
import { AnimatePresence } from 'framer-motion';
import { ProfileMenu } from '@/components/profileMenu';
import { FilmmakerWaitlistModal } from '@/components/home/FilmmakerWaitlistModal';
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
    waitlistOpen,
    setWaitlistOpen,
    checkingWhitelist,
    handleCreateClick,
  } = useNavHeader();

  return (
    <>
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
            <button
              className={styles.createLink}
              onClick={handleCreateClick}
              disabled={checkingWhitelist}
            >
              <span className="flex items-center gap-1.5">
                <span className="text-base leading-none">+</span>
                {checkingWhitelist ? '…' : 'Create'}
              </span>
            </button>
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

      <AnimatePresence>
        {waitlistOpen && (
          <FilmmakerWaitlistModal onClose={() => setWaitlistOpen(false)} />
        )}
      </AnimatePresence>
    </>
  );
}
