export enum AssetStep {
    SELECT_TYPE = 1,
    SETTINGS = 2,
    REVIEW = 3,
}

export enum AssetType {
    PHYSICAL = 'physical',
    DIGITAL = 'digital',
    EXPERIENTIAL = 'experiential',
    CUSTOM = 'custom',
}

export enum AssetStatus {
    DRAFT = 'draft',
    PUBLISHED = 'published',
    DISABLED = 'disabled',
}

export enum ExperienceType {
    IN_PERSON = 'in_person',
    VIRTUAL = 'virtual',
}

export interface AssetTypeConfig {
    type: AssetType;
    title: string;
    description: string;
    disabled?: boolean;
}

export interface AssetFormData {
    assetType: AssetType | null;
    selectedSeriesId: string;

    // Common fields
    displayName: string;
    description: string;
    price: string;
    quantity: string; // Empty string = unlimited

    // Digital-specific
    thumbnailUri: string | null;

    // Experiential-specific
    eventDate: Date | null;
    experienceType: ExperienceType;
    location: string;
    usePlatformVideoConferencing: boolean;

    // Custom-specific
    customAssetName: string;
    customAssetDescription: string;
    distributionMethod: string;
    teamAssistance: string;
    supportingMediaUri: string | null;
}

export const INITIAL_ASSET_FORM_DATA: AssetFormData = {
    assetType: null,
    selectedSeriesId: '',
    displayName: '',
    description: '',
    price: '',
    quantity: '',
    thumbnailUri: null,
    eventDate: null,
    experienceType: ExperienceType.IN_PERSON,
    location: '',
    usePlatformVideoConferencing: true,
    customAssetName: '',
    customAssetDescription: '',
    distributionMethod: '',
    teamAssistance: '',
    supportingMediaUri: null,
};

export const ASSET_TYPE_CONFIGS: readonly AssetTypeConfig[] = [
    {
        type: AssetType.PHYSICAL,
        title: 'Physical',
        description: 'i.e merch, props, costumes, etc.',
        disabled: true,
    },
    {
        type: AssetType.DIGITAL,
        title: 'Digital',
        description: 'i.e BTS footage, setup vs shot, personalized cast video message',
    },
    {
        type: AssetType.EXPERIENTIAL,
        title: 'Experiential',
        description: 'i.e release party, test screening, etc.',
    },
    {
        type: AssetType.CUSTOM,
        title: 'Custom Asset',
        description: 'design your own sellable asset and our team will reach out to discuss creating a bespoke product item',
    },
];
