import { useState, useEffect } from 'react';
import {
  Box, Typography, Paper, Button, Dialog, DialogTitle, DialogContent,
  TextField, Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, IconButton, Snackbar, Alert, Select, MenuItem, FormControl,
  InputLabel, Chip, Grid, Card, CardContent
} from '@mui/material';
import { Add, Delete, ShoppingCart, Receipt } from '@mui/icons-material';
import api from '../services/api';

function Sales() {
  const [orders, setOrders] = useState([]);
  const [clients, setClients] = useState([]);
  const [products, setProducts] = useState([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  // Estado del formulario de venta
  const [saleForm, setSaleForm] = useState({
    clientId: '',
    items: [{ productId: '', quantity: 1 }]
  });

  // Cargar datos iniciales
  useEffect(() => {
    fetchOrders();
    fetchClients();
    fetchProducts();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await api.get('/orders');
      setOrders(res.data);
    } catch (error) {
      showSnackbar('Error al cargar ventas', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchClients = async () => {
    try {
      const res = await api.get('/clients');
      setClients(res.data);
    } catch (error) {
      showSnackbar('Error al cargar clientes', 'error');
    }
  };

  const fetchProducts = async () => {
    try {
      const res = await api.get('/products');
      setProducts(res.data);
    } catch (error) {
      showSnackbar('Error al cargar productos', 'error');
    }
  };

  const handleSubmit = async () => {
    // Validaciones
    if (!saleForm.clientId) {
      showSnackbar('Selecciona un cliente', 'error');
      return;
    }

    const hasEmptyProduct = saleForm.items.some(item => !item.productId);
    if (hasEmptyProduct) {
      showSnackbar('Todos los productos deben tener un valor', 'error');
      return;
    }

    try {
      await api.post('/orders', {
        clientId: saleForm.clientId,
        items: saleForm.items.map(item => ({
          productId: item.productId,
          quantity: parseInt(item.quantity) || 1
        }))
      });
      showSnackbar('Venta creada exitosamente', 'success');
      setOpen(false);
      resetForm();
      fetchOrders();
    } catch (error) {
      showSnackbar(error.response?.data?.error || 'Error al crear venta', 'error');
    }
  };

  const handleCancelOrder = async (orderId) => {
    if (window.confirm('¿Cancelar esta venta? Se restaurará el stock')) {
      try {
        await api.put(`/orders/${orderId}/cancel`);
        showSnackbar('Venta cancelada', 'info');
        fetchOrders();
      } catch (error) {
        showSnackbar(error.response?.data?.error || 'Error al cancelar', 'error');
      }
    }
  };

  const resetForm = () => {
    setSaleForm({ clientId: '', items: [{ productId: '', quantity: 1 }] });
  };

  const showSnackbar = (message, severity) => {
    setSnackbar({ open: true, message, severity });
  };

  const addItem = () => {
    setSaleForm({
      ...saleForm,
      items: [...saleForm.items, { productId: '', quantity: 1 }]
    });
  };

  const removeItem = (index) => {
    if (saleForm.items.length === 1) {
      showSnackbar('Debe haber al menos un producto', 'warning');
      return;
    }
    const newItems = saleForm.items.filter((_, i) => i !== index);
    setSaleForm({ ...saleForm, items: newItems });
  };

  const updateItem = (index, field, value) => {
    const newItems = [...saleForm.items];
    newItems[index][field] = value;
    setSaleForm({ ...saleForm, items: newItems });
  };

  // Calcular total del formulario
  const calculateTotal = () => {
    let total = 0;
    for (const item of saleForm.items) {
      const product = products.find(p => p.id === item.productId);
      if (product) {
        total += product.price * (parseInt(item.quantity) || 1);
      }
    }
    return total.toFixed(2);
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h4">Ventas</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => setOpen(true)}>
          Nueva Venta
        </Button>
      </Box>

      {/* Lista de ventas */}
      <Grid container spacing={3}>
        {orders.map((order) => (
          <Grid item xs={12} md={6} lg={4} key={order.id}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <Box>
                    <Typography variant="h6">
                      {order.client.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {new Date(order.orderDate).toLocaleString()}
                    </Typography>
                  </Box>
                  <Chip 
                    label={order.status} 
                    color={order.status === 'PAID' ? 'success' : 'error'}
                    size="small"
                  />
                </Box>
                <Typography variant="h5" sx={{ mt: 2, color: 'primary.main' }}>
                  ${order.total.toFixed(2)}
                </Typography>
                <Box sx={{ mt: 1, display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                  {order.details.map((detail, idx) => (
                    <Chip 
                      key={idx}
                      label={`${detail.product.name} x${detail.quantity}`}
                      size="small"
                      variant="outlined"
                    />
                  ))}
                </Box>
                {order.status === 'PAID' && (
                  <Button 
                    size="small" 
                    color="error" 
                    onClick={() => handleCancelOrder(order.id)}
                    sx={{ mt: 2 }}
                  >
                    Cancelar Venta
                  </Button>
                )}
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Diálogo para nueva venta */}
      <Dialog open={open} onClose={() => { setOpen(false); resetForm(); }} maxWidth="md" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>Nueva Venta</span>
            <Typography variant="h6" color="primary">
              Total: ${calculateTotal()}
            </Typography>
          </Box>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, mt: 1 }}>
            {/* Seleccionar Cliente */}
            <FormControl fullWidth>
              <InputLabel>Cliente *</InputLabel>
              <Select
                value={saleForm.clientId}
                onChange={(e) => setSaleForm({ ...saleForm, clientId: e.target.value })}
                label="Cliente *"
              >
                {clients.map((client) => (
                  <MenuItem key={client.id} value={client.id}>
                    {client.name} - {client.email}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* Items de la venta */}
            <Typography variant="subtitle1">Productos</Typography>
            {saleForm.items.map((item, index) => (
              <Box key={index} sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                <FormControl sx={{ flex: 2 }}>
                  <InputLabel>Producto *</InputLabel>
                  <Select
                    value={item.productId}
                    onChange={(e) => updateItem(index, 'productId', e.target.value)}
                    label="Producto *"
                  >
                    {products.map((product) => (
                      <MenuItem key={product.id} value={product.id}>
                        {product.name} (Stock: {product.stock}) - ${product.price}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <TextField
                  label="Cantidad"
                  type="number"
                  value={item.quantity}
                  onChange={(e) => updateItem(index, 'quantity', e.target.value)}
                  sx={{ flex: 1 }}
                  inputProps={{ min: 1 }}
                />
                <IconButton color="error" onClick={() => removeItem(index)}>
                  <Delete />
                </IconButton>
              </Box>
            ))}
            <Button startIcon={<Add />} onClick={addItem}>
              Agregar Producto
            </Button>

            <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end', mt: 2 }}>
              <Button onClick={() => { setOpen(false); resetForm(); }}>Cancelar</Button>
              <Button variant="contained" startIcon={<Receipt />} onClick={handleSubmit}>
                Crear Venta
              </Button>
            </Box>
          </Box>
        </DialogContent>
      </Dialog>

      <Snackbar open={snackbar.open} autoHideDuration={3000} onClose={() => setSnackbar({ ...snackbar, open: false })}>
        <Alert severity={snackbar.severity}>{snackbar.message}</Alert>
      </Snackbar>
    </Box>
  );
}

export default Sales;