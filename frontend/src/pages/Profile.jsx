import React, { useState, useEffect } from 'react';
import { Box, Typography, Paper, Grid, Avatar, Divider, Button, TextField, Alert, Fade } from '@mui/material';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const Profile = () => {
  const { user, setUser } = useAuth();
  const { enqueueToast } = useToast();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
  });
  const [originalData, setOriginalData] = useState({ name: '', email: '' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
      });
      setOriginalData({
        name: user.name || '',
        email: user.email || '',
      });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }
    return newErrors;
  };

  const handleSave = async () => {
    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    if (formData.name === originalData.name && formData.email === originalData.email) {
      return;
    }

    setSuccessMessage('');
    setSaving(true);
    try {
      const { authService } = await import('../services/api');
      const response = await authService.updateProfile(user.id, {
        name: formData.name.trim(),
        email: formData.email.trim(),
      });
      
      setOriginalData({ name: formData.name, email: formData.email });
      setUser({ ...user, name: response.user.name, email: response.user.email });
      setSuccessMessage('Profile updated successfully!');
      enqueueToast({ severity: 'success', message: 'Profile updated successfully!' });
    } catch (error) {
      setErrors({ general: error?.message || 'Failed to update profile' });
      enqueueToast({ severity: 'error', message: error?.message || 'Failed to update profile' });
    } finally {
      setSaving(false);
    }
  };

  const getInitials = (name) => {
    if (!name) return '?';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  const hasChanges = formData.name !== originalData.name || formData.email !== originalData.email;

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, color: '#ffffff' }}>
        User Profile
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Manage your personal information and application settings.
      </Typography>

      {successMessage && (
        <Fade in={!!successMessage}>
          <Alert severity="success" sx={{ mb: 3 }}>
            {successMessage}
          </Alert>
        </Fade>
      )}

      {errors.general && (
        <Fade in={!!errors.general}>
          <Alert severity="error" sx={{ mb: 3 }}>
            {errors.general}
          </Alert>
        </Fade>
      )}

      <Grid container spacing={4}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper sx={{ p: 4, borderRadius: 4, textAlign: 'center', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', bgcolor: 'background.paper' }}>
            <Avatar 
              sx={{ width: 120, height: 120, mx: 'auto', mb: 2, fontSize: '3rem', bgcolor: 'primary.main' }}
            >
              {getInitials(formData.name)}
            </Avatar>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>{formData.name || 'User'}</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>Member since {user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'Unknown'}</Typography>
          </Paper>
        </Grid>
        
        <Grid size={{ xs: 12, md: 8 }}>
          <Paper sx={{ p: 4, borderRadius: 4, boxShadow: '0 4px 20px rgba(0,0,0,0.05)', bgcolor: 'background.paper' }}>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>Account Details</Typography>
            <Grid container spacing={3}>
              <Grid size={12}>
                <TextField 
                  fullWidth 
                  label="Full Name" 
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  error={!!errors.name}
                  helperText={errors.name}
                  variant="outlined" 
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }} 
                />
              </Grid>
              <Grid size={12}>
                <TextField 
                  fullWidth 
                  label="Email Address" 
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  error={!!errors.email}
                  helperText={errors.email}
                  variant="outlined" 
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }} 
                />
              </Grid>
            </Grid>
            <Divider sx={{ my: 4 }} />
            <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button 
                variant="contained" 
                sx={{ px: 4, py: 1.2, borderRadius: 2, fontWeight: 700 }}
                onClick={handleSave}
                disabled={saving || !hasChanges}
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </Button>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Profile;
