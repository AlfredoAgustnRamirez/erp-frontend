import { useState } from 'react';
import { Box, Toolbar } from '@mui/material';
import Sidebar from './Sidebar';
import Header from './Header';

const drawerWidth = 240;
const collapsedDrawerWidth = 65;

function Layout({ children, toggleTheme, darkMode }) {
  const [open, setOpen] = useState(true);

  const toggleSidebar = () => {
    setOpen(!open);
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Header 
        toggleTheme={toggleTheme} 
        darkMode={darkMode} 
        toggleSidebar={toggleSidebar}
      />
      <Sidebar open={open} toggleSidebar={toggleSidebar} />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          width: '100%', 
          marginLeft: '0px', 
          transition: 'all 0.3s ease',
          mt: '64px',
          backgroundColor: '#f5f5f5',
          minHeight: '100vh',
        }}
      >
        <Toolbar />
        {children}
      </Box>
    </Box>
  );
}

export default Layout;