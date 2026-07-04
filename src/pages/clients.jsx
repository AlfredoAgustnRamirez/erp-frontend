import { useState, useEffect } from 'react';
import {
  Box, Typography, Paper, Button, Dialog, DialogTitle, DialogContent,
  TextField, Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, IconButton, Snackbar, Alert, Chip, Grid, Card, CardContent,
  InputAdornment, Tooltip, Avatar, Divider, Stack, Pagination
} from '@mui/material';
import {
  Add, Edit, Delete, Search, Clear, Business, Email, Phone,
  LocationOn, Badge, Person, Refresh
} from '@mui/icons-material';
import api from '../services/api';

function Clients() {
  const [clients, setClients] = useState([]);
  const [filteredClients, setFilteredClients] = useState([]);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ 
    name: '', 
    email: '', 
    phone: '', 
    address: '', 
    taxId: '' 
  });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  // Paginación
  const [page, setPage] = useState(1);
  const clientsPerPage = 5;
  const totalPages = Math.ceil(filteredClients.length / clientsPerPage);

  useEffect(() => {
    fetchClients();
  }, []);

  useEffect(() => {
    // Filtrar clientes por búsqueda
    const filtered = clients.filter(client => 
      client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (client.taxId && client.taxId.toLowerCase().includes(searchTerm.toLowerCase()))
    );
    setFilteredClients(filtered);
    setPage(1);
  }, [searchTerm, clients]);

  const fetchClients = async () => {
    setLoading(true);
    try {
      const res = await api.get('/clients');
      setClients(res.data);
      setFilteredClients(res.data);
      if (res.data.length === 0) {
        showSnackbar('No hay clientes. ¡Crea el primero!', 'info');
      }
    } catch (error) {
      showSnackbar('Error al cargar clientes', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    // Validaciones
    if (!form.name.trim()) {
      showSnackbar('El nombre es obligatorio', 'error');
      return;
    }
    if (!form.email.trim()) {
      showSnackbar('El email es obligatorio', 'error');
      return;
    }

    try {
      if (editingId) {
        await api.put(`/clients/${editingId}`, form);
        showSnackbar('Cliente actualizado exitosamente', 'success');
      } else {
        await api.post('/clients', form);
        showSnackbar('Cliente creado exitosamente', 'success');
      }
      setOpen(false);
      resetForm();
      fetchClients();
    } catch (error) {
      const msg = error.response?.data?.error || 'Error al guardar el cliente';
      showSnackbar(msg, 'error');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Estás seguro de desactivar este cliente? Los datos se mantendrán en la base de datos.')) {
      try {
        await api.delete(`/clients/${id}`);
        showSnackbar('Cliente desactivado correctamente', 'info');
        fetchClients();
      } catch (error) {
        showSnackbar('Error al desactivar el cliente', 'error');
      }
    }
  };

  const resetForm = () => {
    setForm({ name: '', email: '', phone: '', address: '', taxId: '' });
    setEditingId(null);
  };

  const showSnackbar = (message, severity) => {
    setSnackbar({ open: true, message, severity });
  };

  const handleEdit = (client) => {
    setEditingId(client.id);
    setForm(client);
    setOpen(true);
  };

  const handleCloseDialog = () => {
    setOpen(false);
    resetForm();
  };

  const getInitials = (name) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  // Obtener clientes de la página actual
  const getCurrentPageClients = () => {
    const startIndex = (page - 1) * clientsPerPage;
    const endIndex = startIndex + clientsPerPage;
    return filteredClients.slice(startIndex, endIndex);
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">
          Clientes
          <Chip 
            label={`${filteredClients.length} registros`}
            size="small"
            sx={{ ml: 2, backgroundColor: '#e3f2fd', color: '#1976d2' }}
          />
        </Typography>
        <Stack direction="row" spacing={2}>
          <Button 
            variant="outlined" 
            startIcon={<Refresh />} 
            onClick={fetchClients}
            size="small"
          >
            Actualizar
          </Button>
          <Button 
            variant="contained" 
            startIcon={<Add />} 
            onClick={() => setOpen(true)}
          >
            Nuevo Cliente
          </Button>
        </Stack>
      </Box>

      {/* Buscador */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <TextField
          fullWidth
          placeholder="Buscar cliente por nombre, email o RUC..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search />
              </InputAdornment>
            ),
            endAdornment: searchTerm && (
              <InputAdornment position="end">
                <IconButton size="small" onClick={() => setSearchTerm('')}>
                  <Clear />
                </IconButton>
              </InputAdornment>
            )
          }}
        />
      </Paper>

      {/* Tabla de clientes */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead sx={{ backgroundColor: '#f5f5f5' }}>
            <TableRow>
              <TableCell>Cliente</TableCell>
              <TableCell>Contacto</TableCell>
              <TableCell>Dirección</TableCell>
              <TableCell>RUC / CUIT</TableCell>
              <TableCell align="center">Acciones</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                  <Typography color="text.secondary">Cargando clientes...</Typography>
                </TableCell>
              </TableRow>
            ) : getCurrentPageClients().length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                  <Typography color="text.secondary">
                    {searchTerm ? 'No se encontraron clientes' : 'No hay clientes registrados'}
                  </Typography>
                  {!searchTerm && (
                    <Button 
                      variant="contained" 
                      startIcon={<Add />} 
                      onClick={() => setOpen(true)}
                      sx={{ mt: 2 }}
                    >
                      Crear primer cliente
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ) : (
              getCurrentPageClients().map((client) => (
                <TableRow key={client.id} hover>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Avatar sx={{ bgcolor: '#1976d2' }}>
                        {getInitials(client.name)}
                      </Avatar>
                      <Box>
                        <Typography variant="body1" fontWeight="bold">
                          {client.name}
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                          <Email fontSize="small" sx={{ fontSize: 14, color: 'text.secondary' }} />
                          <Typography variant="caption" color="text.secondary">
                            {client.email}
                          </Typography>
                        </Box>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>
                    {client.phone && (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Phone fontSize="small" sx={{ fontSize: 14, color: 'text.secondary' }} />
                        <Typography variant="body2">{client.phone}</Typography>
                      </Box>
                    )}
                    {!client.phone && (
                      <Typography variant="caption" color="text.secondary">
                        Sin teléfono
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    {client.address && (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <LocationOn fontSize="small" sx={{ fontSize: 14, color: 'text.secondary' }} />
                        <Typography variant="body2">{client.address}</Typography>
                      </Box>
                    )}
                    {!client.address && (
                      <Typography variant="caption" color="text.secondary">
                        Sin dirección
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    {client.taxId ? (
                      <Chip 
                        label={client.taxId} 
                        size="small" 
                        variant="outlined"
                        icon={<Badge fontSize="small" />}
                      />
                    ) : (
                      <Typography variant="caption" color="text.secondary">
                        Sin RUC
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell align="center">
                    <Tooltip title="Editar">
                      <IconButton 
                        size="small" 
                        onClick={() => handleEdit(client)}
                        color="primary"
                      >
                        <Edit fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Eliminar">
                      <IconButton 
                        size="small" 
                        onClick={() => handleDelete(client.id)}
                        color="error"
                      >
                        <Delete fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
        {filteredClients.length > clientsPerPage && (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
            <Pagination 
              count={totalPages} 
              page={page} 
              onChange={(e, value) => setPage(value)}
              color="primary"
            />
          </Box>
        )}
      </TableContainer>

      {/* Dialog para crear/editar cliente */}
      <Dialog open={open} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingId ? '✏️ Editar Cliente' : '➕ Nuevo Cliente'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, mt: 1 }}>
            <TextField
              label="Nombre / Razón Social *"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              fullWidth
              required
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Person />
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              label="Email *"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              fullWidth
              required
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Email />
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              label="Teléfono"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              fullWidth
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Phone />
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              label="Dirección"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              fullWidth
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LocationOn />
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              label="RUC / CUIT"
              value={form.taxId}
              onChange={(e) => setForm({ ...form, taxId: e.target.value })}
              fullWidth
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Badge />
                  </InputAdornment>
                ),
              }}
            />
            <Divider />
            <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
              <Button onClick={handleCloseDialog}>Cancelar</Button>
              <Button variant="contained" onClick={handleSubmit}>
                {editingId ? 'Actualizar' : 'Crear'}
              </Button>
            </Box>
          </Box>
        </DialogContent>
      </Dialog>

      {/* Snackbar para notificaciones */}
      <Snackbar 
        open={snackbar.open} 
        autoHideDuration={4000} 
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert 
          severity={snackbar.severity} 
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          variant="filled"
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}

export default Clients;