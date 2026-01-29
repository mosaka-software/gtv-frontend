import { useDateTimePicker } from '@/components/shared/DateTimePicker';
import { ExperienceType } from '../CreateAssetScreen.types';

export const useAssetReviewStep = () => {
    // Reuse formatDateTime from the DateTimePicker hook
    const { formatDateTime } = useDateTimePicker({
        value: null,
        onChange: () => {},
    });

    const formatPrice = (price: string): string => {
        if (!price) return '—';
        const numPrice = parseFloat(price);
        if (isNaN(numPrice)) return price;
        return `$${numPrice.toFixed(2)}`;
    };

    const formatQuantity = (quantity: string): string => {
        if (!quantity || quantity.trim() === '') return 'Unlimited';
        return quantity;
    };

    const getExperienceTypeLabel = (type: ExperienceType): string => {
        return type === ExperienceType.IN_PERSON ? 'In-Person' : 'Virtual';
    };

    return {
        formatDateTime,
        formatPrice,
        formatQuantity,
        getExperienceTypeLabel,
    };
};
