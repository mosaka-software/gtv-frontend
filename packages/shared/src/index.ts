// Supabase
export { initSupabase, getSupabase } from './lib/supabaseClient';

// Feature flags
export { getFeatureFlag, setFeatureFlag, FEATURE_FLAG_DEFAULTS } from './lib/featureFlags';
export type { FeatureFlagKey } from './lib/featureFlags';

// Services
export { apiClient } from './services/config';
export { seriesService, parseSeasons } from './services/series';
export type { CreateSeriesPayload, UpdateSeriesPayload, Series, SeriesDisplay } from './services/series';
export { episodeService, ReleaseType, parseReleaseKwargs, formatScheduledDate } from './services/episode';
export type { CreateEpisodePayload, UpdateEpisodePayload, Episode, ParsedReleaseKwargs, EpisodeStreamResponse } from './services/episode';
export { videoService } from './services/video';
export type { TusUploadCredentials, VideoProcessingStatus, VideoStatusResponse, VideoStatusByBunnyIdResponse } from './services/video';
export { profileService } from './services/profile';
export type { Profile, PublicProfile, PublicSeriesItem, SocialLinks, ProfileSection, UpdateProfilePayload } from './services/profile';
export { paymentService, onboardingService, processingFeeSurchargeCents } from './services/payment';
export type { ContentType, CreateCheckoutSessionPayload, CreateGuestCheckoutSessionPayload, CheckoutSessionResponse, ConnectAccountResponse, ConnectStatusResponse, ConnectRedirectOptions } from './services/payment';
export { analyticsService, analyticsDashboardService } from './services/analytics';
export { whitelistService, whitelistAdminService } from './services/whitelist.service';
export type { WhitelistEntry, WaitlistEntry } from './services/whitelist.service';
export { fundingService, fundingAdminService } from './services/funding.service';
export type { FundingProfilePayload, FundingOpportunity, FundingOpportunityUpdate } from './services/funding.service';
export { userAdminService } from './services/userAdmin.service';
export type { UserLookup, DeleteUserResult } from './services/userAdmin.service';
export type { UserMetricsResponse, SystemMetricsResponse, RevenueMetricsResponse, FunnelMetricsResponse, RecentError } from './services/analytics';

// Hooks
export { useAuth } from './hooks/useAuth';
export { useStripeStatus } from './hooks/useStripeStatus';
export { useAnalytics } from './hooks/useAnalytics';

// Dashboard
export { Dashboard } from './dashboard';

// Utils
export { formatPrice } from './utils/formatPrice';
export { checkAuthStatus } from './utils/auth';

// Data
export { CmsStrings } from './data/CmsStrings';
export type { CmsContentType } from './data/CmsStrings';

// Styles
export { NOTION } from './styles/colors';
export type { NotionColor } from './styles/colors';
export {
    CYAN, CYAN_DARK, TOTHEMOON,
    WARM_GLOW, WARM_GLOW_SOFT, WARM_WHITE, WARM_MUTED,
    GLASS_BASE, GLASS_BASE_BRIGHT, GLASS_BORDER, GLASS_BORDER_TOP,
    GLASS_BORDER_LEFT, GLASS_GROOVE, GLASS_EDGE_BRIGHT,
    GLOW_COOL, GLOW_COOL_SOFT,
} from './styles/glassColors';
