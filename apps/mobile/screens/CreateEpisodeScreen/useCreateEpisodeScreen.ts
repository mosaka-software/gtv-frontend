import { useButtonNavigation } from "@/components/shared/ButtonNavigation";
import { useSeriesOptions } from "@/modules/UploadEpisode";
import { ReleaseType } from "@/services/episode/episode.service";
import { episodeService, useVideoUpload } from "@/services";
import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ActionSheetIOS, Alert, Platform } from "react-native";
import {
    EpisodeStep,
    type EpisodeFormData,
    type UploadFileState,
} from "./CreateEpisodeScreen.types";

const TOTAL_STEPS = 2;

const getVideoStatusText = (
  status: UploadFileState["status"],
  hasFile: boolean,
): string => {
  if (!hasFile) return "✗ Not uploaded";
  switch (status) {
    case "idle":
      return "📎 Video selected - will upload on review";
    case "uploading":
      return "⏳ Uploading in background...";
    case "processing":
      return "🎞️ Processing video (encoding)...";
    case "success":
      return "✓ Video uploaded and ready";
    case "error":
      return "⚠️ Upload failed";
    default:
      return "✗ Not uploaded";
  }
};

export const useCreateEpisodeScreen = () => {
  const router = useRouter();

  const [currentStep, setCurrentStep] = useState<EpisodeStep>(
    EpisodeStep.UPLOAD,
  );
  const [episodeData, setEpisodeData] = useState<EpisodeFormData>({
    selectedSeriesId: "",
    title: "",
    description: "",
    videoUri: null,
    thumbnailUri: null,
    releaseType: ReleaseType.IMMEDIATE,
    scheduledReleaseDate: null,
    isPaidContent: false,
    price: "",
    fundraisingGoal: "",
    isHidden: false,
    season: "",
  });

  // Video upload state
  const { uploadState, setUploadState, startUpload } = useVideoUpload();

  const videoStatusText = useMemo(
    () => getVideoStatusText(uploadState.status, uploadState.file !== null),
    [uploadState.status, uploadState.file],
  );

  // Trigger upload when entering Review step with a file that needs upload
  useEffect(() => {
    if (currentStep === EpisodeStep.REVIEW) {
      Alert.alert(
        "Series ID",
        episodeData.selectedSeriesId || "No series selected",
      );

      if (uploadState.needsUpload && uploadState.file) {
        // Pass the user-supplied title so Bunny's library entry is browsable
        // (previously every video was named `video-${timestamp}`).
        startUpload(uploadState.file, episodeData.title);
      }
    }
  }, [
    currentStep,
    uploadState.needsUpload,
    uploadState.file,
    startUpload,
    episodeData.selectedSeriesId,
    episodeData.title,
  ]);

  const updateEpisodeData = useCallback((data: Partial<EpisodeFormData>) => {
    setEpisodeData((prev) => ({ ...prev, ...data }));
  }, []);

  const handleBackPress = useCallback(() => {
    router.back();
  }, [router]);

  const handleEditStep = useCallback((step: EpisodeStep) => {
    setCurrentStep(step);
  }, []);

  const buildReleaseParams = (): string => {
    if (
      episodeData.releaseType === ReleaseType.DATE &&
      episodeData.scheduledReleaseDate
    ) {
      const timestamp = Math.floor(
        episodeData.scheduledReleaseDate.getTime() / 1000,
      );
      return JSON.stringify({ scheduled_release_ts: timestamp });
    }
    if (episodeData.releaseType === ReleaseType.FUNDRAISE) {
      const goalInCents = Math.round(
        parseFloat(episodeData.fundraisingGoal || "0") * 100,
      );
      return JSON.stringify({ fundraise_amount: goalInCents });
    }
    return "{}";
  };

  const { seriesOptions, getSeasonOptions, addSeason } = useSeriesOptions();

  const seasonOptions = useMemo(
    () => episodeData.selectedSeriesId ? getSeasonOptions(episodeData.selectedSeriesId) : [],
    [episodeData.selectedSeriesId, getSeasonOptions],
  );

  const handleAddSeason = useCallback(async (seasonName: string) => {
    if (!episodeData.selectedSeriesId) return;
    await addSeason(episodeData.selectedSeriesId, seasonName);
  }, [episodeData.selectedSeriesId, addSeason]);

  const getSeriesLabel = useCallback(
    (seriesId: string): string => {
      const series = seriesOptions.find((s) => s.value === seriesId);
      return series?.label || "—";
    },
    [seriesOptions],
  );

  const handleVideoFromPhotoLibrary = useCallback(async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["videos"],
      });

      if (result.canceled) {
        return;
      }

      const asset = result.assets[0];
      const file: DocumentPicker.DocumentPickerAsset = {
        uri: asset.uri,
        name: asset.fileName || `video-${Date.now()}.mp4`,
        size: asset.fileSize,
        mimeType: asset.mimeType || "video/mp4",
        lastModified: Date.now(),
      };

      setUploadState({
        file,
        uploadId: null,
        needsUpload: true,
        status: "idle",
        progress: 0,
      });
      updateEpisodeData({ videoUri: file.uri });
      Alert.alert("Video Selected (Photo Library)", `Name: ${file.name}`);
    } catch (error) {
      Alert.alert("Error", `Photo Library error: ${error}`);
    }
  }, [setUploadState, updateEpisodeData]);

  const handleVideoFromFiles = useCallback(async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "video/*",
        copyToCacheDirectory: true,
      });

      if (result.canceled) {
        return;
      }

      const file = result.assets[0];
      setUploadState({
        file,
        uploadId: null,
        needsUpload: true,
        status: "idle",
        progress: 0,
      });
      updateEpisodeData({ videoUri: file.uri });
      Alert.alert("Video Selected (Files)", `Name: ${file.name}`);
    } catch (error) {
      Alert.alert("Error", `Files error: ${error}`);
    }
  }, [setUploadState, updateEpisodeData]);

  const handleUploadVideo = useCallback(() => {
    if (Platform.OS === "ios") {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options: ["Photo Library", "Files", "Cancel"],
          cancelButtonIndex: 2,
        },
        (buttonIndex) => {
          if (buttonIndex === 0) {
            handleVideoFromPhotoLibrary();
          } else if (buttonIndex === 1) {
            handleVideoFromFiles();
          }
        },
      );
    } else {
      Alert.alert("Select Video", "Choose where to select your video from", [
        { text: "Photo Library", onPress: handleVideoFromPhotoLibrary },
        { text: "Files", onPress: handleVideoFromFiles },
        { text: "Cancel", style: "cancel" },
      ]);
    }
  }, [handleVideoFromPhotoLibrary, handleVideoFromFiles]);

  const handleUploadThumbnail = useCallback(() => {
    // TODO: Implement image picker
    console.log("Upload thumbnail");
  }, []);

  const { handleBack, handleContinue, handlePublish } = useButtonNavigation({
    currentStep,
    totalSteps: TOTAL_STEPS,
    setCurrentStep,
    onPublish: async () => {
      // Validate required fields before API call
      if (!uploadState.file || !uploadState.uploadId) {
        Alert.alert(
          "Video Required",
          "Please select a video file to publish your episode.",
        );
        return;
      }

      if (uploadState.status === "error") {
        Alert.alert(
          "Upload Failed",
          "The video upload failed. Please go back and try selecting the video again.",
        );
        return;
      }

      // Validate scheduled release date if scheduled type
      if (
        episodeData.releaseType === ReleaseType.DATE &&
        !episodeData.scheduledReleaseDate
      ) {
        Alert.alert("Date Required", "Please select a scheduled release date.");
        return;
      }

      // Validate scheduled date is in the future
      if (
        episodeData.releaseType === ReleaseType.DATE &&
        episodeData.scheduledReleaseDate
      ) {
        if (episodeData.scheduledReleaseDate.getTime() < Date.now()) {
          Alert.alert(
            "Invalid Date",
            "Scheduled release date must be in the future.",
          );
          return;
        }
      }

      // Validate fundraising goal
      if (episodeData.releaseType === ReleaseType.FUNDRAISE) {
        const goalFloat = parseFloat(episodeData.fundraisingGoal);
        if (
          !episodeData.fundraisingGoal ||
          isNaN(goalFloat) ||
          goalFloat <= 0
        ) {
          Alert.alert(
            "Goal Required",
            "Please set a valid fundraising goal for your episode.",
          );
          return;
        }
      }

      // Validate price (only when paywalled)
      let priceInCents = 0;
      if (episodeData.isPaidContent) {
        const priceFloat = parseFloat(episodeData.price);
        if (!episodeData.price || isNaN(priceFloat) || priceFloat <= 0) {
          Alert.alert(
            "Price Required",
            "Please set a valid price for your episode.",
          );
          return;
        }
        priceInCents = Math.round(priceFloat * 100);
      }

      const payload = {
        series_id: Number(episodeData.selectedSeriesId),
        title: episodeData.title,
        description: episodeData.description,
        bunny_id: uploadState.uploadId,
        release_type: episodeData.releaseType,
        release_params: buildReleaseParams(),
        price: priceInCents,
        hidden: episodeData.isHidden,
        ...(episodeData.season ? { season: episodeData.season } : {}),
      };

      try {
        const episode = await episodeService.create(payload);

        const successMessage =
          uploadState.status === "uploading"
            ? "Your episode is published! Your video is still uploading — viewers will see a processing message until it's ready."
            : uploadState.status === "processing"
              ? "Your episode is published! Bunny is still encoding your video — viewers will see a processing message until it's ready (usually 1–5 minutes)."
              : "Episode published successfully!";

        Alert.alert("Success", successMessage, [
          { text: "OK", onPress: () => router.back() },
        ]);
      } catch (error) {
        console.error("Failed to publish episode:", error);
        const errorMessage =
          error instanceof Error ? error.message : String(error);
        Alert.alert(
          "Error",
          `Failed to publish episode.\n\nDetails: ${errorMessage}\n\nPayload sent:\n${JSON.stringify(payload, null, 2)}`,
        );
      }
    },
  });

  return {
    // State
    currentStep,
    totalSteps: TOTAL_STEPS,
    episodeData,
    videoStatusText,
    selectedVideoName: uploadState.file?.name ?? null,

    // Handlers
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
  };
};
