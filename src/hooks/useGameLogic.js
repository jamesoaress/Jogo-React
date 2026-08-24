import { useState, useEffect, useCallback } from 'react';

const estadoInicial = {
  vida: 100,
  energia: 100,
  comida: 5,
  recursos: 0,
  acoesRealizadas: 0,
  historico: [],
  statusPartida: 'jogando' // Pode ser: 'jogando', 'vitoria', 'derrota'
};

export function useGameLogic() {
  // 2. USESTATE E LOCALSTORAGE
  // O estado inicial tenta buscar no localStorage. Se não achar, usa o padrão
  const [gameState, setGameState] = useState(() => {
    const salvo = localStorage.getItem('jogoSobrevivencia');
    return salvo ? JSON.parse(salvo) : estadoInicial;
  });

  // Salva o estado atual no localStorage SEMPRE que houver qualquer mudança
  useEffect(() => {
    localStorage.setItem('jogoSobrevivencia', JSON.stringify(gameState));
  }, [gameState]);

  // 3. FUNÇÃO CENTRAL PARA ATUALIZAR O JOGO
  // Usamos useCallback para que a função não seja recriada toda hora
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
        // Se for exploração, zera o contador. Se não, soma +1
        acoesRealizadas: alteracoes.isExploracao ? 0 : prev.acoesRealizadas + 1,
        // Coloca a nova mensagem no início do histórico
        historico: [mensagem, ...prev.historico]
      };
    });
  }, []);

  // 4. AS AÇÕES DO JOGADOR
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
    // Array com os 5 eventos possíveis e suas consequências
    const eventos = [
      { comida: 2, msg: "Você encontrou comida abandonada!" },
      { recursos: 10, msg: "Você encontrou madeira e outros materiais úteis." },
      { vida: -45, msg: "Você sofreu um acidente durante a exploração." },
      { energia: -40, msg: "Você ficou exausto durante a exploração." },
      { msg: "Você explorou a região, mas não encontrou nada." }
    ];

    // Sorteia um número aleatório entre 0 e 4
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
      setGameState(prev => ({ ...prev, statusPartida: 'vitoria' }));
    } else if (gameState.vida <= 0 || gameState.energia <= 0) {
      setGameState(prev => ({ ...prev, statusPartida: 'derrota' }));
    }
  }, [gameState.recursos, gameState.vida, gameState.energia, gameState.statusPartida]);

  // 6. NOVA PARTIDA
  const iniciarNovaPartida = useCallback(() => {
    setGameState(estadoInicial); // Reseta para os valores padrões e limpa histórico
  }, []);

  return {
    gameState,
    actions: { descansar, comer, trabalhar, explorar },
    iniciarNovaPartida
  };
}