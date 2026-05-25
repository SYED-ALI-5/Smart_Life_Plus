import React, { useEffect, useMemo, useState } from 'react';
import Grid from '@mui/material/Grid';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  IconButton,
  ToggleButton,
  ToggleButtonGroup,
  Paper,
  Stack,
  Avatar,
  Tooltip,
  Typography,
} from '@mui/material';
import DirectionsRunIcon from '@mui/icons-material/DirectionsRun';
import HotelIcon from '@mui/icons-material/Hotel';
import LocalFireDepartmentIcon from '@mui/icons-material/LocalFireDepartment';
import SentimentSatisfiedAltIcon from '@mui/icons-material/SentimentSatisfiedAlt';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  Legend,
} from 'recharts';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useHealth } from '../context/HealthContext';
import { useToast } from '../context/ToastContext';


const MOOD_LABELS = {
  1: { label: 'Very Low', emoji: '😞' },
  2: { label: 'Low', emoji: '😔' },
  3: { label: 'Neutral', emoji: '😐' },
  4: { label: 'Good', emoji: '🙂' },
  5: { label: 'Excellent', emoji: '😄' },
};

const getMoodDisplay = (moodValue) => {
  if (!moodValue) return '-';
  const mood = Math.round(moodValue);
  return MOOD_LABELS[mood]?.emoji || MOOD_LABELS[3].emoji;
};

