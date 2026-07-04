import { Grid, Paper, Typography, Box } from '@mui/material';
import { Inventory, ShoppingCart, AttachMoney, People } from '@mui/icons-material';

const stats = [
  { title: 'Productos', value: '1,234', icon: <Inventory />, color: '#1976d2' },
  { title: 'Ventas Hoy', value: '$5,678', icon: <AttachMoney />, color: '#2e7d32' },
  { title: 'Pedidos', value: '89', icon: <ShoppingCart />, color: '#ed6c02' },
  { title: 'Clientes', value: '456', icon: <People />, color: '#9c27b0' },
];

function Dashboard() {
  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Dashboard
      </Typography>
      <Grid container spacing={3}>
        {stats.map((stat) => (
          <Grid item xs={12} sm={6} md={3} key={stat.title}>
            <Paper sx={{ p: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
              <Box sx={{ 
                backgroundColor: `${stat.color}20`, 
                borderRadius: '50%', 
                p: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: stat.color
              }}>
                {stat.icon}
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  {stat.title}
                </Typography>
                <Typography variant="h5">
                  {stat.value}
                </Typography>
              </Box>
            </Paper>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}

export default Dashboard;