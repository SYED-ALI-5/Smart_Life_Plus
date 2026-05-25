import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { useHealth } from '../context/HealthContext';
import { useToast } from '../context/ToastContext';

const History = () => {
  const {
    historyRecords: records,
    historyLoading: loading,
    historyError: error,
    ensureHistoryRecords,
  } = useHealth();
  const { enqueueToast } = useToast();
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  useEffect(() => {
    ensureHistoryRecords();
  }, [ensureHistoryRecords]);

  const filteredRecords = useMemo(() => {
    return records.filter((record) => {
      if (startDate && record.date_recorded < startDate) {
        return false;
      }
      if (endDate && record.date_recorded > endDate) {
        return false;
      }
      return true;
    });
  }, [records, startDate, endDate]);

  const paginatedRecords = useMemo(() => {
    const start = page * rowsPerPage;
    return filteredRecords.slice(start, start + rowsPerPage);
  }, [filteredRecords, page, rowsPerPage]);

  const handleChangePage = (_event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  useEffect(() => {
    setPage(0);
  }, [startDate, endDate]);

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, color: '#1a237e' }}>
        Health Records
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Your historical health data and activity logs.
      </Typography>

      <Paper sx={{ p: 2.5, mb: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
          <TextField
            label="Start Date"
            type="date"
            value={startDate}
            onChange={(event) => setStartDate(event.target.value)}
            InputLabelProps={{ shrink: true }}
            size="small"
          />
          <TextField
            label="End Date"
            type="date"
            value={endDate}
            onChange={(event) => setEndDate(event.target.value)}
            InputLabelProps={{ shrink: true }}
            size="small"
          />
          <Button
            variant="text"
            onClick={() => {
              setStartDate('');
              setEndDate('');
            }}
          >
            Clear Filters
          </Button>
          <Button
            variant="outlined"
            onClick={async () => {
              try {
                await ensureHistoryRecords({ force: true });
                enqueueToast({ severity: 'success', message: 'History refreshed.' });
              } catch (error) {
                enqueueToast({ severity: 'error', message: error?.message || 'Failed to refresh history.' });
              }
            }}
          >
            Refresh
          </Button>
        </Box>
      </Paper>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <TableContainer component={Paper} sx={{ borderRadius: 2, border: '1px solid', borderColor: 'divider', maxHeight: 520 }}>
        {loading ? (
          <Box sx={{ minHeight: 220, display: 'grid', placeItems: 'center' }}>
            <CircularProgress />
          </Box>
        ) : (
          <>
            <Table stickyHeader sx={{ minWidth: 650 }}>
              <TableHead sx={{ bgcolor: '#f8faff' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700 }}>Date</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Steps</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Sleep (hours)</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Calories</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Mood</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {paginatedRecords.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center">
                      {records.length === 0
                        ? 'No health data yet. Add your first record via Chat.'
                        : 'No records found for selected filters.'}
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedRecords.map((row) => (
                    <TableRow key={row.id} hover sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                      <TableCell component="th" scope="row">{row.date_recorded}</TableCell>
                      <TableCell>{row.steps}</TableCell>
                      <TableCell>{row.sleep}</TableCell>
                      <TableCell>{row.calories}</TableCell>
                      <TableCell>{row.mood}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
            <TablePagination
              component="div"
              count={filteredRecords.length}
              page={page}
              onPageChange={handleChangePage}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={handleChangeRowsPerPage}
              rowsPerPageOptions={[5, 10, 25, 50]}
            />
          </>
        )}
      </TableContainer>
    </Box>
  );
};

export default History;
