// TODO: Replace mock with real API calls when backend is ready

export interface CreateAccountLinkResponse {
    url: string;
}

const MOCK_DELAY_MS = 800;

export const onboardingService = {
    createAccountLink: async (): Promise<CreateAccountLinkResponse> => {
        // Mock: simulate network delay then return a fake Stripe onboarding URL
        await new Promise((resolve) => setTimeout(resolve, MOCK_DELAY_MS));
        return {
            url: 'https://connect.stripe.com/setup/s/mock-account-link',
        };

        // When backend is ready, replace with:
        // return apiClient.post<CreateAccountLinkResponse>('/connect/account-links', {
        //     creator_id: creatorId,
        // });
    },
};
