// FileName: /src/appointmentData.jsx
// Mock data para citas médicas con IDs únicos
export const mockAppointments = [
  {
    id: "apt_001",
    calendarId: "8K80l6GWLX1njZgS1qRm",
    locationId: "r3UrTfNuQviYjKT9vfVz",
    contactId: "jgePDtHjBTW130bHlPDS",
    startTime: "2025-01-25T10:00:00Z",
    endTime: "2025-01-25T11:00:00Z",
    title: "Consulta General - Dr. González",
    description: "Revisión médica general y chequeo de rutina"
  },
  {
    id: "apt_002",
    calendarId: "8K80l6GWLX1njZgS1qRm",
    locationId: "r3UrTfNuQviYjKT9vfVz",
    contactId: "jgePDtHjBTW130bHlPDS",
    startTime: "2025-01-26T14:30:00Z",
    endTime: "2025-01-26T15:30:00Z",
    title: "Revisión Cardiológica",
    description: "Control cardiológico mensual"
  },
  {
    id: "apt_003",
    calendarId: "8K80l6GWLX1njZgS1qRm",
    locationId: "r3UrTfNuQviYjKT9vfVz",
    contactId: "jgePDtHjBTW130bHlPDS",
    startTime: "2025-01-27T09:00:00Z",
    endTime: "2025-01-27T10:00:00Z",
    title: "Chequeo Anual",
    description: "Examen médico anual completo"
  },
  {
    id: "apt_004",
    calendarId: "8K80l6GWLX1njZgS1qRm",
    locationId: "r3UrTfNuQviYjKT9vfVz",
    contactId: "jgePDtHjBTW130bHlPDS",
    startTime: "2025-01-20T16:00:00Z",
    endTime: "2025-01-20T17:00:00Z",
    title: "Consulta Especializada - Neurología",
    description: "Evaluación neurológica de seguimiento"
  }
];

// Función para generar IDs únicos para nuevas citas
export const generateAppointmentId = () => {
  const timestamp = Date.now().toString(36);
  const randomPart = Math.random().toString(36).substr(2, 5);
  return `apt_${timestamp}_${randomPart}`;
};

// Función para generar ID de calendario aleatorio (para testing)
export const generateCalendarId = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < 20; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

// Mock de calendarios para el dropdown
export const mockCalendars = [
  {
    id: "8K80l6GWLX1njZgS1qRm",
    name: "Consultorios Médicos - Sede Principal",
    description: "Calendario principal para consultas médicas"
  },
  {
    id: "9L91m7HXMY2okATu2sRn",
    name: "Especialidades - Cardiología",
    description: "Calendario especializado en consultas cardiológicas"
  },
  {
    id: "7J72k5GVLW0niCTv1rSm",
    name: "Consultas de Emergencia",
    description: "Calendario para atención de emergencias"
  }
];

// Función para validar datos de cita
export const validateAppointmentData = (appointmentData) => {
  const errors = [];
  
  if (!appointmentData.calendarId) {
    errors.push('Calendar ID es requerido');
  }
  
  if (!appointmentData.locationId) {
    errors.push('Location ID es requerido');
  }
  
  if (!appointmentData.contactId) {
    errors.push('Contact ID es requerido');
  }
  
  if (!appointmentData.startTime) {
    errors.push('Fecha de inicio es requerida');
  }
  
  if (!appointmentData.endTime) {
    errors.push('Fecha de fin es requerida');
  }
  
  if (!appointmentData.title) {
    errors.push('Título es requerido');
  }
  
  // Validar fechas
  if (appointmentData.startTime && appointmentData.endTime) {
    const start = new Date(appointmentData.startTime);
    const end = new Date(appointmentData.endTime);
    
    if (start >= end) {
      errors.push('La fecha de fin debe ser posterior a la fecha de inicio');
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

// Función para formatear datos de cita para la API
export const formatAppointmentForAPI = (formData) => {
  return {
    id: generateAppointmentId(),
    calendarId: formData.calendarId,
    locationId: formData.locationId,
    contactId: formData.contactId,
    startTime: new Date(formData.startTime).toISOString(),
    endTime: new Date(formData.endTime).toISOString(),
    title: formData.title.trim(),
    description: formData.description?.trim() || '',
    createdAt: new Date().toISOString(),
    status: 'scheduled'
  };
};

// Función para obtener el estado de una cita basado en la fecha
export const getAppointmentStatus = (startTime) => {
  const now = new Date();
  const appointmentDate = new Date(startTime);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const appointmentDay = new Date(
    appointmentDate.getFullYear(), 
    appointmentDate.getMonth(), 
    appointmentDate.getDate()
  );
  
  if (appointmentDay > today) {
    return 'scheduled';
  } else if (appointmentDay.getTime() === today.getTime()) {
    return 'today';
  } else {
    return 'completed';
  }
};

// Constantes para la aplicación
export const API_ENDPOINTS = {
  calendars: 'http://127.0.0.1:8000/api/calendars/',
  createAppointment: 'http://127.0.0.1:8000/api/appointments/create/',
  appointments: 'http://127.0.0.1:8000/api/appointments/'
};

export const DEFAULT_LOCATION_ID = 'r3UrTfNuQviYjKT9vfVz';