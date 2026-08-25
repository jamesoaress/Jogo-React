import React from 'react';

export default function HistoryLog({ historico }) {
  return (
    <div className="history">
      <h2>Histórico da Partida</h2>
      <ul>
        {historico.map((mensagem, index) => (
          <li key={index}>{mensagem}</li>
        ))}
      </ul>
    </div>
  );
}