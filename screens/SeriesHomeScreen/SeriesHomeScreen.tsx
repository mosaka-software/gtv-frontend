import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React from "react";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import ViewShot from "react-native-view-shot";

import GlassEpisodeList from "@/components/shared/GlassEpisodeList";
import { SeriesHomeSkeleton } from "@/components/shared/Shimmer";
import SpotlightHero from "@/components/shared/SpotlightHero";
import TabView from "@/components/shared/TabView";
import VideoPlayerModal from "@/components/shared/VideoPlayerModal";
import { ShareButton, ShareTemplateCard } from "@/components/SocialMedia";
import { useAuth } from "@/hooks/useAuth";

import { makeStyles } from "./SeriesHomeScreen.styles";
import type { SeriesHomeScreenProps } from "./SeriesHomeScreen.types";
import { useSeriesHomeScreen } from "./useSeriesHomeScreen";

const DUMMY_THUMBNAIL =
  "https://images.unsplash.com/photo-1518834107812-67b0b7c58434?w=800&q=80";

const GLOW_COLOR = "#9BA690";

const SeriesHomeScreen: React.FC<SeriesHomeScreenProps> = ({
  seriesId,
  seriesTitle,
  seriesDescription,
}) => {
  const styles = makeStyles();
  const router = useRouter();
  const { userId } = useAuth();

  const {
    visibleEpisodes,
    isLoading,
    error,
    videoModalVisible,
    currentVideoUri,
    shareCardRef,
    episodeShareCardRef,
    shareCardThumbnail,
    shareCardTitle,
    shareCardSubtitle,
    handlePlaySpotlight,
    handleEpisodePress,
    handleBuyPress,
    handleCloseVideoModal,
    handleSeriesShare,
    handleEpisodeShare,
  } = useSeriesHomeScreen({
    seriesId,
    userId: userId ?? "",
  });

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <SeriesHomeSkeleton />
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      </SafeAreaView>
    );
  }

  const watchTabContent = (
    <GlassEpisodeList
      episodes={visibleEpisodes}
      onEpisodePress={handleEpisodePress}
      onBuyPress={handleBuyPress}
      onSharePress={handleEpisodeShare}
    />
  );

  const economyTabContent = (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>Coming soon</Text>
    </View>
  );

  const tabs = [
    {
      icon: <Text style={styles.tabLabel}>Episodes</Text>,
      content: watchTabContent,
    },
    {
      icon: <Text style={styles.tabLabel}>Economy</Text>,
      content: economyTabContent,
    },
  ];

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <LinearGradient
        colors={[`${GLOW_COLOR}1F`, `${GLOW_COLOR}0D`, "transparent"]}
        locations={[0, 0.35, 0.6]}
        style={styles.ambientGlow}
      />

      <Pressable
        onPress={() => router.back()}
        style={styles.floatingBackButton}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        accessibilityRole="button"
        accessibilityLabel="Go back"
      >
        <MaterialIcons name="chevron-left" size={28} color="#F0ECE5" />
      </Pressable>

      <ShareButton
        onPress={() => handleSeriesShare(seriesTitle)}
        style={styles.floatingShareButton}
        accessibilityLabel="Share series"
      />

      {/* Hidden share cards for capture */}
      <View style={styles.offscreen}>
        <ViewShot ref={shareCardRef} options={{ format: "jpg", quality: 0.9 }}>
          <ShareTemplateCard
            thumbnailUri={DUMMY_THUMBNAIL}
            title={seriesTitle}
            subtitle={seriesDescription}
          />
        </ViewShot>
        <ViewShot ref={episodeShareCardRef} options={{ format: "jpg", quality: 0.9 }}>
          <ShareTemplateCard
            thumbnailUri={shareCardThumbnail}
            title={shareCardTitle}
            subtitle={shareCardSubtitle}
          />
        </ViewShot>
      </View>

      <SpotlightHero
        thumbnailUri={DUMMY_THUMBNAIL}
        title={seriesTitle}
        description={seriesDescription}
        onPlayPress={handlePlaySpotlight}
      />
      <TabView tabs={tabs} />
      <VideoPlayerModal
        visible={videoModalVisible}
        videoUri={currentVideoUri}
        onClose={handleCloseVideoModal}
      />
    </SafeAreaView>
  );
};

export default SeriesHomeScreen;
