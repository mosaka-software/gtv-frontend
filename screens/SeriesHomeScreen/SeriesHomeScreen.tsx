import * as Clipboard from "expo-clipboard";
import { LinearGradient } from "expo-linear-gradient";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import * as WebBrowser from "expo-web-browser";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Alert, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useAuth } from "@/hooks/useAuth";
import GlassEpisodeList from "@/components/shared/GlassEpisodeList";
import { SeriesHomeSkeleton } from "@/components/shared/Shimmer";
import SpotlightHero from "@/components/shared/SpotlightHero";
import TabView from "@/components/shared/TabView";
import { TEST_HLS_URL } from "@/components/shared/VideoPlayer";
import VideoPlayerModal from "@/components/shared/VideoPlayerModal";
import { episodeService, paymentService } from "@/services";
import type { Episode } from "@/services";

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
  const { userId } = useAuth();
  const [videoModalVisible, setVideoModalVisible] = useState(false);
  const [currentVideoUri, setCurrentVideoUri] = useState("");
  const handleBackPress = () => {
    router.back();
  };

  const { episodes, isLoading, error, refetch } = useSeriesHomeScreen({
    seriesId,
    userId: userId ?? '',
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

  const handleBuyPress = async (episode: Episode) => {
    try {
      const { checkout_url } = await paymentService.createCheckoutSession({
        customer_id: userId ?? '',
        creator_id: '', // TODO: get from series data
        series_id: seriesId,
        content_id: episode.id,
        content_type: "episode",
        title: episode.title,
        price: episode.price!,
        currency: episode.currency,
      });
      const result = await WebBrowser.openAuthSessionAsync(
        checkout_url,
        "vertvest://checkout/success",
      );
      if (result.type === "success" && result.url) {
        const sessionId = new URL(result.url).searchParams.get("session_id");
        console.log("Checkout completed, session:", sessionId);
        Alert.alert("Purchase Complete", "Your episode is now available to watch.");
        refetch();
      }
    } catch (err) {
      console.error("Checkout error:", err);
      Alert.alert("Error", "Failed to start checkout. Please try again.");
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
    <GlassEpisodeList
      episodes={episodes}
      onEpisodePress={handleEpisodePress}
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
