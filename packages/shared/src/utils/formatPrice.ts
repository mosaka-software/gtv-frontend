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
