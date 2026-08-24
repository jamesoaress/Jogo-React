import './App.css';
import React from 'react';
import StatusPanel from './components/StatusPanel';
import ActionButtons from './components/ActionButons';
import HistoryLog from './components/Historylog';
import { useGameLogic } from './hooks/useGameLogic';

export default function App() {
  const { gameState, actions, iniciarNovaPartida } = useGameLogic();

  return (
    <div className="app-container">
      <h1>Desafio de Sobrevivência</h1>

      {/* Mensagens de Fim de Jogo */}
      {gameState.statusPartida === 'vitoria' && (
        <div className="alerta vitoria">Você venceu! Conseguiu reunir 50 recursos.</div> 
      )}
      {gameState.statusPartida === 'derrota' && (
        <div className="alerta derrota">Game Over! Você não conseguiu sobreviver.</div>
      )}

      {/* Nossos 3 componentes montados juntos! */}
      <StatusPanel stats={gameState} />

      <ActionButtons 
        actions={actions}
        stats={gameState}
        gameStatus={gameState.statusPartida}
      />

      {/* Botão de reiniciar só aparece se o jogo acabou */}
      {gameState.statusPartida !== 'jogando' && (
        <button className="btn-nova-partida" onClick={iniciarNovaPartida}>
          Iniciar Nova Partida
        </button> 
      )}

      <HistoryLog historico={gameState.historico} />
    </div>
  );
}