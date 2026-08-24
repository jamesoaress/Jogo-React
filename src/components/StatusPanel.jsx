import React from 'react';

export default function StatusPanel({ stats }) {
  return (
    <div className="status-panel">
      <h2>Seus Status</h2>
      <ul>
        <li>Vida: {stats.vida} / 100</li>
        <li>Energia: {stats.energia} / 100</li>
        <li>Comida: {stats.comida}</li>
        <li>Recursos: {stats.recursos}</li>
      </ul>
    </div>
  );
}