import React from "react";
import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";

import ButtonNavigation from "@/components/shared/ButtonNavigation";
import PageHeader from "@/components/shared/PageHeader";
import ProgressBar from "@/components/shared/ProgressBar";
import { useStripeStatus } from "@/hooks/useStripeStatus";
import UploadEpisode from "@/modules/UploadEpisode";
import EpisodeReviewStep from "./components/EpisodeReviewStep";

import { makeStyles } from "./CreateEpisodeScreen.styles";
import { EpisodeStep } from "./CreateEpisodeScreen.types";
import { useCreateEpisodeScreen } from "./useCreateEpisodeScreen";

const CreateEpisodeScreen: React.FC = () => {
  const styles = makeStyles();
  const {
    currentStep,
    totalSteps,
    episodeData,
    videoStatusText,
    selectedVideoName,
    updateEpisodeData,
    handleBackPress,
    handleBack,
    handleContinue,
    handlePublish,
    handleEditStep,
    getSeriesLabel,
    handleUploadVideo,
    handleUploadThumbnail,
    seasonOptions,
    handleAddSeason,
  } = useCreateEpisodeScreen();
  const { canAcceptPayments } = useStripeStatus();
  const router = useRouter();

  const renderStepContent = () => {
    switch (currentStep) {
      case EpisodeStep.UPLOAD:
        return (
          <View style={styles.stepContainer}>
            <UploadEpisode
              isPilot={false}
              data={{
                title: episodeData.title,
                description: episodeData.description,
                selectedSeriesId: episodeData.selectedSeriesId,
                releaseType: episodeData.releaseType,
                scheduledReleaseDate: episodeData.scheduledReleaseDate,
                isPaidContent: episodeData.isPaidContent,
                price: episodeData.price,
                fundraisingGoal: episodeData.fundraisingGoal,
                isHidden: episodeData.isHidden,
                season: episodeData.season,
              }}
              onDataChange={(data) => updateEpisodeData(data)}
              onTogglePaidContent={() =>
                updateEpisodeData({ isPaidContent: !episodeData.isPaidContent })
              }
              onUploadVideo={handleUploadVideo}
              onUploadThumbnail={handleUploadThumbnail}
              selectedVideoName={selectedVideoName}
              isPaidContentDisabled={!canAcceptPayments}
              paidContentDisabledHint="Set up your Stripe account to enable paid content"
              onPaidContentDisabledHintPress={() => router.push("/stripeSetup")}
              seasonOptions={seasonOptions}
              onAddSeason={handleAddSeason}
            />
          </View>
        );
      case EpisodeStep.REVIEW:
        return (
          <EpisodeReviewStep
            seriesLabel={getSeriesLabel(episodeData.selectedSeriesId)}
            episodeData={episodeData}
            videoStatusText={videoStatusText}
            onEditSeries={() => handleEditStep(EpisodeStep.UPLOAD)}
            onEditDetails={() => handleEditStep(EpisodeStep.UPLOAD)}
          />
        );
      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      {/* Fixed Top Section */}
      <View style={styles.topSection}>
        <PageHeader title="Add Episode" onBackPress={handleBackPress} />
        <ProgressBar currentStep={currentStep} totalSteps={totalSteps} />
      </View>

      {/* Scrollable Middle Section */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {renderStepContent()}
      </ScrollView>

      {/* Fixed Bottom Section */}
      <View style={styles.bottomSection}>
        <ButtonNavigation
          currentStep={currentStep}
          totalSteps={totalSteps}
          onBack={handleBack}
          onContinue={handleContinue}
          onPublish={handlePublish}
        />
      </View>
    </SafeAreaView>
  );
};

export default CreateEpisodeScreen;
