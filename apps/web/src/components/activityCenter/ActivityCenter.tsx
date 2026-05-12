'use client';

import { BellIcon } from '@/icons';
import { useActivityCenter } from './useActivityCenter';
import { ActivityCenterItem } from './ActivityCenterItem';
import { styles } from './ActivityCenter.styles';

export function ActivityCenter() {
    const { userId, isOpen, toggle, items, hasUnread, containerRef } = useActivityCenter();

    if (!userId) return null;

    return (
        <div ref={containerRef} className={styles.container}>
            <button
                className={styles.bellBtn}
                onClick={toggle}
                aria-label="Activity center"
            >
                <BellIcon />
                {hasUnread && <span className={styles.dot} />}
            </button>

            {isOpen && (
                <div className={styles.dropdown}>
                    <div className={styles.dropdownHeader}>
                        <span className={styles.dropdownTitle}>Activity</span>
                    </div>

                    <div className={styles.list}>
                        {items.length === 0 ? (
                            <p className={styles.empty}>You&apos;re all caught up.</p>
                        ) : (
                            items.map((item) => (
                                <ActivityCenterItem
                                    key={item.id}
                                    item={item}
                                    onClose={() => toggle()}
                                />
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
