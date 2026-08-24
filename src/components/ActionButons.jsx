import React from 'react';

export default function ActionButtons({ actions, stats, gameStatus }) {
  // Regra de sequência: bloqueia se o jogador já fez 2 ações sem explorar
  const bloqueado = stats.acoesRealizadas >= 2; 
  
  // Verifica se o jogo acabou (vitória ou derrota) para desabilitar tudo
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
        // O jogador não pode comer se não tiver comida[cite: 1]
        disabled={bloqueado || stats.comida < 1 || isGameOver}>
        Comer
      </button>

      <button 
        onClick={actions.trabalhar} 
        // Trabalhar gasta 25 de energia, então precisa ter pelo menos isso[cite: 1]
        disabled={bloqueado || stats.energia < 25 || isGameOver}>
        Trabalhar
      </button>
    </div>
  );
}