import React, { useState, useRef, useEffect } from 'react';
import {
  Alert,
  Box,
  Paper,
  TextField,
  Typography,
  IconButton,
  Avatar,
  Stack,
  CircularProgress,
  Container,
  Chip,
} from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import PersonIcon from '@mui/icons-material/Person';
import { useAuth } from '../context/AuthContext';
import { useHealth } from '../context/HealthContext';
import { useToast } from '../context/ToastContext';
import { chatbotService } from '../services/api';

const Chat = () => {
  const { user } = useAuth();
  const { ensureDashboardData, ensureHistoryRecords } = useHealth();
  const { enqueueToast } = useToast();
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "Hello! I'm your SmartLife+ AI assistant. How can I help you today? I can help you track health data, answer questions, or give personalized wellness recommendations.",
      sender: 'bot',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      responseType: 'normal',
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [chatError, setChatError] = useState('');
  const [missingFields, setMissingFields] = useState([]);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const createMessage = ({ text, sender, responseType = 'normal', metadata = null }) => ({
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    text,
    sender,
    responseType,
    metadata,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  });

  const handleSend = async () => {
    const trimmedInput = inputValue.trim();
    if (!trimmedInput || isTyping) return;

    if (!user?.id) {
      setChatError('User not found. Please login again.');
      return;
    }

    setChatError('');
    const userMessage = createMessage({ text: trimmedInput, sender: 'user' });
    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    try {
      const botPayload = await chatbotService.sendMessage({
        userId: user.id,
        message: trimmedInput,
      });
      const botMessage = createMessage({
        text: botPayload.response || 'No response received from assistant.',
        sender: 'bot',
        responseType: botPayload.type || 'normal',
        metadata: botPayload,
      });
      setMessages((prev) => [...prev, botMessage]);

      if (botPayload.type === 'data_collection' && Array.isArray(botPayload.missingFields)) {
        setMissingFields(botPayload.missingFields);
      } else {
        setMissingFields([]);
      }

      if (botPayload.type === 'data_collection' && botPayload.status === 'complete') {
        await Promise.all([
          ensureDashboardData({ force: true }),
          ensureHistoryRecords({ force: true }),
        ]);
        enqueueToast({ severity: 'success', message: 'Health data saved. Dashboard updated.' });
      }
    } catch (error) {
      setChatError(error?.message || 'Failed to send message. Please try again.');
      setMissingFields([]);
      enqueueToast({ severity: 'error', message: error?.message || 'Failed to send message.' });
      const fallbackMessage = createMessage({
        text: 'Sorry, I could not process that message right now.',
        sender: 'bot',
        responseType: 'normal',
      });
      setMessages((prev) => [...prev, fallbackMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <Container maxWidth="md" sx={{ height: 'calc(100vh - 140px)', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ mb: 2 }}>
        <Chip label="AI COACH TERMINAL" sx={{ mb: 1.5, borderRadius: 1, bgcolor: 'rgba(255,94,26,0.12)', color: 'primary.main', border: '1px solid', borderColor: 'primary.main' }} />
        <Typography variant="h4" sx={{ fontWeight: 800, textTransform: 'uppercase' }}>
          AI Assistant
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Ask about sleep, meals, workouts, and your daily health trends.
        </Typography>
        {missingFields.length > 0 && (
          <Stack direction="row" spacing={1} sx={{ mt: 1.25, flexWrap: 'wrap' }}>
            <Chip
              size="small"
              label="Data Collection In Progress"
              sx={{
                borderRadius: 1,
                bgcolor: 'rgba(255,94,26,0.18)',
                color: 'primary.main',
                border: '1px solid',
                borderColor: 'primary.main',
              }}
            />
            {missingFields.map((fieldName) => (
              <Chip
                key={fieldName}
                size="small"
                label={`missing: ${fieldName}`}
                sx={{ borderRadius: 1 }}
              />
            ))}
          </Stack>
        )}
      </Box>

      {chatError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {chatError}
        </Alert>
      )}

      <Paper
        elevation={0}
        sx={{
          flexGrow: 1,
          mb: 2,
          p: 3,
          overflowY: 'auto',
          borderRadius: 2,
          bgcolor: 'background.paper',
          border: '1px solid',
          borderColor: 'divider',
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
          '&::-webkit-scrollbar': { width: '6px' },
          '&::-webkit-scrollbar-thumb': { bgcolor: 'rgba(255,255,255,0.15)', borderRadius: '10px' },
        }}
      >
        {messages.map((msg) => (
          <Box
            key={msg.id}
            sx={{
              display: 'flex',
              flexDirection: msg.sender === 'user' ? 'row-reverse' : 'row',
              alignItems: 'flex-start',
              gap: 1.5,
              maxWidth: '100%',
            }}
          >
            <Avatar
              sx={{
                bgcolor: msg.sender === 'user' ? 'primary.main' : 'secondary.main',
                width: 36,
                height: 36,
              }}
            >
              {msg.sender === 'user' ? <PersonIcon /> : <SmartToyIcon />}
            </Avatar>
            <Box sx={{ maxWidth: '75%' }}>
              <Paper
                elevation={0}
                sx={{
                  p: 2,
                  borderRadius: msg.sender === 'user' ? '20px 4px 20px 20px' : '4px 20px 20px 20px',
                  bgcolor: msg.sender === 'user' ? 'primary.main' : '#161616',
                  color: 'text.primary',
                  border: '1px solid',
                  borderColor: msg.sender === 'user' ? 'primary.main' : 'divider',
                }}
              >
                <Typography variant="body1" sx={{ lineHeight: 1.5 }}>
                  {msg.text}
                </Typography>
                {msg.sender === 'bot' && msg.responseType && (
                  <Chip
                    size="small"
                    label={msg.responseType}
                    sx={{
                      mt: 1.25,
                      borderRadius: 1,
                      bgcolor: 'rgba(255,255,255,0.08)',
                      color: 'text.secondary',
                      textTransform: 'uppercase',
                      fontSize: '0.65rem',
                    }}
                  />
                )}
              </Paper>
              <Typography variant="caption" sx={{ mt: 0.5, display: 'block', opacity: 0.6, textAlign: msg.sender === 'user' ? 'right' : 'left' }}>
                {msg.timestamp}
              </Typography>
            </Box>
          </Box>
        ))}
        
        {isTyping && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Avatar sx={{ bgcolor: 'secondary.main', width: 36, height: 36 }}>
              <SmartToyIcon />
            </Avatar>
            <Box sx={{ bgcolor: '#161616', py: 1, px: 2, borderRadius: '4px 20px 20px 20px', display: 'flex', alignItems: 'center', border: '1px solid', borderColor: 'divider' }}>
              <CircularProgress size={20} thickness={5} sx={{ color: 'secondary.main' }} />
              <Typography variant="body2" sx={{ ml: 1.5, fontWeight: 500, color: 'text.secondary' }}>AI is thinking...</Typography>
            </Box>
          </Box>
        )}
        <div ref={messagesEndRef} />
      </Paper>

      <Box
        component="form"
        onSubmit={(e) => { e.preventDefault(); handleSend(); }}
        sx={{
          display: 'flex',
          gap: 1,
          p: 1.5,
          bgcolor: 'background.paper',
          borderRadius: 2,
          border: '1px solid',
          borderColor: 'divider',
          boxShadow: '0 10px 20px rgba(0,0,0,0.2)',
        }}
      >
        <TextField
          fullWidth
          placeholder={
            missingFields.length > 0
              ? `Provide: ${missingFields.join(', ')}`
              : 'Type your health question...'
          }
          variant="standard"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          InputProps={{
            disableUnderline: true,
            sx: { px: 2, py: 0.5 }
          }}
        />
        <IconButton
          onClick={handleSend}
          disabled={!inputValue.trim() || isTyping}
          sx={{
            bgcolor: 'primary.main',
            color: 'white',
            '&:hover': { bgcolor: 'primary.dark' },
            '&.Mui-disabled': { bgcolor: 'rgba(0,0,0,0.1)', color: 'white' }
          }}
        >
          <SendIcon />
        </IconButton>
      </Box>
    </Container>
  );
};

export default Chat;
