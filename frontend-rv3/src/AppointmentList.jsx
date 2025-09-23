// FileName: /src/AppointmentList.jsx
import React, { useState, useEffect } from 'react';

const AppointmentList = () => {
  // Estado para almacenar las citas
  const [appointments, setAppointments] = useState([]);

  // Función para formatear la fecha
  const formatDateTime = (dateTimeString) => {
    const date = new Date(dateTimeString);
    return {
      date: date.toLocaleDateString('es-ES', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }),
      time: date.toLocaleTimeString('es-ES', {
        hour: '2-digit',
        minute: '2-digit'
      })
    };
  };

  // Obtener el estado de la cita (pendiente, hoy, completada)
  const getAppointmentStatus = (startTime) => {
    const now = new Date();
    const appointmentDate = new Date(startTime);
    
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const appointmentDay = new Date(appointmentDate.getFullYear(), appointmentDate.getMonth(), appointmentDate.getDate());
    
    if (appointmentDay > today) {
      return { status: 'Pendiente', className: 'status-pendiente' };
    } else if (appointmentDay.getTime() === today.getTime()) {
      return { status: 'Hoy', className: 'status-hoy' };
    } else {
      return { status: 'Completada', className: 'status-completada' };
    }
  };

  // Calcular la duración de la cita
  const calculateDuration = (startTime, endTime) => {
    const start = new Date(startTime);
    const end = new Date(endTime);
    const durationMs = end - start;
    const hours = Math.floor(durationMs / (1000 * 60 * 60));
    const minutes = Math.floor((durationMs % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    } else {
      return `${minutes}m`;
    }
  };

  // Llamada a la API para obtener las citas
  useEffect(() => {
    fetch('http://localhost:8000/api/appointments/')  // Cambia la URL según sea necesario
      .then((response) => {
        if (!response.ok) {
          throw new Error('Error al obtener las citas');
        }
        return response.json();  // Convertimos la respuesta a formato JSON
      })
      .then((data) => {
        setAppointments(data);  // Actualizamos el estado con las citas
      })
      .catch((error) => {
        console.error('Error fetching appointments:', error);
        // Mostrar un mensaje de error si no se puede obtener las citas
        setAppointments([]);  // Vaciar las citas en caso de error
        alert('Error al cargar las citas. Por favor, inténtalo nuevamente.');
      });
  }, []);  // Este useEffect solo se ejecuta una vez cuando el componente se monta

  // Si no hay citas, mostramos un mensaje
  if (appointments.length === 0) {
    return (
      <div className="appointment-list">
        <div className="list-header">
          <h2 className="list-title">📅 Lista de Citas</h2>
          <p className="list-subtitle">
            Gestiona todas tus citas médicas desde aquí
          </p>
        </div>
        <div className="list-empty">
          <span className="list-empty-icon">🗓️</span>
          <h3 className="list-empty-title">
            No hay citas programadas
          </h3>
          <p className="list-empty-message">
            Cuando crees una nueva cita, aparecerá aquí en tu calendario.
          </p>
        </div>
      </div>
    );
  }

  // Si tenemos citas, las mostramos
  return (
    <div className="appointment-list">
      <div className="list-header">
        <h2 className="list-title">📅 Lista de Citas ({appointments.length})</h2>
        <p className="list-subtitle">
          {appointments.length === 1 ? 'Tienes 1 cita programada' : `Tienes ${appointments.length} citas programadas`}
        </p>
      </div>
      
      <div className="list-content">
        {appointments.map((appointment, index) => {
          const startDateTime = formatDateTime(appointment.startTime);
          const endDateTime = formatDateTime(appointment.endTime);
          const statusInfo = getAppointmentStatus(appointment.startTime);
          const duration = calculateDuration(appointment.startTime, appointment.endTime);

          return (
            <div key={appointment.id || `${appointment.calendarId}-${index}`} className="appointment-item">
              <div className="appointment-details">
                <div className="appointment-icon-wrapper">
                  <span className="appointment-icon">📅</span>
                </div>
                
                <div className="appointment-info">
                  <h3 className="appointment-title">{appointment.title}</h3>
                  <div className="appointment-meta-group">
                    <div className="appointment-meta-item">
                      <span className="meta-icon">📅</span>
                      <span className="capitalize">{startDateTime.date}</span>
                    </div>
                    <div className="appointment-meta-item">
                      <span className="meta-icon">⏱️</span>
                      <span>Duración: {duration}</span>
                    </div>
                  </div>
                  <div className="appointment-time-range">
                    <div className="appointment-time-item">
                      <span className="time-label">Inicio</span>
                      <span>{startDateTime.time}</span>
                    </div>
                    <div className="appointment-time-item">
                      <span className="time-label">Fin</span>
                      <span>{endDateTime.time}</span>
                    </div>
                  </div>
                  <div className="appointment-meta-group">
                    <div className="appointment-meta-item">
                      <span className="meta-icon">📍</span>
                      <span>Ubicación: {appointment.locationId?.slice(0, 12)}...</span>
                    </div>
                    <div className="appointment-meta-item">
                      <span className="meta-icon">👤</span>
                      <span>Contacto: {appointment.contactId?.slice(0, 12)}...</span>
                    </div>
                  </div>
                  {appointment.description && (
                    <div className="appointment-meta-item" style={{ marginTop: '8px' }}>
                      <span className="meta-icon">📝</span>
                      <span style={{ fontStyle: 'italic' }}>{appointment.description}</span>
                    </div>
                  )}
                </div>
              </div>
              <div className="appointment-actions">
                <span className={`appointment-status ${statusInfo.className}`}>
                  {statusInfo.status}
                </span>
                <div className="appointment-calendar-id">
                  Cal: {appointment.calendarId?.slice(0, 8)}...
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AppointmentList;
