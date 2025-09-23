// FileName: /src/NotificationSystem.jsx
import React, { useState, useEffect, useRef } from "react";

// Módulo simple para notificaciones globales (singleton-like)
let notificationCallbacks = [];

const showNotification = (message, type = 'info') => {
  // Llamar a todos los callbacks registrados para actualizar estados
  notificationCallbacks.forEach(callback => callback({ message, type }));
};

const NotificationSystem = () => {
  const [notifications, setNotifications] = useState([]);
  const timersRef = useRef(new Map()); // Ref para manejar los timers

  // Registrar callback para este componente
  useEffect(() => {
    const callback = (newNotification) => {
      const id = Date.now() + Math.random(); // ID único mejorado
      const notification = { id, ...newNotification };
      
      setNotifications(prev => [...prev, notification]);
      
      // Configurar auto-eliminación después de 5 segundos
      const timer = setTimeout(() => {
        setNotifications(prev => prev.filter(n => n.id !== id));
        timersRef.current.delete(id);
      }, 5000);
      
      timersRef.current.set(id, timer);
    };
    
    notificationCallbacks.push(callback);

    // Cleanup al desmontar
    return () => {
      notificationCallbacks = notificationCallbacks.filter(cb => cb !== callback);
      // Limpiar todos los timers
      timersRef.current.forEach(timer => clearTimeout(timer));
      timersRef.current.clear();
    };
  }, []);

  // Función para cerrar un toast manualmente
  const closeNotification = (id) => {
    // Limpiar timer si existe
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    
    // Remover notificación
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  // Iconos simples por tipo (usando texto/emoji para simplicidad, sin dependencias)
  const getIcon = (type) => {
    switch (type) {
      case 'success': return '✓';
      case 'error': return '✕';
      case 'info': return 'ℹ';
      default: return 'ℹ';
    }
  };

  return (
    <div className="toast-container">
      {notifications.map((notification) => (
        <div
          key={notification.id}
          className={`toast ${notification.type}`}
        >
          <div style={{ display: 'flex', alignItems: 'center', flexGrow: 1 }}>
            <div className="toast-icon">{getIcon(notification.type)}</div>
            <span className="toast-message">{notification.message}</span>
          </div>
          <button
            className="toast-close"
            onClick={() => closeNotification(notification.id)}
            aria-label="Cerrar notificación"
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
};

// Exportar la función para uso global
export { showNotification };
export default NotificationSystem;