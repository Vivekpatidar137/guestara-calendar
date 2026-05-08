import { useState, useEffect } from 'react';

/**
 * Fetches bookings from the public folder.
 * We use fetch (not import) so the async loading/error states are real.
 */
export function useBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const res = await fetch('/bookings.json');
        if (!res.ok) throw new Error(`Failed to load bookings (${res.status})`);
        const data = await res.json();
        if (!cancelled) {
          setBookings(data);
          setLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
          setLoading(false);
        }
      }
    }

    load();
    return () => { cancelled = true; };
  }, []);

  return { bookings, loading, error };
}
