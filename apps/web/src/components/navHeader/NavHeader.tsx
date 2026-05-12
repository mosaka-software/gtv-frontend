'use client';

import Link from 'next/link';
import { AnimatePresence } from 'framer-motion';
import { ProfileMenu } from '@/components/profileMenu';
import { FilmmakerWaitlistModal } from '@/components/home/FilmmakerWaitlistModal';
import { CloseIcon, SearchIcon } from '@/icons';
import { ActivityCenter } from '@/components/activityCenter/ActivityCenter';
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
          DORY
        </Link>

        <div className={styles.navRight}>
          {!isStudio && !searchOpen && (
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

          {searchOpen ? (
            <div className="flex items-center gap-1">
              <input
                ref={searchRef}
                type="text"
                className={styles.searchInput}
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
              />
              <button
                className={styles.searchBtn}
                onClick={handleSearchToggle}
                aria-label="Close search"
              >
                <CloseIcon />
              </button>
            </div>
          ) : (
            <button
              className={styles.searchBtn}
              onClick={handleSearchToggle}
              aria-label="Search"
            >
              <SearchIcon />
            </button>
          )}

          <ActivityCenter />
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
