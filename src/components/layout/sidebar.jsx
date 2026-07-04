import { 
  Drawer, List, ListItem, ListItemIcon, ListItemText, 
  Toolbar, Box, IconButton, Divider 
} from '@mui/material';
import { 
  Dashboard, Inventory, Receipt, People, Settings, 
  ChevronLeft, ChevronRight 
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

const drawerWidth = 240;
const collapsedDrawerWidth = 65;

const menuItems = [
  { text: 'Dashboard', icon: <Dashboard />, path: '/' },
  { text: 'Productos', icon: <Inventory />, path: '/products' },
  { text: 'Ventas', icon: <Receipt />, path: '/sales' },
  { text: 'Clientes', icon: <People />, path: '/clients' },
  { text: 'Configuración', icon: <Settings />, path: '/settings' },
];

function Sidebar({ open, toggleSidebar }) {
  const navigate = useNavigate();

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: open ? drawerWidth : collapsedDrawerWidth,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: open ? drawerWidth : collapsedDrawerWidth,
          boxSizing: 'border-box',
          backgroundColor: '#1a2035',
          color: 'white',
          transition: 'width 0.3s ease',
          overflowX: 'hidden',
          borderRight: '1px solid rgba(255,255,255,0.1)',
        },
      }}
    >
      {/* Header del sidebar con el botón de toggle */}
      <Toolbar sx={{ 
        display: 'flex', 
        justifyContent: 'space-between',
        alignItems: 'center',
        px: open ? 2 : 0,
        minHeight: '64px !important',
      }}>
        {open && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Inventory sx={{ color: '#1976d2' }} />
            <span style={{ fontWeight: 'bold', fontSize: '1.2rem' }}>Mi ERP</span>
          </Box>
        )}
        <IconButton 
          onClick={toggleSidebar} 
          sx={{ 
            color: 'white',
            ml: open ? 'auto' : '0',
            mx: 'auto'
          }}
        >
          {open ? <ChevronLeft /> : <ChevronRight />}
        </IconButton>
      </Toolbar>

      <Divider sx={{ backgroundColor: 'rgba(255,255,255,0.1)' }} />

      {/* Menú de navegación */}
      <List sx={{ mt: 1 }}>
        {menuItems.map((item) => (
          <ListItem
            key={item.text}
            onClick={() => navigate(item.path)}
            sx={{
              '&:hover': {
                backgroundColor: 'rgba(255,255,255,0.1)',
              },
              cursor: 'pointer',
              borderRadius: '8px',
              margin: '4px 8px',
              justifyContent: open ? 'initial' : 'center',
              px: open ? 2 : 1.5,
              py: 1.5,
            }}
          >
            <ListItemIcon 
              sx={{ 
                color: 'white', 
                minWidth: 0,
                mr: open ? 2 : 0,
                justifyContent: 'center',
              }}
            >
              {item.icon}
            </ListItemIcon>
            {open && <ListItemText primary={item.text} />}
          </ListItem>
        ))}
      </List>
    </Drawer>
  );
}

export default Sidebar;