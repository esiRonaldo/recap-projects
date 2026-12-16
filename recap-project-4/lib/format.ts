const priceFormat = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "EUR",
});

const dateFormat = new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Europe/Berlin',//TODO: do we need it?
});

export function formatPrice(cents: number): string {
    return priceFormat.format(cents / 100);
}

export function formatDate(isoDate: string): string {
    return dateFormat.format(new Date(isoDate));
}