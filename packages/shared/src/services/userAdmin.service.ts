import { apiClient } from './config';

export interface UserLookup {
    user_id: string;
    username: string | null;
    email: string | null;
    transaction_count: number;
    /** True when the user has transaction history and cannot be auto-deleted. */
    blocked: boolean;
    /** Per-table reference counts, shown before the human confirms deletion. */
    references: Record<string, number>;
}

export interface DeleteUserResult {
    success: boolean;
    deleted_user_id: string;
    email: string | null;
}

export const userAdminService = {
    /** Resolve a username to a user and preview what deletion would touch. */
    lookup: (username: string, password: string) =>
        apiClient.get<UserLookup>(
            `/admin/users/lookup?username=${encodeURIComponent(username)}`,
            { headers: { 'X-Dashboard-Password': password } },
        ),

    /**
     * Hard-delete a user. `confirmUsername` must match the user's current
     * profile username server-side, guarding against a stale dashboard.
     */
    delete: (userId: string, confirmUsername: string, password: string) =>
        apiClient.delete<DeleteUserResult>(
            `/admin/users/${encodeURIComponent(userId)}?confirm_username=${encodeURIComponent(confirmUsername)}`,
            { headers: { 'X-Dashboard-Password': password } },
        ),
};
