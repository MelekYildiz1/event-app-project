import { useMemo, useState } from "react";
import {
  Badge,
  Box,
  Heading,
  HStack,
  Image,
  Input,
  SimpleGrid,
  Skeleton,
  SkeletonText,
  Stack,
  Text,
} from "@chakra-ui/react";
import { Link as RouterLink } from "react-router-dom";
import { useEvents } from "../contexts/EventsContext";

function formatDateTime(value) {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleString();
}

function getCategoryBadgeStyle(name) {
  const n = String(name ?? "")
    .toLowerCase()
    .trim();
  if (n === "games") return { bg: "purple.200", color: "purple.900" };
  if (n === "sports") return { bg: "green.200", color: "green.900" };
  if (n === "relaxation") return { bg: "pink.200", color: "pink.900" };
  return { bg: "gray.200", color: "gray.800" };
}

function EventCard({ event, categoryNames }) {
  return (
    <Box
      as={RouterLink}
      to={`/event/${event.id}`}
      borderWidth="1px"
      borderRadius="lg"
      overflow="hidden"
      _hover={{ transform: "translateY(-2px)" }}
      transition="transform 0.15s ease"
    >
      <Image
        src={event.image}
        alt={event.title}
        w="100%"
        h="180px"
        objectFit="cover"
        fallback={<Box w="100%" h="180px" bg="gray.100" />}
      />

      <Box p={4}>
        <Heading size="md" mb={1}>
          {event.title}
        </Heading>

        <Text noOfLines={2} mb={3}>
          {event.description}
        </Text>

        <Stack gap={2}>
          <Text fontSize="sm">
            <b>Start:</b> {formatDateTime(event.startTime)}
          </Text>
          <Text fontSize="sm">
            <b>End:</b> {formatDateTime(event.endTime)}
          </Text>

          <HStack wrap="wrap" gap={2}>
            {categoryNames.length === 0 ? (
              <Badge
                bg="gray.200"
                color="gray.800"
                borderRadius="full"
                px={3}
                py={1}
              >
                No category
              </Badge>
            ) : (
              categoryNames.map((name) => {
                const { bg, color } = getCategoryBadgeStyle(name);
                return (
                  <Badge
                    key={name}
                    bg={bg}
                    color={color}
                    borderRadius="full"
                    px={3}
                    py={1}
                  >
                    {name}
                  </Badge>
                );
              })
            )}
          </HStack>
        </Stack>
      </Box>
    </Box>
  );
}

function EventsSkeleton() {
  return (
    <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} gap={6}>
      {Array.from({ length: 6 }).map((_, i) => (
        <Box key={i} borderWidth="1px" borderRadius="lg" overflow="hidden">
          <Skeleton h="180px" />
          <Box p={4}>
            <Skeleton h="20px" mb={3} />
            <SkeletonText noOfLines={3} gap={2} mb={3} />
            <SkeletonText noOfLines={2} gap={2} />
          </Box>
        </Box>
      ))}
    </SimpleGrid>
  );
}

export const EventsPage = () => {
  const { events, categories, isLoading, error } = useEvents();

  const [search, setSearch] = useState("");
  const [selectedCategoryIds, setSelectedCategoryIds] = useState([]);

  function toggleCategory(idStr) {
    setSelectedCategoryIds((prev) =>
      prev.includes(idStr) ? prev.filter((x) => x !== idStr) : [...prev, idStr],
    );
  }

  const filteredEvents = useMemo(() => {
    const q = search.trim().toLowerCase();

    return events.filter((event) => {
      const matchesSearch =
        q.length === 0 ||
        String(event.title ?? "")
          .toLowerCase()
          .includes(q) ||
        String(event.description ?? "")
          .toLowerCase()
          .includes(q);

      const eventCats = (event.categoryIds ?? []).map(String);

      const matchesCategories =
        selectedCategoryIds.length === 0 ||
        selectedCategoryIds.every((id) => eventCats.includes(id));

      return matchesSearch && matchesCategories;
    });
  }, [events, search, selectedCategoryIds]);

  return (
    <Box p={6}>
      <Heading mb={4}>List of events</Heading>

      <Stack gap={4} mb={6}>
        <Box>
          <Text fontWeight="semibold" mb={2}>
            Search
          </Text>
          <Input
            placeholder="Search by title or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </Box>

        <Box>
          <Text fontWeight="semibold" mb={2}>
            Filter by categories (multi)
          </Text>

          <Stack gap={2}>
            {categories.map((c) => {
              const idStr = String(c.id);
              const checked = selectedCategoryIds.includes(idStr);

              return (
                <label
                  key={c.id}
                  style={{ display: "flex", gap: 8, alignItems: "center" }}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleCategory(idStr)}
                  />
                  <span>{c.name}</span>
                </label>
              );
            })}
          </Stack>

          <Box mt={2}>
            <Text fontSize="sm" color="gray.600">
              Tip: no categories selected = all events shown
            </Text>
          </Box>
        </Box>

        <Box>
          <Text fontSize="sm">
            Showing <b>{filteredEvents.length}</b> of <b>{events.length}</b>{" "}
            events
          </Text>
        </Box>
      </Stack>

      {isLoading && <EventsSkeleton />}

      {error && <Text color="red.500">{error}</Text>}

      {!isLoading && !error && (
        <>
          {filteredEvents.length === 0 ? (
            <Box borderWidth="1px" borderRadius="lg" p={6}>
              <Heading size="md" mb={2}>
                No events found
              </Heading>
              <Text>Try adjusting your search or category filters.</Text>
            </Box>
          ) : (
            <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} gap={6}>
              {filteredEvents.map((event) => {
                const categoryNames =
                  event.categoryIds
                    ?.map(
                      (id) =>
                        categories.find((c) => String(c.id) === String(id))
                          ?.name,
                    )
                    .filter(Boolean) ?? [];

                return (
                  <EventCard
                    key={event.id}
                    event={event}
                    categoryNames={categoryNames}
                  />
                );
              })}
            </SimpleGrid>
          )}
        </>
      )}
    </Box>
  );
};
