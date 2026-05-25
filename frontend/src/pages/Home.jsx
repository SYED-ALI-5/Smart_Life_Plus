import React from 'react';
import Grid from '@mui/material/Grid';
import {
  Box,
  Button,
  Container,
  Typography,
  Card,
  CardContent,
  Stack,
  Chip,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import MonitorHeartIcon from '@mui/icons-material/MonitorHeart';
import TimelineIcon from '@mui/icons-material/Timeline';
import ChatBubbleIcon from '@mui/icons-material/ChatBubble';
import FitnessCenterIcon from '@mui/icons-material/FitnessCenter';

const Home = () => {
  const navigate = useNavigate();

  const features = [
    {
      title: 'Smart Tracking',
      description: 'Automatically track your vitals, steps, and sleep patterns with seamless integration.',
      icon: <MonitorHeartIcon sx={{ fontSize: 34, color: '#12b981' }} />,
    },
    {
      title: 'Health Forecasting',
      description: 'AI-driven insights that predict potential health trends and offer proactive advice.',
      icon: <TimelineIcon sx={{ fontSize: 34, color: '#2563eb' }} />,
    },
    {
      title: 'AI Chatbot',
      description: 'Your personal 24/7 health assistant for answering questions and guidance.',
      icon: <ChatBubbleIcon sx={{ fontSize: 34, color: '#ff5e1a' }} />,
    },
    {
      title: 'Fitness Plans',
      description: 'Customized workout and nutrition plans tailored to your specific goals and body type.',
      icon: <FitnessCenterIcon sx={{ fontSize: 34, color: '#a855f7' }} />,
    },
  ];

  return (
    <Box sx={{ overflowX: 'hidden', pb: 8 }}>
      <Box
        sx={{
          py: { xs: 10, md: 14 },
          position: 'relative',
          overflow: 'hidden',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: '-120px',
            right: '-80px',
            width: 300,
            height: 300,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(255,94,26,0.25) 0%, rgba(255,94,26,0) 70%)',
          },
        }}
      >
        <Container maxWidth="lg">
          <Grid container spacing={4} alignItems="center">
            <Grid size={{ xs: 12, md: 7 }}>
              <Box sx={{ textAlign: { xs: 'center', md: 'left' } }}>
                <Chip label="SYSTEM ONLINE • SMARTLIFE+" sx={{ mb: 2, borderRadius: 1, bgcolor: 'rgba(255,94,26,0.12)', color: 'primary.main', border: '1px solid', borderColor: 'primary.main' }} />
                <Typography variant="h1" component="h1" gutterBottom sx={{ fontWeight: 800, fontSize: { xs: '2.7rem', md: '4rem' }, lineHeight: 1.05, mb: 2, textTransform: 'uppercase' }}>
                  Your Health.
                  <br />
                  Your Command Center.
                </Typography>
                <Typography
                  variant="body1"
                  sx={{ mb: 4, maxWidth: '560px', mx: { xs: 'auto', md: 0 }, lineHeight: 1.75, color: 'text.secondary', fontFamily: 'IBM Plex Mono, monospace' }}
                >
                  SmartLife+ helps you monitor steps, sleep, calories, and mood with predictive insights and a modern AI coach, so you can move from guesswork to guided wellness.
                </Typography>
                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  spacing={2}
                  justifyContent={{ xs: 'center', md: 'flex-start' }}
                >
                  <Button
                    variant="contained"
                    size="large"
                    onClick={() => navigate('/register')}
                    sx={{
                      px: 4, py: 1.7, borderRadius: 1, boxShadow: '4px 4px 0 rgba(0,0,0,0.35)',
                    }}
                  >
                    Start Tracking
                  </Button>
                  <Button
                    variant="outlined"
                    size="large"
                    onClick={() => navigate('/login')}
                    sx={{ px: 4, py: 1.7, borderRadius: 1, borderWidth: 1, borderColor: 'divider', '&:hover': { borderWidth: 1, borderColor: 'primary.main' } }}
                  >
                    Open Dashboard
                  </Button>
                </Stack>
              </Box>
            </Grid>
            <Grid size={{ xs: 12, md: 5 }}>
              <Box
                sx={{
                  p: 3,
                  borderRadius: 2,
                  bgcolor: 'background.paper',
                  border: '1px solid',
                  borderColor: 'divider',
                  boxShadow: '0 25px 45px rgba(0,0,0,0.3)',
                }}
              >
                <Typography sx={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 13, color: 'text.secondary', mb: 2 }}>
                  LIVE WELLNESS SNAPSHOT
                </Typography>
                <Grid container spacing={1.5}>
                  <Grid size={6}><Card sx={{ borderRadius: 1 }}><CardContent><Typography color="text.secondary">Heart</Typography><Typography variant="h5">72 bpm</Typography></CardContent></Card></Grid>
                  <Grid size={6}><Card sx={{ borderRadius: 1 }}><CardContent><Typography color="text.secondary">Sleep</Typography><Typography variant="h5">7.8 h</Typography></CardContent></Card></Grid>
                  <Grid size={6}><Card sx={{ borderRadius: 1 }}><CardContent><Typography color="text.secondary">Steps</Typography><Typography variant="h5">8,945</Typography></CardContent></Card></Grid>
                  <Grid size={6}><Card sx={{ borderRadius: 1 }}><CardContent><Typography color="text.secondary">Mood</Typography><Typography variant="h5">4.5 / 5</Typography></CardContent></Card></Grid>
                </Grid>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: 9 }}>
        <Box sx={{ textAlign: 'center', mb: 8 }}>
          <Typography variant="h3" component="h2" sx={{ fontWeight: 700, mb: 2 }}>
            Wellness Pipeline
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ maxWidth: '700px', mx: 'auto', fontFamily: 'IBM Plex Mono, monospace' }}>
            Inspired by StructIQ visual language, redesigned for personal health tracking.
          </Typography>
        </Box>

        <Grid container spacing={4}>
          {features.map((feature, index) => (
            <Grid size={{ xs: 12, sm: 6, md: 3 }} key={index}>
              <Card
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: 2,
                  transition: 'transform 0.3s ease, border-color 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-6px)',
                    borderColor: 'primary.main',
                  },
                  p: 2
                }}
              >
                <CardContent sx={{ textAlign: 'center' }}>
                  <Box sx={{ mb: 3, display: 'flex', justifyContent: 'center' }}>
                    {feature.icon}
                  </Box>
                  <Typography variant="h6" component="h3" sx={{ fontWeight: 700, mb: 2 }}>
                    {feature.title}
                  </Typography>
                  <Typography color="text.secondary" sx={{ lineHeight: 1.6 }}>
                    {feature.description}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>
      
      <Box sx={{ bgcolor: 'background.paper', color: 'white', py: 7, borderTop: '1px solid', borderColor: 'divider' }}>
        <Container maxWidth="md" sx={{ textAlign: 'center' }}>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 2, textTransform: 'uppercase' }}>
            Ready To Upgrade Your Wellness Routine?
          </Typography>
          <Typography variant="body1" sx={{ mb: 4, color: 'text.secondary' }}>
            Join SmartLife+ and use predictive health insights to make better daily decisions.
          </Typography>
          <Button
            variant="contained"
            size="large"
            onClick={() => navigate('/register')}
            sx={{ px: 5, py: 1.6, borderRadius: 1, boxShadow: '4px 4px 0 rgba(0,0,0,0.35)' }}
          >
            Create Account
          </Button>
        </Container>
      </Box>
    </Box>
  );
};

export default Home;
