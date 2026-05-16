import { List, ListItem, ListItemText, ListItemIcon } from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";

const DefaultMenu = () => {
  const defaultItems = ["Home", "Reports", "Analytics"];

  return (
    <List>
      {defaultItems.map((item) => (
        <ListItem button key={item} onClick={() => console.log(`Navigate to ${item}`)}>
          <ListItemIcon>
            <MenuIcon />
          </ListItemIcon>
          <ListItemText primary={item} />
        </ListItem>
      ))}
    </List>
  );
};

export default DefaultMenu;
