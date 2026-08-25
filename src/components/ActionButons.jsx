import React from 'react';

export default function ActionButtons({ actions, stats, gameStatus }) {
 
  const bloqueado = stats.acoesRealizadas >= 2; 
  const isGameOver = gameStatus !== 'jogando';

  return (
    <div className="actions">
      <button 
        onClick={actions.explorar} 
        disabled={isGameOver}>
        Explorar (Obrigatório após 2 ações)
      </button>

      <button 
        onClick={actions.descansar} 
        disabled={bloqueado || isGameOver}>
        Descansar
      </button>

      <button 
        onClick={actions.comer} 
        disabled={bloqueado || stats.comida < 1 || isGameOver}>
        Comer
      </button>

      <button 
        onClick={actions.trabalhar} 
        disabled={bloqueado || stats.energia < 25 || isGameOver}>
        Trabalhar
      </button>
    </div>
  );
}