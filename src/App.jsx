import './App.css';
import React, { useState, useEffect, useCallback } from 'react';
import StatusPanel from './components/StatusPanel';
import ActionButtons from './components/ActionButons';
import HistoryLog from './components/Historylog';

// 1. O ESTADO INICIAL DA PARTIDA
// Definido fora do componente para podermos usá-lo ao iniciar um Novo Jogo[cite: 1]
const estadoInicial = {
  vida: 100,
  energia: 100,
  comida: 5,
  recursos: 0,
  acoesRealizadas: 0,
  historico: [],
  statusPartida: 'jogando' // Pode ser: 'jogando', 'vitoria', 'derrota'
};

export default function App() {
  
  // 2. USESTATE E LOCALSTORAGE
  // O estado inicial tenta buscar no localStorage. Se não achar, usa o padrão[cite: 1]
  const [gameState, setGameState] = useState(() => {
    const salvo = localStorage.getItem('jogoSobrevivencia');
    return salvo ? JSON.parse(salvo) : estadoInicial;
  });

  // Salva o estado atual no localStorage SEMPRE que houver qualquer mudança[cite: 1]
  useEffect(() => {
    localStorage.setItem('jogoSobrevivencia', JSON.stringify(gameState));
  }, [gameState]);

  // 3. FUNÇÃO CENTRAL PARA ATUALIZAR O JOGO
  // Usamos useCallback para que a função não seja recriada toda hora
  const atualizarEstado = useCallback((alteracoes, mensagem) => {
    setGameState(prev => {
      // Garante que vida e energia não passem de 100[cite: 1]
      const novaVida = Math.min(100, prev.vida + (alteracoes.vida || 0));
      const novaEnergia = Math.min(100, prev.energia + (alteracoes.energia || 0));
      
      return {
        ...prev,
        vida: novaVida,
        energia: novaEnergia,
        comida: prev.comida + (alteracoes.comida || 0),
        recursos: prev.recursos + (alteracoes.recursos || 0),
        // Se for exploração, zera o contador. Se não, soma +1[cite: 1]
        acoesRealizadas: alteracoes.isExploracao ? 0 : prev.acoesRealizadas + 1,
        // Coloca a nova mensagem no início do histórico[cite: 1]
        historico: [mensagem, ...prev.historico] 
      };
    });
  }, []);

  // 4. AS AÇÕES DO JOGADOR (Envolvidas com useCallback[cite: 1])
  
  const descansar = useCallback(() => {
    atualizarEstado({ energia: 30, vida: 5 }, "Você descansou e recuperou suas forças."); //[cite: 1]
  }, [atualizarEstado]);

  const comer = useCallback(() => {
    atualizarEstado({ comida: -1, vida: 20 }, "Você comeu e recuperou parte da sua vida."); //[cite: 1]
  }, [atualizarEstado]);

  const trabalhar = useCallback(() => {
    atualizarEstado({ energia: -25, recursos: 10 }, "Você trabalhou e conseguiu obter novos recursos."); //[cite: 1]
  }, [atualizarEstado]);

  const explorar = useCallback(() => {
    // Array com os 5 eventos possíveis e suas consequências[cite: 1]
    const eventos = [
      { comida: 2, msg: "Você encontrou comida abandonada!" }, //[cite: 1]
      { recursos: 10, msg: "Você encontrou madeira e outros materiais úteis." }, //[cite: 1]
      { vida: -45, msg: "Você sofreu um acidente durante a exploração." }, //[cite: 1]
      { energia: -40, msg: "Você ficou exausto durante a exploração." }, //[cite: 1]
      { msg: "Você explorou a região, mas não encontrou nada." } //[cite: 1]
    ];
    
    // Sorteia um número aleatório entre 0 e 4[cite: 1]
    const eventoSorteado = eventos[Math.floor(Math.random() * eventos.length)];
    
    atualizarEstado(
      { ...eventoSorteado, isExploracao: true }, 
      eventoSorteado.msg
    );
  }, [atualizarEstado]);

  // 5. USEEFFECT: CONDIÇÕES DE VITÓRIA E DERROTA
  // Roda sempre que recursos, vida ou energia mudarem
  useEffect(() => {
    if (gameState.statusPartida !== 'jogando') return;

    if (gameState.recursos >= 50) {
      setGameState(prev => ({ ...prev, statusPartida: 'vitoria' })); //[cite: 1]
    } else if (gameState.vida <= 0 || gameState.energia <= 0) {
      setGameState(prev => ({ ...prev, statusPartida: 'derrota' })); //[cite: 1]
    }
  }, [gameState.recursos, gameState.vida, gameState.energia, gameState.statusPartida]);

  // 6. NOVA PARTIDA
  const iniciarNovaPartida = () => {
    setGameState(estadoInicial); // Reseta para os valores padrões e limpa histórico[cite: 1]
  };

  // 7. A INTERFACE (O que o jogador vê)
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
        actions={{ descansar, comer, trabalhar, explorar }}
        stats={gameState}
        gameStatus={gameState.statusPartida}
      />

      {/* Botão de reiniciar só aparece se o jogo acabou[cite: 1] */}
      {gameState.statusPartida !== 'jogando' && (
        <button className="btn-nova-partida" onClick={iniciarNovaPartida}>
          Iniciar Nova Partida
        </button> 
      )}

      <HistoryLog historico={gameState.historico} />
    </div>
  );
}