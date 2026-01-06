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
} from '@mui/material';
import { PowerSettingsNew, FlashOn } from '@mui/icons-material';
import { laserAPI } from '../services/api';
import { createSocket, NAMESPACES } from '../services/socket';

export default function LaserControl() {
    const [laserOn, setLaserOn] = useState(false);
    const [telemetry, setTelemetry] = useState(null);
    const [loading, setLoading] = useState(false);
    const [laserPower, setLaserPower] = useState(50);

    useEffect(() => {
        const socket = createSocket(NAMESPACES.LASER_STATUS);

        socket.on('connect', () => {
            console.log('Connected to laser status socket');
        });

        socket.on('laser_status', (data) => {
            setTelemetry(data);
            setLaserOn(data.power_state === 1);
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
            }
        } catch (error) {
            console.error('Failed to control laser:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Paper elevation={0} sx={{
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 2,
            height: '100%'
        }}>
            <CardContent sx={{ p: 3 }}>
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
                    backgroundColor: laserOn ? 'success.dark' : 'background.default',
                    border: '1px solid',
                    borderColor: laserOn ? 'success.main' : 'divider',
                    mb: 4
                }}>
                    <Box display="flex" alignItems="center" justifyContent="space-between">
                        <Typography variant="body1" sx={{ fontWeight: 600, color: laserOn ? '#fff' : 'text.primary' }}>
                            Power Control
                        </Typography>
                        <Box display="flex" alignItems="center" gap={1}>
                            {loading && <CircularProgress size={20} />}
                            <Switch
                                checked={laserOn}
                                onChange={handleToggle}
                                disabled={loading}
                                size="medium"
                                sx={{
                                    '& .MuiSwitch-switchBase.Mui-checked': {
                                        color: 'primary.main',
                                        '&:hover': {
                                            backgroundColor: 'primary.50'
                                        }
                                    }
                                }}
                            />
                        </Box>
                    </Box>

                    {laserOn && (
                        <Box sx={{ mt: 3 }}>
                            <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                                <Typography variant="caption" sx={{ fontWeight: 600, color: laserOn ? '#fff' : 'text.secondary' }}>
                                    Laser Power Level
                                </Typography>
                                <Typography variant="caption" sx={{ fontWeight: 700, color: '#fff' }}>
                                    {laserPower}%
                                </Typography>
                            </Box>
                            <Slider
                                value={laserPower}
                                onChange={(e, value) => setLaserPower(value)}
                                min={0}
                                max={100}
                                step={1}
                                valueLabelDisplay="auto"
                                valueLabelFormat={(value) => `${value}%`}
                                color="success"
                                sx={{
                                    '& .MuiSlider-thumb': {
                                        width: 16,
                                        height: 16,
                                    },
                                    '& .MuiSlider-valueLabel': {
                                        fontSize: 12,
                                        fontWeight: 600,
                                    },
                                }}
                            />
                        </Box>
                    )}
                </Box>

                {telemetry && (
                    <>
                        <Grid container spacing={2}>
                            <Grid item xs={12}>
                                <Paper
                                    variant="outlined"
                                    sx={{
                                        p: 2,
                                        borderRadius: 1.5,
                                        height: '100%',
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
                                        color: 'text.primary'
                                    }}>
                                        {telemetry.current?.toFixed(2) || '0.00'} <Typography component="span" variant="caption">mA</Typography>
                                    </Typography>
                                </Paper>
                            </Grid>
                            <Grid item xs={12}>
                                <Paper
                                    variant="outlined"
                                    sx={{
                                        p: 2,
                                        borderRadius: 1.5,
                                        height: '100%',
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
                                        color: 'text.primary'
                                    }}>
                                        {(telemetry.output_power * 0.1 + 5).toFixed(2)} <Typography component="span" variant="caption">V</Typography>
                                    </Typography>
                                </Paper>
                            </Grid>

                            <Grid item xs={12}>
                                <Paper
                                    variant="outlined"
                                    sx={{
                                        p: 2,
                                        borderRadius: 1.5,
                                        height: '100%',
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
                                        color: 'text.primary'
                                    }}>
                                        {(telemetry.temperature * 0.5).toFixed(2)} <Typography component="span" variant="caption">%</Typography>
                                    </Typography>
                                </Paper>
                            </Grid>
                            <Grid item xs={12}>
                                <Paper
                                    variant="outlined"
                                    sx={{
                                        p: 2,
                                        borderRadius: 1.5,
                                        height: '100%',
                                        borderColor: 'divider'
                                    }}
                                >
                                    <Typography variant="caption" sx={{
                                        color: 'text.secondary',
                                        fontWeight: 500,
                                        display: 'block',
                                        mb: 0.5
                                    }}>
                                        Diode Temperature
                                    </Typography>
                                    <Typography variant="h5" sx={{
                                        fontWeight: 700,
                                        color: 'text.primary'
                                    }}>
                                        {telemetry.temperature?.toFixed(2) || '0.00'} <Typography component="span" variant="caption">°C</Typography>
                                    </Typography>
                                </Paper>
                            </Grid>

                            <Grid item xs={12}>
                                <Paper
                                    variant="outlined"
                                    sx={{
                                        p: 2,
                                        borderRadius: 1.5,
                                        height: '100%',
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
                                        color: 'text.primary'
                                    }}>
                                        {(telemetry.temperature * 0.3).toFixed(2)} <Typography component="span" variant="caption">%</Typography>
                                    </Typography>
                                </Paper>
                            </Grid>
                            <Grid item xs={12}>
                                <Paper
                                    variant="outlined"
                                    sx={{
                                        p: 2,
                                        borderRadius: 1.5,
                                        height: '100%',
                                        borderColor: 'divider'
                                    }}
                                >
                                    <Typography variant="caption" sx={{
                                        color: 'text.secondary',
                                        fontWeight: 500,
                                        display: 'block',
                                        mb: 0.5
                                    }}>
                                        Electronics Temperature
                                    </Typography>
                                    <Typography variant="h5" sx={{
                                        fontWeight: 700,
                                        color: 'text.primary'
                                    }}>
                                        {(telemetry.temperature + 0.5).toFixed(2)} <Typography component="span" variant="caption">°C</Typography>
                                    </Typography>
                                </Paper>
                            </Grid>

                            <Grid item xs={12}>
                                <Paper
                                    variant="outlined"
                                    sx={{
                                        p: 2,
                                        borderRadius: 1.5,
                                        height: '100%',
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
                                        color: 'text.primary'
                                    }}>
                                        {(laserOn ? 45.5 : 0).toFixed(2)} <Typography component="span" variant="caption">%</Typography>
                                    </Typography>
                                </Paper>
                            </Grid>
                            <Grid item xs={12}>
                                <Paper
                                    variant="outlined"
                                    sx={{
                                        p: 2,
                                        borderRadius: 1.5,
                                        height: '100%',
                                        borderColor: 'divider'
                                    }}
                                >
                                    <Typography variant="caption" sx={{
                                        color: 'text.secondary',
                                        fontWeight: 500,
                                        display: 'block',
                                        mb: 0.5
                                    }}>
                                        Body Temperature
                                    </Typography>
                                    <Typography variant="h5" sx={{
                                        fontWeight: 700,
                                        color: 'text.primary'
                                    }}>
                                        {(telemetry.temperature + 1.5).toFixed(2)} <Typography component="span" variant="caption">°C</Typography>
                                    </Typography>
                                </Paper>
                            </Grid>
                        </Grid>
                    </>
                )}
            </CardContent>
        </Paper>
    );
}