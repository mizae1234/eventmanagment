import useSWR from 'swr';
import { Event, StockRequest, DeliveryNote, Sale, ReturnSummary } from '../types';

const fetcher = async (url: string) => {
    const res = await fetch(url);
    if (!res.ok) {
        const error = new Error('An error occurred while fetching the data.');
        throw error;
    }
    return res.json();
};

export function useEvents() {
    const { data, error, isLoading, mutate } = useSWR<Event[]>('/api/events', fetcher);
    return {
        events: data || [],
        isLoading,
        isError: error,
        mutate
    };
}

export function useEvent(id: string) {
    const { data, error, isLoading, mutate } = useSWR<Event>(id ? `/api/events/${id}` : null, fetcher);
    return {
        event: data,
        isLoading,
        isError: error,
        mutate
    };
}

export function useStockRequests(eventId?: string) {
    const url = eventId ? `/api/stock-requests?eventId=${eventId}` : '/api/stock-requests';
    const { data, error, isLoading, mutate } = useSWR<StockRequest[]>(url, fetcher);
    return {
        requests: data || [],
        isLoading,
        isError: error,
        mutate
    };
}

export function useDeliveryNotes(eventId?: string) {
    const url = eventId ? `/api/delivery-notes?eventId=${eventId}` : '/api/delivery-notes';
    const { data, error, isLoading, mutate } = useSWR<DeliveryNote[]>(url, fetcher);
    return {
        notes: data || [],
        isLoading,
        isError: error,
        mutate
    };
}

export function useSales(eventId?: string) {
    const url = eventId ? `/api/sales?eventId=${eventId}` : '/api/sales';
    const { data, error, isLoading, mutate } = useSWR<Sale[]>(url, fetcher);
    return {
        sales: data || [],
        isLoading,
        isError: error,
        mutate
    };
}
