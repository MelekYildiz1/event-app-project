import { useEffect, useState } from "react";
import {
  Badge,
  Box,
  Button,
  Heading,
  HStack,
  Image,
  Input,
  Spinner,
  Stack,
  Text,
} from "@chakra-ui/react";
import { Link as RouterLink, useNavigate, useParams } from "react-router-dom";
import { useEvents } from "../contexts/EventsContext";
import { toaster } from "../components/ui/toaster";

function toDateTimeLocal(value) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  const tzOffset = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - tzOffset).toISOString().slice(0, 16);
}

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

export const EventPage = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();

  const { events, categories, isLoading, error, deleteEvent, updateEvent } =
    useEvents();

  const event = events.find((e) => String(e.id) === String(eventId));

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [form, setForm] = useState(null);

  useEffect(() => {
    if (!event) return;
    setForm({
      title: event.title ?? "",
      description: event.description ?? "",
      image: event.image ?? "",
      startTime: toDateTimeLocal(event.startTime),
      endTime: toDateTimeLocal(event.endTime),
      categoryIds: (event.categoryIds ?? []).map(String),
    });
  }, [event]);

  const categoryNames =
    event?.categoryIds
      ?.map((id) => categories.find((c) => String(c.id) === String(id))?.name)
      .filter(Boolean) ?? [];

  function toggleCategory(idString) {
    setForm((prev) => {
      if (!prev) return prev;
      const exists = prev.categoryIds.includes(idString);
      return {
        ...prev,
        categoryIds: exists
          ? prev.categoryIds.filter((x) => x !== idString)
          : [...prev.categoryIds, idString],
      };
    });
  }

  async function handleDelete() {
    const ok = window.confirm("Are you sure you want to delete this event?");
    if (!ok) return;

    try {
      await deleteEvent(event.id);
      toaster.create({
        title: "Event deleted",
        type: "success",
        duration: 2500,
      });
      navigate("/");
    } catch (e) {
      toaster.create({
        title: "Delete failed",
        description: e?.message ?? "Something went wrong.",
        type: "error",
        duration: 3500,
      });
    }
  }

  async function handleSave(e) {
    e.preventDefault();
    if (!form) return;

    try {
      const payload = {
        ...event,
        ...form,
        categoryIds: form.categoryIds.map((v) => Number(v)),
      };

      await updateEvent(event.id, payload);

      setIsEditOpen(false);
      toaster.create({
        title: "Event updated",
        type: "success",
        duration: 2500,
      });
    } catch (e) {
      toaster.create({
        title: "Update failed",
        description: e?.message ?? "Something went wrong.",
        type: "error",
        duration: 3500,
      });
    }
  }

  if (isLoading) {
    return (
      <Box p={6}>
        <HStack>
          <Spinner />
          <Text>Loading event...</Text>
        </HStack>
      </Box>
    );
  }

  if (error) {
    return (
      <Box p={6}>
        <Text color="red.500">{error}</Text>
      </Box>
    );
  }

  if (!event) {
    return (
      <Box p={6}>
        <Heading size="md" mb={2}>
          Event not found
        </Heading>
        <Button as={RouterLink} to="/" variant="outline">
          Back to events
        </Button>
      </Box>
    );
  }

  return (
    <Box p={6}>
      <Button mb={4} variant="outline" onClick={() => navigate(-1)}>
        Back
      </Button>

      <Stack gap={4} maxW="900px">
        <Image
          src={event.image}
          alt={event.title}
          w="100%"
          maxH="360px"
          objectFit="cover"
          borderRadius="lg"
          fallback={<Box w="100%" h="360px" bg="gray.100" borderRadius="lg" />}
        />

        <Heading>{event.title}</Heading>
        <Text>{event.description}</Text>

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

        <Text>
          <b>Start:</b> {formatDateTime(event.startTime)}
        </Text>
        <Text>
          <b>End:</b> {formatDateTime(event.endTime)}
        </Text>

        <HStack gap={3}>
          <Button colorScheme="blue" onClick={() => setIsEditOpen(true)}>
            Edit event
          </Button>
          <Button colorScheme="red" variant="outline" onClick={handleDelete}>
            Delete event
          </Button>
        </HStack>
      </Stack>

      {isEditOpen && (
        <Box
          position="fixed"
          inset="0"
          bg="blackAlpha.600"
          display="flex"
          alignItems="center"
          justifyContent="center"
          zIndex="9999"
          p={4}
          onClick={() => setIsEditOpen(false)}
        >
          <Box
            bg="white"
            borderRadius="lg"
            w="100%"
            maxW="600px"
            p={5}
            onClick={(e) => e.stopPropagation()}
          >
            <Heading size="md" mb={4}>
              Edit event
            </Heading>

            {!form ? (
              <HStack>
                <Spinner />
                <Text>Loading form...</Text>
              </HStack>
            ) : (
              <form onSubmit={handleSave}>
                <Stack gap={3}>
                  <Input
                    required
                    placeholder="Title"
                    value={form.title}
                    onChange={(e) =>
                      setForm({ ...form, title: e.target.value })
                    }
                  />
                  <Input
                    required
                    placeholder="Description"
                    value={form.description}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                  />
                  <Input
                    required
                    placeholder="Image URL"
                    value={form.image}
                    onChange={(e) =>
                      setForm({ ...form, image: e.target.value })
                    }
                  />
                  <Input
                    required
                    type="datetime-local"
                    value={form.startTime}
                    onChange={(e) =>
                      setForm({ ...form, startTime: e.target.value })
                    }
                  />
                  <Input
                    required
                    type="datetime-local"
                    value={form.endTime}
                    onChange={(e) =>
                      setForm({ ...form, endTime: e.target.value })
                    }
                  />

                  <Box>
                    <Text mb={2} fontWeight="semibold">
                      Categories
                    </Text>

                    <Stack gap={2}>
                      {categories.map((c) => {
                        const idStr = String(c.id);
                        const checked = form.categoryIds.includes(idStr);

                        return (
                          <label
                            key={c.id}
                            style={{
                              display: "flex",
                              gap: 8,
                              alignItems: "center",
                            }}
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
                  </Box>

                  <HStack justify="flex-end" pt={2}>
                    <Button
                      variant="outline"
                      onClick={() => setIsEditOpen(false)}
                      type="button"
                    >
                      Cancel
                    </Button>
                    <Button colorScheme="blue" type="submit">
                      Save
                    </Button>
                  </HStack>
                </Stack>
              </form>
            )}
          </Box>
        </Box>
      )}
    </Box>
  );
};
