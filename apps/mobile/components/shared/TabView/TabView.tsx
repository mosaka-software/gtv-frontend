import React, { useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import PagerView from 'react-native-pager-view';
import { makeStyles } from './TabView.styles';
import type { TabViewProps } from './TabView.types';

const TabView: React.FC<TabViewProps> = ({ tabs, initialIndex = 0 }) => {
    const styles = makeStyles();
    const pagerRef = useRef<PagerView>(null);
    const [activeIndex, setActiveIndex] = useState(initialIndex);

    const handleTabPress = (index: number) => {
        pagerRef.current?.setPage(index);
        setActiveIndex(index);
    };

    const handlePageSelected = (event: { nativeEvent: { position: number } }) => {
        setActiveIndex(event.nativeEvent.position);
    };

    return (
        <View style={styles.container}>
            <View style={styles.tabHeader}>
                {tabs.map((tab, index) => (
                    <Pressable
                        key={index}
                        style={[
                            styles.tab,
                            activeIndex === index && styles.tabActive,
                        ]}
                        onPress={() => handleTabPress(index)}
                        accessibilityRole="tab"
                        accessibilityState={{ selected: activeIndex === index }}
                    >
                        {activeIndex === index && (
                            <View style={styles.tabGlow} />
                        )}
                        <View
                            style={[
                                activeIndex === index
                                    ? styles.tabIconActive
                                    : styles.tabIconInactive,
                            ]}
                        >
                            {tab.icon}
                        </View>
                    </Pressable>
                ))}
            </View>

            <PagerView
                ref={pagerRef}
                style={styles.pagerView}
                initialPage={initialIndex}
                onPageSelected={handlePageSelected}
            >
                {tabs.map((tab, index) => (
                    <View key={index} style={styles.pageContainer}>
                        {tab.content}
                    </View>
                ))}
            </PagerView>
        </View>
    );
};

export default TabView;
