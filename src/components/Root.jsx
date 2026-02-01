import { Outlet } from "react-router-dom";
import { Navigation } from "./Navigation";
import { Box } from "@chakra-ui/react";

export const Root = () => {
  return (
    <Box minH="100vh" bg="white.50">
      <Navigation />
      <Outlet />
    </Box>
  );
};
