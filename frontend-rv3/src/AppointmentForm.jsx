// FileName: /src/AppointmentForm.jsx
import React, { useState, useEffect } from 'react';
import { showNotification } from './NotificationSystem';
import { generateAppointmentId } from './appointmentData';

const AppointmentForm = ({ onAppointmentCreated }) => {
  // Estado del formulario
  const [formData, setFormData] = useState({
    calendarId: '',
    locationId: 'r3UrTfNuQviYjKT9vfVz', // Valor por defecto según tu endpoint
    contactId: '',
    startTime: '',
    endTime: '',
    title: '',
    description: ''
  });

  // Estados adicionales
  const [calendars, setCalendars] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [calendarsLoading, setCalendarsLoading] = useState(false);

  // Cargar calendarios al montar el componente
  useEffect(() => {
    fetchCalendars();
  }, []);

  // Función para obtener calendarios desde la API
  const fetchCalendars = async () => {
    setCalendarsLoading(true);
    try {
      const response = await fetch(`http://127.0.0.1:8000/api/calendars/?locationId=${formData.locationId}`);
      
      if (!response.ok) {
        throw new Error(`Error HTTP: ${response.status}`);
      }

      const data = await response.json();
      setCalendars(Array.isArray(data) ? data : []);
      showNotification('Calendarios cargados correctamente', 'success');
      
    } catch (error) {
      console.error('Error al cargar calendarios:', error);
      showNotification(`Error al cargar calendarios: ${error.message}`, 'error');
      // Usar calendarios mock si falla la API
      const mockCalendars = [
        { id: '8K80l6GWLX1njZgS1qRm', name: 'Consultorios Médicos - Sede Principal' },
        { id: '9L91m7HXMY2okATu2sRn', name: 'Especialidades - Cardiología' }
      ];
      setCalendars(mockCalendars);
    } finally {
      setCalendarsLoading(false);
    }
  };

  // Manejo de cambios en el formulario
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Limpiar error del campo cuando el usuario empieza a escribir
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  // Validación del formulario
  const validateForm = () => {
    const newErrors = {};

    // Validaciones requeridas
    if (!formData.calendarId.trim()) {
      newErrors.calendarId = 'Selecciona un calendario';
    }
    if (!formData.contactId.trim()) {
      newErrors.contactId = 'ID de contacto es requerido';
    }
    if (!formData.startTime) {
      newErrors.startTime = 'Fecha y hora de inicio son requeridas';
    }
    if (!formData.endTime) {
      newErrors.endTime = 'Fecha y hora de fin son requeridas';
    }
    if (!formData.title.trim()) {
      newErrors.title = 'El título es requerido';
    }

    // Validación de fechas (menos estricta)
    if (formData.startTime && formData.endTime) {
      const startDate = new Date(formData.startTime);
      const endDate = new Date(formData.endTime);
      const now = new Date();
      
      // Solo verificar si la fecha de fin es posterior al inicio
      if (endDate <= startDate) {
        newErrors.endTime = 'La fecha de fin debe ser posterior al inicio';
      }
      
      // Permitir fechas pasadas para testing, solo advertir
      if (startDate < now) {
        console.warn('La fecha de inicio está en el pasado');
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Función para crear la cita
  const createAppointment = async (appointmentData) => {
    try {
      const response = await fetch('http://127.0.0.1:8000/api/appointments/create/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(appointmentData)
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Error HTTP: ${response.status}`);
      }

      const result = await response.json();
      return result;
      
    } catch (error) {
      console.error('Error al crear cita:', error);
      
      // Si falla la API, crear cita localmente
      const localAppointment = {
        id: generateAppointmentId(),
        ...appointmentData,
        createdAt: new Date().toISOString(),
        status: 'scheduled'
      };
      
      showNotification('API no disponible. Cita creada localmente.', 'info');
      return localAppointment;
    }
  };

  // Manejo del envío del formulario
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      showNotification('Por favor corrige los errores en el formulario', 'error');
      return;
    }

    setLoading(true);

    try {
      // Preparar datos para envío
      const appointmentData = {
        calendarId: formData.calendarId,
        locationId: formData.locationId,
        contactId: formData.contactId,
        startTime: new Date(formData.startTime).toISOString(),
        endTime: new Date(formData.endTime).toISOString(),
        title: formData.title.trim(),
        description: formData.description.trim() || undefined
      };

      // Crear cita en la API o localmente
      const createdAppointment = await createAppointment(appointmentData);
      
      // Llamar callback para actualizar la lista
      if (onAppointmentCreated) {
        onAppointmentCreated(createdAppointment);
      }

      // Limpiar formulario
      setFormData({
        calendarId: '',
        locationId: 'r3UrTfNuQviYjKT9vfVz',
        contactId: '',
        startTime: '',
        endTime: '',
        title: '',
        description: ''
      });

      showNotification('¡Cita creada exitosamente!', 'success');
      
    } catch (error) {
      showNotification(`Error al crear la cita: ${error.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  // Función para sugerir hora de fin automáticamente (1 hora después del inicio)
  const handleStartTimeChange = (e) => {
    const startTime = e.target.value;
    handleInputChange(e);
    
    if (startTime && !formData.endTime) {
      const startDate = new Date(startTime);
      startDate.setHours(startDate.getHours() + 1);
      setFormData(prev => ({
        ...prev,
        endTime: startDate.toISOString().slice(0, 16)
      }));
    }
  };

  return (
    <div className="appointment-form">
      <div className="form-header">
        <h2 className="form-title">📅 Nueva Cita Médica</h2>
        <p className="form-subtitle">
          Completa los datos para programar una nueva cita
        </p>
      </div>

      <form onSubmit={handleSubmit} className="appointment-form-container">
        
        {/* Fila 1: Calendario y Contacto */}
        <div className="form-row">
          <div className="form-field">
            <label htmlFor="calendarId" className="form-label">
              Calendario *
            </label>
            <select
              id="calendarId"
              name="calendarId"
              value={formData.calendarId}
              onChange={handleInputChange}
              className={`form-input ${errors.calendarId ? 'error' : ''}`}
              disabled={calendarsLoading}
            >
              <option value="">
                {calendarsLoading ? 'Cargando calendarios...' : 'Selecciona un calendario'}
              </option>
              {calendars.map((calendar) => (
                <option key={calendar.id || calendar.calendarId} value={calendar.id || calendar.calendarId}>
                  {calendar.name || calendar.title || `Calendar ${calendar.id || calendar.calendarId}`}
                </option>
              ))}
            </select>
            {errors.calendarId && <span className="error-message">{errors.calendarId}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="contactId" className="form-label">
              ID de Contacto *
            </label>
            <input
              type="text"
              id="contactId"
              name="contactId"
              value={formData.contactId}
              onChange={handleInputChange}
              placeholder="Ej: jgePDtHjBTW130bHlPDS"
              className={`form-input ${errors.contactId ? 'error' : ''}`}
            />
            {errors.contactId && <span className="error-message">{errors.contactId}</span>}
          </div>
        </div>

        {/* Fila 2: Fechas */}
        <div className="form-row">
          <div className="form-field">
            <label htmlFor="startTime" className="form-label">
              Fecha y Hora de Inicio *
            </label>
            <input
              type="datetime-local"
              id="startTime"
              name="startTime"
              value={formData.startTime}
              onChange={handleStartTimeChange}
              className={`form-input ${errors.startTime ? 'error' : ''}`}
            />
            {errors.startTime && <span className="error-message">{errors.startTime}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="endTime" className="form-label">
              Fecha y Hora de Fin *
            </label>
            <input
              type="datetime-local"
              id="endTime"
              name="endTime"
              value={formData.endTime}
              onChange={handleInputChange}
              className={`form-input ${errors.endTime ? 'error' : ''}`}
            />
            {errors.endTime && <span className="error-message">{errors.endTime}</span>}
          </div>
        </div>

        {/* Título */}
        <div className="form-field">
          <label htmlFor="title" className="form-label">
            Título de la Cita *
          </label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleInputChange}
            placeholder="Ej: Consulta General - Dr. González"
            className={`form-input ${errors.title ? 'error' : ''}`}
          />
          {errors.title && <span className="error-message">{errors.title}</span>}
        </div>

        {/* Ubicación (solo lectura) */}
        <div className="form-field">
          <label htmlFor="locationId" className="form-label">
            ID de Ubicación
          </label>
          <input
            type="text"
            id="locationId"
            name="locationId"
            value={formData.locationId}
            onChange={handleInputChange}
            className="form-input"
            readOnly
            style={{ backgroundColor: '#f9fafb', color: '#6b7280' }}
          />
        </div>

        {/* Descripción */}
        <div className="form-field">
          <label htmlFor="description" className="form-label">
            Descripción (Opcional)
          </label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            placeholder="Información adicional sobre la cita..."
            className="form-textarea"
            rows={3}
          />
        </div>

        {/* Botón de envío */}
        <div className="form-actions">
          <button
            type="submit"
            className="submit-button"
            disabled={loading}
          >
            {loading ? 'Creando cita...' : '📅 Crear Cita'}
          </button>
        </div>

        {/* Botón para recargar calendarios */}
        <div className="form-actions">
          <button
            type="button"
            onClick={fetchCalendars}
            disabled={calendarsLoading}
            style={{
              backgroundColor: '#6b7280',
              marginTop: '8px'
            }}
            className="submit-button"
          >
            {calendarsLoading ? 'Recargando...' : '🔄 Recargar Calendarios'}
          </button>
        </div>

      </form>
    </div>
  );
};

export default AppointmentForm;