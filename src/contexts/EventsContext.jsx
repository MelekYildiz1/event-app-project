import { createContext, useContext, useEffect, useMemo, useState } from "react";

const EventsContext = createContext(null);
const BASE_URL = "http://localhost:3000";

export function EventsProvider({ children }) {
  const [events, setEvents] = useState([]);
  const [categories, setCategories] = useState([]);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  async function fetchAll() {
    setIsLoading(true);
    setError(null);

    try {
      const [eventsRes, categoriesRes] = await Promise.all([
        fetch(`${BASE_URL}/events`),
        fetch(`${BASE_URL}/categories`),
      ]);

      if (!eventsRes.ok) throw new Error("Failed to fetch events.");
      if (!categoriesRes.ok) throw new Error("Failed to fetch categories.");

      const [eventsData, categoriesData] = await Promise.all([
        eventsRes.json(),
        categoriesRes.json(),
      ]);

      setEvents(eventsData);
      setCategories(categoriesData);
    } catch (e) {
      setError(e?.message ?? "Something went wrong while fetching data.");
    } finally {
      setIsLoading(false);
    }
  }

  async function deleteEvent(id) {
    const res = await fetch(`${BASE_URL}/events/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Failed to delete event.");
    await fetchAll();
  }

  async function updateEvent(id, updatedEvent) {
    const res = await fetch(`${BASE_URL}/events/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updatedEvent),
    });

    if (!res.ok) throw new Error("Failed to update event.");
    await fetchAll();
  }

  async function createEvent(newEvent) {
    const res = await fetch(`${BASE_URL}/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newEvent),
    });

    if (!res.ok) throw new Error("Failed to create event.");
    await fetchAll();
  }

  useEffect(() => {
    fetchAll();
  }, []);

  const value = useMemo(
    () => ({
      events,
      categories,
      isLoading,
      error,
      refetch: fetchAll,
      deleteEvent,
      updateEvent,
      createEvent,
      getCategoryNameById: (id) =>
        categories.find((c) => String(c.id) === String(id))?.name ?? "Unknown",
    }),
    [events, categories, isLoading, error],
  );

  return (
    <EventsContext.Provider value={value}>{children}</EventsContext.Provider>
  );
}

export function useEvents() {
  const ctx = useContext(EventsContext);
  if (!ctx)
    throw new Error("useEvents must be used within an <EventsProvider>.");
  return ctx;
}
