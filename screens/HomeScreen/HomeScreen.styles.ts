import { StyleSheet } from 'react-native';

export const makeStyles = () =>
    StyleSheet.create({
        homeContainer: {
            flex: 1,
            // Not pure black — a very dark warm tone, like a dimly lit gallery
            backgroundColor: '#0A0908',
        },
        floatingHeaderContainer: {
            position: 'absolute',
            top: 60,
            left: 0,
            right: 0,
        },
        gallerySection: {
            marginTop: 32,
            overflow: "visible",
        },
        // Soft gradient divider between gallery rows
        gallerySectionDivider: {
            height: 40,
            marginTop: -60,
            marginBottom: -20,
        },
    });
