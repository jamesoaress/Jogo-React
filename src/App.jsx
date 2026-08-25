import './App.css';
import React, { useState, useEffect, useCallback } from 'react';
import StatusPanel from './components/StatusPanel';
import ActionButtons from './components/ActionButons';
import HistoryLog from './components/Historylog';

//começa a partida setando os valores iniciais
const estadoInicial = {
  vida: 100,
  energia: 100,
  comida: 5,
  recursos: 0,
  acoesRealizadas: 0,
  historico: [],
  statusPartida: 'jogando' 
};

export default function App() {
  
  const [gameState, setGameState] = useState(() => {
    const salvo = localStorage.getItem('jogoSobrevivencia');
    return salvo ? JSON.parse(salvo) : estadoInicial;
  });

  useEffect(() => {
    localStorage.setItem('jogoSobrevivencia', JSON.stringify(gameState));
  }, [gameState]);

  const atualizarEstado = useCallback((alteracoes, mensagem) => {
    setGameState(prev => {
      // Garante que vida e energia não passem de 100
      const novaVida = Math.min(100, prev.vida + (alteracoes.vida || 0));
      const novaEnergia = Math.min(100, prev.energia + (alteracoes.energia || 0));
      
      return {
        ...prev,
        vida: novaVida,
        energia: novaEnergia,
        comida: prev.comida + (alteracoes.comida || 0),
        recursos: prev.recursos + (alteracoes.recursos || 0),
        acoesRealizadas: alteracoes.isExploracao ? 0 : prev.acoesRealizadas + 1,
        // Coloca a nova mensagem no início do histórico
        historico: [mensagem, ...prev.historico] 
      };
    });
  }, []);

  // 4. AS AÇÕES DO JOGADOR (Envolvidas com useCallback)
  
  const descansar = useCallback(() => {
    atualizarEstado({ energia: 30, vida: 5 }, "Você descansou e recuperou suas forças."); 
  }, [atualizarEstado]);

  const comer = useCallback(() => {
    atualizarEstado({ comida: -1, vida: 20 }, "Você comeu e recuperou parte da sua vida."); 
  }, [atualizarEstado]);

  const trabalhar = useCallback(() => {
    atualizarEstado({ energia: -25, recursos: 10 }, "Você trabalhou e conseguiu obter novos recursos."); 
  }, [atualizarEstado]);

  const explorar = useCallback(() => {
    const eventos = [
      { comida: 2, msg: "Você encontrou comida abandonada!" }, 
      { recursos: 10, msg: "Você encontrou madeira e outros materiais úteis." },
      { vida: -35, msg: "Você sofreu um acidente durante a exploração." },
      { energia: -20, msg: "Você ficou exausto durante a exploração." },
      { msg: "Você explorou a região, mas não encontrou nada." }
    ];
    
    const eventoSorteado = eventos[Math.floor(Math.random() * eventos.length)];
    
    atualizarEstado(
      { ...eventoSorteado, isExploracao: true }, 
      eventoSorteado.msg
    );
  }, [atualizarEstado]);

  useEffect(() => {
    if (gameState.statusPartida !== 'jogando') return;

    if (gameState.recursos >= 50) {
      setGameState(prev => ({ ...prev, statusPartida: 'vitoria' })); 
    } else if (gameState.vida <= 0 || gameState.energia <= 0) {
      setGameState(prev => ({ ...prev, statusPartida: 'derrota' })); 
    }
  }, [gameState.recursos, gameState.vida, gameState.energia, gameState.statusPartida]);

  const iniciarNovaPartida = () => {
    setGameState(estadoInicial); 
  };

  return (
    <div className="app-container">
      <h1>Desafio de Sobrevivência</h1>

      {gameState.statusPartida === 'vitoria' && (
        <div className="alerta vitoria">Você venceu! Conseguiu reunir 50 recursos.</div> 
      )}
      {gameState.statusPartida === 'derrota' && (
        <div className="alerta derrota">Game Over! Você não conseguiu sobreviver.</div>
      )}

      <StatusPanel stats={gameState} />

      <ActionButtons 
        actions={{ descansar, comer, trabalhar, explorar }}
        stats={gameState}
        gameStatus={gameState.statusPartida}
      />

      {gameState.statusPartida !== 'jogando' && (
        <button className="btn-nova-partida" onClick={iniciarNovaPartida}>
          Iniciar Nova Partida
        </button> 
      )}

      <HistoryLog historico={gameState.historico} />
    </div>
  );
}