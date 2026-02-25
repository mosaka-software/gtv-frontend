import {
    WARM_WHITE,
    WARM_MUTED,
} from "@/appThemes/colors";
import { Dimensions, StyleSheet } from "react-native";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

// Card dimensions
export const CARD_WIDTH = SCREEN_WIDTH * 0.58;
export const CARD_SPACING = 28;

export const makeStyles = () =>
    StyleSheet.create({
        // --- Floating card wrapper (animated) ---

        floatingCardWrapper: {
            width: CARD_WIDTH,
            marginHorizontal: CARD_SPACING / 2,
            overflow: "visible",
        },

        // --- GalleryRowItem ---

        cardContainer: {
            width: "100%",
            alignItems: "center",
            overflow: "visible",
        },

        // ==========================================
        // FLOOR REFLECTION — row-level gradient
        // ==========================================

        floorReflection: {
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: -40,
        },

        // ==========================================
        // THE THUMBNAIL — frameless, shadow for depth
        // ==========================================

        thumbnailWrapper: {
            width: "100%",
            borderRadius: 8,
            overflow: "hidden",
            backgroundColor: "#000",
            // Shadow gives it dimension without a visible frame
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 12 },
            shadowOpacity: 0.50,
            shadowRadius: 20,
            elevation: 14,
        },

        image: {
            width: "100%",
            height: CARD_WIDTH * 1.35,
        },

        // Title
        titleText: {
            color: WARM_WHITE,
            fontSize: 11,
            fontWeight: "500",
            letterSpacing: 2.5,
            textTransform: "uppercase",
            marginTop: 24,
            alignSelf: "flex-start",
        },

        // --- GalleryRow container ---

        galleryRowContainer: {
            marginBottom: 120,
            paddingBottom: 60,
            width: "100%",
            overflow: "visible",
        },

        scrollContent: {
            paddingLeft: (SCREEN_WIDTH - CARD_WIDTH) / 2 - CARD_SPACING / 2,
            paddingRight: (SCREEN_WIDTH - CARD_WIDTH) / 2,
        },

        galleryRowHeader: {
            color: WARM_MUTED,
            fontSize: 10,
            fontWeight: "400",
            letterSpacing: 4,
            textTransform: "uppercase",
            marginLeft: 24,
            marginBottom: 28,
        },
    });
