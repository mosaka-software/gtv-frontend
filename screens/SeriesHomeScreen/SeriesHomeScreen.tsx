import * as Clipboard from "expo-clipboard";
import { LinearGradient } from "expo-linear-gradient";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Alert, FlatList, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import EpisodeTile from "@/components/shared/EpisodeTile";
import { SeriesHomeSkeleton } from "@/components/shared/Shimmer";
import SpotlightHero from "@/components/shared/SpotlightHero";
import TabView from "@/components/shared/TabView";
import { TEST_HLS_URL } from "@/components/shared/VideoPlayer";
import VideoPlayerModal from "@/components/shared/VideoPlayerModal";
import { episodeService } from "@/services";

import { makeStyles } from "./SeriesHomeScreen.styles";
import type { SeriesHomeScreenProps } from "./SeriesHomeScreen.types";
import { useSeriesHomeScreen } from "./useSeriesHomeScreen";

const DUMMY_THUMBNAIL =
  "https://images.unsplash.com/photo-1518834107812-67b0b7c58434?w=800&q=80";

// Dominant color from the thumbnail — later the backend can provide this per series
const GLOW_COLOR = "#9BA690";

const SeriesHomeScreen: React.FC<SeriesHomeScreenProps> = ({
  seriesId,
  seriesTitle,
  seriesDescription,
}) => {
  const styles = makeStyles();
  const router = useRouter();
  const [videoModalVisible, setVideoModalVisible] = useState(false);
  const [currentVideoUri, setCurrentVideoUri] = useState("");
  const handleBackPress = () => {
    router.back();
  };

  const { episodes, spotlightEpisode, isLoading, error } = useSeriesHomeScreen({
    seriesId,
  });

  const handlePlaySpotlight = () => {
    setCurrentVideoUri(TEST_HLS_URL);
    setVideoModalVisible(true);
  };

  const handleEpisodePress = async (episodeId: number) => {
    try {
      const response = await episodeService.getEpisodePlaybackUri(episodeId);
      await Clipboard.setStringAsync(response.url);
      setCurrentVideoUri(response.url);
      setVideoModalVisible(true);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      Alert.alert("Error", `Failed to get playback URL: ${errorMessage}`);
    }
  };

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
    <FlatList
      data={episodes}
      keyExtractor={(item) => String(item.id)}
      renderItem={({ item, index }) => (
        <EpisodeTile
          id={item.id}
          title={item.title}
          description={item.description}
          onPress={handleEpisodePress}
          released={item.released}
          releasedTs={item.released_ts}
          releaseType={item.release_type}
          releaseKwargs={item.release_kwargs}
          index={index}
        />
      )}
      style={styles.episodeList}
      ListEmptyComponent={
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No episodes yet</Text>
        </View>
      }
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
        colors={[
          `${GLOW_COLOR}1F`,
          `${GLOW_COLOR}0D`,
          "transparent",
        ]}
        locations={[0, 0.35, 0.6]}
        style={styles.ambientGlow}
      />
      <Pressable
        onPress={handleBackPress}
        style={styles.floatingBackButton}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        accessibilityRole="button"
        accessibilityLabel="Go back"
      >
        <MaterialIcons name="chevron-left" size={28} color="#F0ECE5" />
      </Pressable>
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
        onClose={() => setVideoModalVisible(false)}
      />
    </SafeAreaView>
  );
};

export default SeriesHomeScreen;
