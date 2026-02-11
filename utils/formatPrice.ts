/**
 * Format price in cents to display string
 * @param cents - Price in cents (e.g., 299 = $2.99)
 * @param currency - Currency code (e.g., "usd")
 * @returns Formatted price string (e.g., "$2.99")
 */
export const formatPrice = (cents: number, currency: string = 'usd'): string => {
    const dollars = cents / 100;

    const formatter = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currency.toUpperCase(),
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });

    return formatter.format(dollars);
};
