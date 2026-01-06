import { useState, useEffect } from 'react';
import {
    Card,
    CardContent,
    Typography,
    Switch,
    Box,
    Chip,
    Grid,
    CircularProgress,
    Paper,
    LinearProgress,
    Slider,
    TextField,
    InputAdornment,
    Button,
    IconButton,
} from '@mui/material';
import { PowerSettingsNew, FlashOn, Edit, Close } from '@mui/icons-material';
import { laserAPI } from '../services/api';
import { createSocket, NAMESPACES } from '../services/socket';

export default function LaserControlVertical({ onStateChange }) {
    const [laserOn, setLaserOn] = useState(false);
    const [telemetry, setTelemetry] = useState(null);
    const [loading, setLoading] = useState(false);
    const [laserPower, setLaserPower] = useState(5.0);
    const [isEditingPower, setIsEditingPower] = useState(false);
    const [tempPowerInput, setTempPowerInput] = useState('');
    const [showPowerControls, setShowPowerControls] = useState(false);

    useEffect(() => {
        if (onStateChange) {
            onStateChange(laserOn);
        }
    }, [laserOn, onStateChange]);

    useEffect(() => {
        const socket = createSocket(NAMESPACES.LASER_STATUS);

        socket.on('connect', () => {
            console.log('Connected to laser status socket');
        });

        socket.on('laser_status', (data) => {
            setTelemetry(data);
            const isLaserOn = data.power_state === 1;
            setLaserOn(isLaserOn);
            if (!isLaserOn) setShowPowerControls(false);
        });

        socket.on('disconnect', () => {
            console.log('Disconnected from laser status socket');
        });

        return () => {
            socket.disconnect();
        };
    }, []);

    const handleToggle = async (event) => {
        const newState = event.target.checked;
        setLoading(true);

        try {
            const response = await laserAPI.control(newState ? 1 : 0);
            if (response.data.status === 'ok') {
                setLaserOn(newState);
                if (!newState) setShowPowerControls(false);
            }
        } catch (error) {
            console.error('Failed to control laser:', error);
        } finally {
            setLoading(false);
        }
    };

    const handlePowerClick = () => {
        setTempPowerInput(laserPower.toString());
        setIsEditingPower(true);
    };

    const handlePowerSubmit = () => {
        let newValue = parseFloat(tempPowerInput);
        if (!isNaN(newValue)) {
            // Clamp value between 1 and 10
            newValue = Math.min(Math.max(newValue, 1), 10);
            setLaserPower(newValue); // In a real app, you'd also send this to the backend here
        }
        setIsEditingPower(false);
    };

    const handlePowerInputKeyDown = (e) => {
        if (e.key === 'Enter') {
            handlePowerSubmit();
        } else if (e.key === 'Escape') {
            setIsEditingPower(false);
        }
    };

    return (
        <Paper elevation={0} sx={{
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 2,
            height: '100%'
        }}>
            <CardContent sx={{ p: 2 }}>
                <Box display="flex" alignItems="center" justifyContent="space-between" mb={3}>
                    <Box display="flex" alignItems="center" gap={1.5}>
                        <Box sx={{
                            width: 40,
                            height: 40,
                            borderRadius: 2,
                            backgroundColor: laserOn ? 'success.dark' : 'action.hover',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            border: '1px solid',
                            borderColor: laserOn ? 'success.main' : 'divider'
                        }}>
                            <FlashOn sx={{
                                color: laserOn ? '#fff' : 'text.secondary',
                                fontSize: '1.5rem'
                            }} />
                        </Box>
                        <Box>
                            <Typography variant="h6" component="div" sx={{ fontWeight: 600 }}>
                                Laser Control
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                {laserOn ? 'Emission active' : 'Standby mode'}
                            </Typography>
                        </Box>
                    </Box>
                    <Chip
                        label={laserOn ? "ON" : "OFF"}
                        color={laserOn ? "success" : "default"}
                        variant={laserOn ? "filled" : "outlined"}
                        sx={{ fontWeight: 600 }}
                    />
                </Box>

                <Box sx={{
                    p: 2.5,
                    borderRadius: 1.5,
                    backgroundColor: 'background.default',
                    border: '1px solid',
                    borderColor: 'divider',
                    mb: 2
                }}>
                    <Box display="flex" alignItems="center" justifyContent="space-between">
                        <Box>
                            <Typography variant="body1" sx={{ fontWeight: 600, color: 'text.primary' }}>
                                Power Control
                            </Typography>
                            {laserOn && (
                                <Typography variant="caption" sx={{ color: 'success.main', fontWeight: 600, display: 'block' }}>
                                    {laserPower.toFixed(1)} mW
                                </Typography>
                            )}
                        </Box>
                        <Box display="flex" alignItems="center" gap={1}>
                            {loading && <CircularProgress size={20} />}
                            <Switch
                                checked={laserOn}
                                onChange={handleToggle}
                                disabled={loading}
                                size="medium"
                                sx={{
                                    '& .MuiSwitch-switchBase.Mui-checked': {
                                        color: 'success.main',
                                        '&:hover': {
                                            backgroundColor: 'success.50'
                                        }
                                    },
                                    '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                                        backgroundColor: 'success.dark',
                                        opacity: 1
                                    }
                                }}
                            />
                        </Box>
                    </Box>

                    {laserOn && (
                        <Box sx={{ mt: 3 }}>
                            {!isEditingPower && !showPowerControls ? (
                                <Button
                                    variant="outlined"
                                    fullWidth
                                    size="small"
                                    onClick={() => setShowPowerControls(true)}
                                >
                                    Set Manual Power
                                </Button>
                            ) : (
                                <>
                                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                                        <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary' }}>
                                            Laser Power Level
                                        </Typography>

                                        {isEditingPower ? (
                                            <TextField
                                                value={tempPowerInput}
                                                onChange={(e) => setTempPowerInput(e.target.value)}
                                                onBlur={handlePowerSubmit}
                                                onKeyDown={handlePowerInputKeyDown}
                                                autoFocus
                                                size="small"
                                                variant="standard"
                                                InputProps={{
                                                    endAdornment: <InputAdornment position="end" sx={{ '& .MuiTypography-root': { color: 'text.primary' } }}>mW</InputAdornment>,
                                                    disableUnderline: true,
                                                    sx: {
                                                        fontWeight: 700,
                                                        fontSize: '0.875rem',
                                                        width: '80px',
                                                        textAlign: 'right',
                                                        backgroundColor: 'action.hover',
                                                        borderRadius: 1,
                                                        px: 1,
                                                        '& input': { textAlign: 'right', p: 0.5 }
                                                    }
                                                }}
                                            />
                                        ) : (
                                            <Box
                                                display="flex"
                                                alignItems="center"
                                                onClick={handlePowerClick}
                                                sx={{ cursor: 'pointer', '&:hover': { opacity: 0.8 } }}
                                            >
                                                <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.primary', mr: 0.5 }}>
                                                    {laserPower.toFixed(1)} mW
                                                </Typography>
                                                <Edit sx={{ fontSize: 14, color: 'text.secondary' }} />
                                            </Box>
                                        )}
                                        <IconButton
                                            size="small"
                                            onClick={() => setShowPowerControls(false)}
                                            sx={{
                                                ml: 1,
                                                padding: 0.5,
                                            }}
                                        >
                                            <Close sx={{ fontSize: 16 }} />
                                        </IconButton>
                                    </Box>
                                    <Slider
                                        value={laserPower}
                                        onChange={(e, value) => {
                                            setLaserPower(value);
                                            if (isEditingPower) setIsEditingPower(false);
                                        }}
                                        min={1}
                                        max={10}
                                        step={0.1}
                                        valueLabelDisplay="auto"
                                        valueLabelFormat={(value) => `${value.toFixed(1)} mW`}
                                        color="success"
                                        sx={{
                                            '& .MuiSlider-thumb': {
                                                width: 16,
                                                height: 16,
                                                backgroundColor: '#fff',
                                            },
                                            '& .MuiSlider-track': {
                                                backgroundColor: '#fff',
                                                border: 'none',
                                            },
                                            '& .MuiSlider-rail': {
                                                backgroundColor: 'rgba(255,255,255,0.3)',
                                            },
                                            '& .MuiSlider-valueLabel': {
                                                fontSize: 12,
                                                fontWeight: 600,
                                                backgroundColor: '#fff',
                                                color: 'success.main',
                                            },
                                        }}
                                    />
                                </>
                            )}
                        </Box>
                    )}
                </Box>

                {telemetry && (
                    <Box sx={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: 1.5,
                        width: '100%'
                    }}>
                        <Paper
                            variant="outlined"
                            sx={{
                                p: 2,
                                borderRadius: 1.5,
                                borderColor: 'divider'
                            }}
                        >
                            <Typography variant="caption" sx={{
                                color: 'text.secondary',
                                fontWeight: 500,
                                display: 'block',
                                mb: 0.5
                            }}>
                                Current
                            </Typography>
                            <Typography variant="h5" sx={{
                                fontWeight: 700,
                                fontSize: '1.25rem',
                                color: 'text.primary'
                            }}>
                                {telemetry.current?.toFixed(2) || '0.00'} <Typography component="span" variant="caption">mA</Typography>
                            </Typography>
                        </Paper>

                        <Paper
                            variant="outlined"
                            sx={{
                                p: 2,
                                borderRadius: 1.5,
                                borderColor: 'divider'
                            }}
                        >
                            <Typography variant="caption" sx={{
                                color: 'text.secondary',
                                fontWeight: 500,
                                display: 'block',
                                mb: 0.5
                            }}>
                                Voltage
                            </Typography>
                            <Typography variant="h5" sx={{
                                fontWeight: 700,
                                fontSize: '1.25rem',
                                color: 'text.primary'
                            }}>
                                {(telemetry.output_power * 0.1 + 5).toFixed(2)} <Typography component="span" variant="caption">V</Typography>
                            </Typography>
                        </Paper>

                        <Paper
                            variant="outlined"
                            sx={{
                                p: 2,
                                borderRadius: 1.5,
                                borderColor: 'divider'
                            }}
                        >
                            <Typography variant="caption" sx={{
                                color: 'text.secondary',
                                fontWeight: 500,
                                display: 'block',
                                mb: 0.5
                            }}>
                                TEC Load 1
                            </Typography>
                            <Typography variant="h5" sx={{
                                fontWeight: 700,
                                fontSize: '1.25rem',
                                color: 'text.primary'
                            }}>
                                {(telemetry.temperature * 0.5).toFixed(2)} <Typography component="span" variant="caption">%</Typography>
                            </Typography>
                        </Paper>

                        <Paper
                            variant="outlined"
                            sx={{
                                p: 2,
                                borderRadius: 1.5,
                                borderColor: 'divider'
                            }}
                        >
                            <Typography variant="caption" sx={{
                                color: 'text.secondary',
                                fontWeight: 500,
                                display: 'block',
                                mb: 0.5
                            }}>
                                Diode Temp
                            </Typography>
                            <Typography variant="h5" sx={{
                                fontWeight: 700,
                                fontSize: '1.25rem',
                                color: 'text.primary'
                            }}>
                                {telemetry.temperature?.toFixed(2) || '0.00'} <Typography component="span" variant="caption">°C</Typography>
                            </Typography>
                        </Paper>

                        <Paper
                            variant="outlined"
                            sx={{
                                p: 2,
                                borderRadius: 1.5,
                                borderColor: 'divider'
                            }}
                        >
                            <Typography variant="caption" sx={{
                                color: 'text.secondary',
                                fontWeight: 500,
                                display: 'block',
                                mb: 0.5
                            }}>
                                TEC Load 2
                            </Typography>
                            <Typography variant="h5" sx={{
                                fontWeight: 700,
                                fontSize: '1.25rem',
                                color: 'text.primary'
                            }}>
                                {(telemetry.temperature * 0.3).toFixed(2)} <Typography component="span" variant="caption">%</Typography>
                            </Typography>
                        </Paper>

                        <Paper
                            variant="outlined"
                            sx={{
                                p: 2,
                                borderRadius: 1.5,
                                borderColor: 'divider'
                            }}
                        >
                            <Typography variant="caption" sx={{
                                color: 'text.secondary',
                                fontWeight: 500,
                                display: 'block',
                                mb: 0.5
                            }}>
                                Electr. Temp
                            </Typography>
                            <Typography variant="h5" sx={{
                                fontWeight: 700,
                                fontSize: '1.25rem',
                                color: 'text.primary'
                            }}>
                                {(telemetry.temperature + 0.5).toFixed(2)} <Typography component="span" variant="caption">°C</Typography>
                            </Typography>
                        </Paper>

                        <Paper
                            variant="outlined"
                            sx={{
                                p: 2,
                                borderRadius: 1.5,
                                borderColor: 'divider'
                            }}
                        >
                            <Typography variant="caption" sx={{
                                color: 'text.secondary',
                                fontWeight: 500,
                                display: 'block',
                                mb: 0.5
                            }}>
                                Fan Load
                            </Typography>
                            <Typography variant="h5" sx={{
                                fontWeight: 700,
                                fontSize: '1.25rem',
                                color: 'text.primary'
                            }}>
                                {(laserOn ? 45.5 : 0).toFixed(2)} <Typography component="span" variant="caption">%</Typography>
                            </Typography>
                        </Paper>

                        <Paper
                            variant="outlined"
                            sx={{
                                p: 2,
                                borderRadius: 1.5,
                                borderColor: 'divider'
                            }}
                        >
                            <Typography variant="caption" sx={{
                                color: 'text.secondary',
                                fontWeight: 500,
                                display: 'block',
                                mb: 0.5
                            }}>
                                Body Temp
                            </Typography>
                            <Typography variant="h5" sx={{
                                fontWeight: 700,
                                fontSize: '1.25rem',
                                color: 'text.primary'
                            }}>
                                {(telemetry.temperature + 1.5).toFixed(2)} <Typography component="span" variant="caption">°C</Typography>
                            </Typography>
                        </Paper>
                    </Box>
                )}
            </CardContent>
        </Paper>
    );
}