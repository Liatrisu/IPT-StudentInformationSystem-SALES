import { Link } from "react-router-dom";

import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Typography,
  Box,
  Toolbar
} from "@mui/material";

const drawerWidth = 220;

function Sidebar() {
  const menuItems = [
    { text: "Home", path: "/" },
    { text: "Students", path: "/add-student" },
    { text: "Car", path: "/car" },
    { text: "Users", path: "/users" }
  ];

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        "& .MuiDrawer-paper": {
          width: drawerWidth,
          backgroundColor: "#2c3e50",
          color: "white",
          padding: "30px 20px",
          boxSizing: "border-box"
        }
      }}
    >
      <Toolbar sx={{ justifyContent: "center", mb: 4 }}>
        <Typography
          variant="h6"
          sx={{
            fontSize: "24px",
            fontWeight: "bold"
          }}
        >
          DASHBOARD
        </Typography>
      </Toolbar>

      <Box>
        <List>

          {menuItems.map((item) => (
            <ListItem key={item.text} disablePadding sx={{ mb: 2 }}>

              <ListItemButton
                component={Link}
                to={item.path}
                sx={{
                  color: "white",
                  "&:hover": {
                    color: "#1abc9c",
                    backgroundColor: "transparent"
                  }
                }}
              >
                <ListItemText
                  primary={item.text}
                  primaryTypographyProps={{ fontSize: 16 }}
                />

              </ListItemButton>

            </ListItem>
          ))}

        </List>
      </Box>
    </Drawer>
  );
}

export default Sidebar;