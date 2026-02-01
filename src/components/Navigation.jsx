import { useMemo, useState } from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { Box, Button, HStack, Input, Stack, Text } from "@chakra-ui/react";
import { useEvents } from "../contexts/EventsContext";
import { toaster } from "../components/ui/toaster";

export const Navigation = () => {
  const navigate = useNavigate();
  const { categories, createEvent } = useEvents();

  const [isOpen, setIsOpen] = useState(false);

  const emptyForm = useMemo(
    () => ({
      title: "",
      description: "",
      image: "",
      startTime: "",
      endTime: "",
      categoryIds: [],
    }),
    [],
  );

  const [form, setForm] = useState(emptyForm);

  function openModal() {
    setForm(emptyForm);
    setIsOpen(true);
  }

  function closeModal() {
    setIsOpen(false);
  }

  function toggleCategory(idStr) {
    setForm((prev) => {
      const exists = prev.categoryIds.includes(idStr);
      return {
        ...prev,
        categoryIds: exists
          ? prev.categoryIds.filter((x) => x !== idStr)
          : [...prev.categoryIds, idStr],
      };
    });
  }

  async function handleCreate(e) {
    e.preventDefault();

    try {
      const payload = {
        title: form.title,
        description: form.description,
        image: form.image,
        startTime: form.startTime,
        endTime: form.endTime,
        categoryIds: form.categoryIds.map(Number),
      };

      await createEvent(payload);

      closeModal();
      toaster.create({
        title: "Event created",
        type: "success",
        duration: 2500,
      });
      navigate("/");
    } catch (err) {
      toaster.create({
        title: "Create failed",
        description: err?.message ?? "Something went wrong.",
        type: "error",
        duration: 3500,
      });
    }
  }

  return (
    <>
      <Box p={4} borderBottom="1px solid" borderColor="gray.200">
        <HStack gap={3}>
          <Button as={RouterLink} to="/" variant="ghost">
            Events
          </Button>

          <Button onClick={openModal} variant="ghost">
            Add event
          </Button>

          <Button as={RouterLink} to="/about" variant="ghost">
            About
          </Button>
        </HStack>
      </Box>

      {isOpen && (
        <Box
          position="fixed"
          inset="0"
          bg="blackAlpha.600"
          display="flex"
          alignItems="center"
          justifyContent="center"
          zIndex="9999"
          p={4}
          onClick={closeModal}
        >
          <Box
            bg="white"
            borderRadius="lg"
            w="100%"
            maxW="600px"
            p={5}
            onClick={(e) => e.stopPropagation()}
          >
            <Text fontSize="xl" fontWeight="bold" mb={4}>
              Add event
            </Text>

            <form onSubmit={handleCreate}>
              <Stack gap={3}>
                <Input
                  required
                  placeholder="Title"
                  value={form.title}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, title: e.target.value }))
                  }
                />

                <Input
                  required
                  placeholder="Description"
                  value={form.description}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, description: e.target.value }))
                  }
                />

                <Input
                  required
                  placeholder="Image URL"
                  value={form.image}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, image: e.target.value }))
                  }
                />

                <Input
                  required
                  type="datetime-local"
                  value={form.startTime}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, startTime: e.target.value }))
                  }
                />

                <Input
                  required
                  type="datetime-local"
                  value={form.endTime}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, endTime: e.target.value }))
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
                  <Button type="button" variant="outline" onClick={closeModal}>
                    Cancel
                  </Button>
                  <Button colorScheme="blue" type="submit">
                    Save
                  </Button>
                </HStack>
              </Stack>
            </form>
          </Box>
        </Box>
      )}
    </>
  );
};
