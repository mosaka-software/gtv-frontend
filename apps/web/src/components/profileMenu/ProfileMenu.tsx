'use client';

import Link from 'next/link';
import { UserIcon } from '@/icons';
import { useProfileMenu } from './useProfileMenu';
import { styles } from './ProfileMenu.styles';

export function ProfileMenu() {
  const { userId, menuOpen, menuRef, hasSeries, toggleMenu, navigate, handleSignOut } = useProfileMenu();

  if (!userId) {
    return (
      <Link href="/sign-in" className={styles.signInLink}>
        Sign in
      </Link>
    );
  }

  return (
    <div className={styles.container} ref={menuRef}>
      <button className={styles.avatar} onClick={toggleMenu} aria-label="Account menu">
        <UserIcon size={16} />
      </button>
      {menuOpen && (
        <div className={styles.dropdown}>
          <button className={styles.dropdownItem} onClick={() => navigate('/profile')}>
            Profile
          </button>
          {hasSeries && (
            <button className={styles.dropdownItem} onClick={() => navigate('/studio')}>
              Studio
            </button>
          )}
          <button className={styles.dropdownItem} onClick={handleSignOut}>
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
