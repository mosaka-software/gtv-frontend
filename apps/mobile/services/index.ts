export { apiClient } from '@guillotine/shared/services';
export { seriesService, parseSeasons } from '@guillotine/shared/services';
export type { CreateSeriesPayload, UpdateSeriesPayload, Series } from '@guillotine/shared/services';
export { episodeService, ReleaseType, parseReleaseKwargs, formatScheduledDate } from '@guillotine/shared/services';
export type { CreateEpisodePayload, UpdateEpisodePayload, Episode, EpisodeStreamResponse } from '@guillotine/shared/services';
export { videoService } from '@guillotine/shared/services';
export type { TusUploadCredentials } from '@guillotine/shared/services';
export { profileService } from '@guillotine/shared/services';
export type { Profile } from '@guillotine/shared/services';
export { paymentService, onboardingService } from '@guillotine/shared/services';
export type { ContentType, CreateCheckoutSessionPayload, CheckoutSessionResponse, ConnectAccountResponse, ConnectStatusResponse } from '@guillotine/shared/services';

// Mobile-only exports (has RN dependencies)
export { useVideoUpload } from './video/useVideoUpload';
