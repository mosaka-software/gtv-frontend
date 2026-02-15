import * as Clipboard from "expo-clipboard";
import * as WebBrowser from "expo-web-browser";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { ActivityIndicator, Alert, FlatList, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import EpisodeTile from "@/components/shared/EpisodeTile";
import PageHeader from "@/components/shared/PageHeader";
import SpotlightHero from "@/components/shared/SpotlightHero";
import TabView from "@/components/shared/TabView";
import { TEST_HLS_URL } from "@/components/shared/VideoPlayer";
import VideoPlayerModal from "@/components/shared/VideoPlayerModal";
import { episodeService, paymentService } from "@/services";
import type { Episode } from "@/services";

import { makeStyles } from "./SeriesHomeScreen.styles";
import type { SeriesHomeScreenProps } from "./SeriesHomeScreen.types";
import { useSeriesHomeScreen } from "./useSeriesHomeScreen";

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

  const { episodes, isLoading, error, refetch } = useSeriesHomeScreen({
    seriesId,
    userId: 123, // TODO: get from auth context
  });

  const handlePlaySpotlight = () => {
    // TODO: Use actual video URL from spotlightEpisode when available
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
        customer_id: 123, // TODO: get from auth context
        creator_id: 123, // TODO: get from series data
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
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" />
        </View>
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
      renderItem={({ item }) => (
        <EpisodeTile
          id={item.id}
          title={item.title}
          description={item.description}
          onPress={handleEpisodePress}
          released={item.released}
          releasedTs={item.released_ts}
          releaseType={item.release_type}
          releaseKwargs={item.release_kwargs}
          price={item.price}
          currency={item.currency}
          hasWatchAccess={item.has_access}
          onBuyPress={() => handleBuyPress(item)}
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
      icon: <Text style={styles.tabIcon}>📺</Text>,
      content: watchTabContent,
    },
    {
      icon: <Text style={styles.tabIcon}>💰</Text>,
      content: economyTabContent,
    },
  ];

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <PageHeader title={seriesTitle} onBackPress={handleBackPress} />
      <SpotlightHero
        thumbnailUri={null}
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
