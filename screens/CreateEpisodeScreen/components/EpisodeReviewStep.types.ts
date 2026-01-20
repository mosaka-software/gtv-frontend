import type { EpisodeFormData } from '../CreateEpisodeScreen.types';

export interface EpisodeReviewStepProps {
    seriesLabel: string;
    episodeData: EpisodeFormData;
    videoStatusText: string;
    onEditSeries: () => void;
    onEditDetails: () => void;
}