const SummaryCard = ({ title, value, unit, icon, color }) => (
  <Card sx={{ height: '100%', position: 'relative', overflow: 'hidden', borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
    <Box
      sx={{
        position: 'absolute',
        top: -10,
        right: -10,
        width: 80,
        height: 80,
        bgcolor: `${color}10`,
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {React.cloneElement(icon, { sx: { fontSize: 40, color: color, opacity: 0.2 } })}
    </Box>
    <CardContent>
      <Stack direction="row" spacing={2} alignItems="center" mb={2}>
        <Avatar sx={{ bgcolor: `${color}20`, color: color }}>
          {icon}
        </Avatar>
        <Typography variant="h6" color="text.secondary" sx={{ fontWeight: 600 }}>
          {title}
        </Typography>
      </Stack>
      <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
        <Typography variant="h4" sx={{ fontWeight: 800 }}>
          {value}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
          {unit}
        </Typography>
      </Box>
    </CardContent>
  </Card>
);

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { enqueueToast } = useToast();
  const {
    dashboardData,
    latestHealth,
    ensureDashboardData,
    dashboardLoading,
    dashboardError,
    generatePrediction,
  } = useHealth();
  const [timeFilter, setTimeFilter] = useState('weekly');
  const [predictionLoading, setPredictionLoading] = useState(false);
  const [predictionError, setPredictionError] = useState('');
  const [predictionSuccess, setPredictionSuccess] = useState('');

  useEffect(() => {
    ensureDashboardData();
  }, []);

  const chartData = useMemo(() => {
    const timeSeriesMap = new Map();

    dashboardData.health.forEach((row) => {
      timeSeriesMap.set(row.date_recorded, {
        day: row.date_recorded,
        steps: row.steps,
        sleep: row.sleep,
        calories: row.calories,
        mood: row.mood,
      });
    });

    dashboardData.predictions.forEach((prediction) => {
      const existingRow = timeSeriesMap.get(prediction.prediction_date) || {
        day: prediction.prediction_date,
      };
      existingRow[`predicted_${prediction.metric_type}`] = prediction.predicted_value;
      timeSeriesMap.set(prediction.prediction_date, existingRow);
    });

    const sortedRows = [...timeSeriesMap.values()].sort((a, b) => a.day.localeCompare(b.day));
    if (timeFilter === 'daily') {
      return sortedRows.slice(-7);
    }
    if (timeFilter === 'weekly') {
      return sortedRows.slice(-30);
    }
    return sortedRows;
  }, [dashboardData.health, dashboardData.predictions, timeFilter]);

  const handleTimeFilter = (event, newFilter) => {
    if (newFilter !== null) {
      setTimeFilter(newFilter);
    }
  };

  const handleGeneratePrediction = async () => {
    if (!user?.id || predictionLoading) return;
    setPredictionLoading(true);
    setPredictionError('');
    setPredictionSuccess('');

    try {
      const result = await generatePrediction({ metricType: 'steps', clearOldPredictions: true });
      setPredictionSuccess(result.message || 'Prediction generated successfully.');
      enqueueToast({ severity: 'success', message: result.message || 'Prediction generated successfully.' });
    } catch (requestError) {
      setPredictionError(requestError?.message || 'Failed to generate prediction.');
      enqueueToast({ severity: 'error', message: requestError?.message || 'Failed to generate prediction.' });
    } finally {
      setPredictionLoading(false);
    }
  };

  if (dashboardLoading) {
    return (
      <Box sx={{ minHeight: 420, display: 'grid', placeItems: 'center' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Paper sx={{ p: 3, mb: 3, borderRadius: 2, border: '1px solid', borderColor: 'divider', background: 'linear-gradient(160deg, #141414 0%, #181818 100%)' }}>
        <Typography sx={{ fontFamily: 'IBM Plex Mono, monospace', color: 'primary.main', fontSize: 12, mb: 1 }}>
          SMARTLIFE WELLNESS GRID
        </Typography>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, textTransform: 'uppercase' }}>
            Health Dashboard
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Welcome back, {user?.name || 'User'}! Here is your latest health summary.
          </Typography>
        </Box>
        <ToggleButtonGroup
          value={timeFilter}
          exclusive
          onChange={handleTimeFilter}
          aria-label="time filter"
          size="small"
          sx={{ bgcolor: 'background.default', borderRadius: 1, border: '1px solid', borderColor: 'divider' }}
        >
          <ToggleButton value="daily" sx={{ px: 2, fontWeight: 600 }}>Daily</ToggleButton>
          <ToggleButton value="weekly" sx={{ px: 2, fontWeight: 600 }}>Weekly</ToggleButton>
          <ToggleButton value="monthly" sx={{ px: 2, fontWeight: 600 }}>Monthly</ToggleButton>
        </ToggleButtonGroup>
        </Box>
      </Paper>

      {dashboardError && (
        <Alert
          severity="error"
          sx={{ mb: 3 }}
        >
          {dashboardError}
        </Alert>
      )}

      <Grid container spacing={3} mb={4}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <SummaryCard
            title="Steps"
            value={latestHealth?.steps?.toLocaleString?.() ?? '-'}
            unit="steps"
            icon={<DirectionsRunIcon />}
            color="#1976d2"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <SummaryCard
            title="Sleep"
            value={latestHealth?.sleep ?? '-'}
            unit="hours"
            icon={<HotelIcon />}
            color="#9c27b0"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <SummaryCard
            title="Calories"
            value={latestHealth?.calories?.toLocaleString?.() ?? '-'}
            unit="kcal"
            icon={<LocalFireDepartmentIcon />}
            color="#ed6c02"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <SummaryCard
            title="Mood"
            value={getMoodDisplay(latestHealth?.mood)}
            unit={MOOD_LABELS[Math.round(latestHealth?.mood)]?.label || ''}
            icon={<SentimentSatisfiedAltIcon />}
            color="#2e7d32"
          />
        </Grid>
      </Grid>

      {dashboardData.health.length === 0 && (
        <Paper sx={{ p: 3, mb: 3, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
          <Typography variant="h6" sx={{ fontWeight: 800, mb: 1 }}>
            No health data yet
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Start by chatting with the assistant and logging your steps, sleep, calories, and mood.
          </Typography>
          <Button variant="contained" onClick={() => navigate('/chat')} sx={{ borderRadius: 1 }}>
            Go to Chat
          </Button>
        </Paper>
      )}

      {dashboardData.health.length > 0 && (
        <Grid size={{ xs: 12, lg: 8 }} sx={{ minWidth: 0 }}>
          <Paper sx={{ p: 3, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                Activity & Trends
              </Typography>
              <Tooltip title="Solid lines represent actual data. Dashed lines represent AI-powered future predictions.">
                <IconButton size="small">
                  <InfoOutlinedIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>
            <Box sx={{ height: 350, width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorSteps" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#1976d2" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#1976d2" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#2a2a2a" />
                  <XAxis 
                    dataKey="day"
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#8f8f8f', fontSize: 12 }} 
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#8f8f8f', fontSize: 12 }} 
                  />
                  <RechartsTooltip 
                    contentStyle={{ borderRadius: '8px', border: '1px solid #333', background: '#111', boxShadow: '0 4px 12px rgba(0,0,0,0.3)' }}
                  />
                  <Legend verticalAlign="top" height={36}/>
                  <Area 
                    type="monotone" 
                    dataKey="steps" 
                    stroke="#ff5e1a" 
                    strokeWidth={3}
                    fillOpacity={1} 
                    fill="url(#colorSteps)"
                    name="Steps"
                  />
                  <Line
                    type="monotone"
                    dataKey="predicted_steps"
                    stroke="#ff5e1a"
                    strokeWidth={2}
                    strokeDasharray="6 6"
                    dot={false}
                    name="Predicted Steps"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="calories" 
                    stroke="#2563eb" 
                    strokeWidth={3} 
                    dot={false}
                    name="Calories"
                  />
                  <Line
                    type="monotone"
                    dataKey="predicted_calories"
                    stroke="#2563eb"
                    strokeWidth={2}
                    strokeDasharray="6 6"
                    dot={false}
                    name="Predicted Calories"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>
        )}

        {dashboardData.health.length > 0 && (
          <Grid size={{ xs: 12, md: 6 }} sx={{ minWidth: 0 }}>
            <Paper sx={{ p: 3, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>Sleep Patterns</Typography>
            <Box sx={{ height: 200 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#2a2a2a" />
                  <XAxis dataKey="day" hide />
                  <YAxis hide domain={['dataMin - 1', 'dataMax + 1']} />
                  <RechartsTooltip />
                  <Line 
                    type="stepAfter" 
                    dataKey="sleep" 
                    stroke="#9c27b0" 
                    strokeWidth={3} 
                    dot={{ r: 4, fill: '#9c27b0' }}
                    activeDot={{ r: 6 }}
                  />
                  <Line
                    type="stepAfter"
                    dataKey="predicted_sleep"
                    stroke="#9c27b0"
                    strokeWidth={2}
                    strokeDasharray="6 6"
                    dot={false}
                    name="Predicted Sleep"
                  />
                </LineChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>
        )}

        {dashboardData.health.length > 0 && (
          <Grid size={{ xs: 12, md: 6 }} sx={{ minWidth: 0 }}>
            <Paper sx={{ p: 3, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>Mood Tracker</Typography>
              <Box sx={{ height: 200 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#2a2a2a" />
                  <XAxis dataKey="day" hide />
                  <YAxis hide domain={[0, 5]} />
                  <RechartsTooltip />
                  <Line 
                    type="monotone" 
                    dataKey="mood" 
                    stroke="#2e7d32" 
                    strokeWidth={3} 
                    dot={{ r: 4, fill: '#2e7d32' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="predicted_mood"
                    stroke="#2e7d32"
                    strokeWidth={2}
                    strokeDasharray="6 6"
                    dot={false}
                    name="Predicted Mood"
                  />
                </LineChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>
        )}
      
    </Box>
  );
};

export default Dashboard;
