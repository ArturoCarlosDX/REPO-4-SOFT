// FileName: /src/App.jsx
import React, { useState, useEffect } from "react";
import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import AppointmentForm from "./AppointmentForm";
import AppointmentList from "./AppointmentList";
import NotificationSystem, { showNotification } from "./NotificationSystem";
import { mockAppointments } from "./appointmentData";

const Home = () => {
  const [appointments, setAppointments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simular carga inicial de datos
    const loadInitialData = async () => {
      try {
        setIsLoading(true);
        
        // Simulamos una pequeña demora para mostrar el estado de carga
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Cargar datos mock al inicio
        setAppointments(mockAppointments);
        
        showNotification(
          `Sistema iniciado correctamente. ${mockAppointments.length} citas cargadas.`, 
          'success'
        );
        
      } catch (error) {
        console.error('Error al cargar datos iniciales:', error);
        showNotification('Error al cargar los datos iniciales', 'error');
      } finally {
        setIsLoading(false);
      }
    };

    loadInitialData();
  }, []);

  const handleAppointmentCreated = (newAppointment) => {
    // Agregar la nueva cita a la lista (al inicio para que sea la más reciente)
    setAppointments(prev => [newAppointment, ...prev]);
    
    showNotification(
      `Nueva cita "${newAppointment.title}" creada exitosamente`, 
      'success'
    );
  };

  const handleDeleteAppointment = (appointmentId) => {
    // Funcionalidad futura para eliminar citas
    setAppointments(prev => prev.filter(apt => apt.id !== appointmentId));
    showNotification('Cita eliminada correctamente', 'info');
  };

  if (isLoading) {
    return (
      <div className="App">
        <div className="main-container">
          <div className="header-section">
            <h1 className="main-title">⏳ Cargando...</h1>
            <p className="main-subtitle">
              Inicializando el sistema de gestión de citas médicas
            </p>
          </div>
        </div>
        <NotificationSystem />
      </div>
    );
  }

  return (
    <div className="main-container">
      {/* Header */}
      <div className="header-section">
        <h1 className="main-title">
          🏥 Sistema de Gestión de Citas Médicas
        </h1>
        <p className="main-subtitle">
          Programa y gestiona tus citas médicas de manera eficiente y organizada
        </p>
      </div>

      {/* Formulario de Nueva Cita */}
      <AppointmentForm onAppointmentCreated={handleAppointmentCreated} />

      {/* Lista de Citas */}
      <AppointmentList 
        appointments={appointments}
        onDeleteAppointment={handleDeleteAppointment}
      />

      {/* Sistema de Notificaciones (montado globalmente dentro del contenedor) */}
      <NotificationSystem />
    </div>
  );
};

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;