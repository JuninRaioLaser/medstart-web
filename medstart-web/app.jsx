import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';

// Ícones simplificados (sem biblioteca externa)
const CheckCircle = () => <span style={{fontSize: '24px'}}>✓</span>;
const XCircle = () => <span style={{fontSize: '24px'}}>✗</span>;
const AlertCircle = () => <span style={{fontSize: '20px'}}>ⓘ</span>;
const BookOpen = () => <span style={{fontSize: '20px'}}>📚</span>;
const TrendingUp = () => <span style={{fontSize: '20px'}}>📈</span>;
const Award = () => <span style={{fontSize: '48px'}}>🏆</span>;
const RotateCcw = () => <span style={{fontSize: '20px'}}>🔄</span>;

function MedstartApp() {
  const [fase, setFase] = useState('loading');
  const [questaoAtual, setQuestaoAtual] = useState(0);
  const [respostas, setRespostas] = useState([]);
  const [respostaSelecionada, setRespostaSelecionada] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [questoes, setQuestoes] = useState([]);
  const [bancaQuestoes, setBancaQuestoes] = useState([]);

  // 🔥 COLE AQUI O LINK DO SEU GOOGLE SHEETS (CSV)
  const GOOGLE_SHEETS_CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vSrqjemXxbjtxnE6jGx8B9C7CM7ywwuuDa3HqRxc4MPbOeuOtYvetC_-5BMVIxV7AkilgjlY2PkSlbf/pubhtml';

  // Função para parsear CSV manualmente
  const parseCSV = (text) => {
    const lines = text.split('\n');
    const headers = lines[0].split(',').map(h => h.trim());
    const data = [];
    
    for (let i = 1; i < lines.length; i++) {
      if (!lines[i].trim()) continue;
      const values = lines[i].split(',');
      const obj = {};
      headers.forEach((header, index) => {
        obj[header] = values[index] ? values[index].trim() : '';
      });
      data.push(obj);
    }
    return data;
  };

  // Carrega questões do Google Sheets
  useEffect(() => {
    const carregarQuestoes = async () => {
      try {
        const response = await fetch(GOOGLE_SHEETS_CSV_URL);
        const csvText = await response.text();
        const parsed = parseCSV(csvText);
        
        const questoesFormatadas = parsed.map(q => ({
          enunciado: q.enunciado,
          alternativas: [
            q.alternativa_a,
            q.alternativa_b,
            q.alternativa_c,
            q.alternativa_d,
            q.alternativa_e
          ],
          correta: parseInt(q.correta),
          bloom: q.bloom,
          dificuldade: q.dificuldade,
          eixos: q.eixos,
          explicacao: q.explicacao,
          tipoConfusao: q.tipoConfusao
        }));
        
        setBancaQuestoes(questoesFormatadas);
        setFase('config');
      } catch (error) {
        console.error('Erro ao carregar questões:', error);
        alert('Erro ao carregar questões. Verifique o link do Google Sheets.');
        setFase('config'); // Continua mesmo com erro
      }
    };

    carregarQuestoes();
  }, []);

  const iniciarTeste = () => {
    const questoesSelecionadas = [...bancaQuestoes]
      .sort(() => Math.random() - 0.5)
      .slice(0, Math.min(5, bancaQuestoes.length));
    setQuestoes(questoesSelecionadas);
    setQuestaoAtual(0);
    setRespostas([]);
    setFase('aplicacao');
  };

  const responder = () => {
    if (respostaSelecionada === null) return;

    const questao = questoes[questaoAtual];
    const acertou = respostaSelecionada === questao.correta;

    setRespostas([...respostas, {
      questao: questaoAtual,
      escolhida: respostaSelecionada,
      correta: questao.correta,
      acertou,
      bloom: questao.bloom,
      dificuldade: questao.dificuldade,
      eixos: questao.eixos,
      tipoConfusao: acertou ? null : questao.tipoConfusao
    }]);

    setFeedback({
      acertou,
      explicacao: questao.explicacao,
      alternativaCorreta: questao.alternativas[questao.correta]
    });
  };

  const proximaQuestao = () => {
    setRespostaSelecionada(null);
    setFeedback(null);
    
    if (questaoAtual < questoes.length - 1) {
      setQuestaoAtual(questaoAtual + 1);
    } else {
      setFase('diagnostico');
    }
  };

  const reiniciar = () => {
    setFase('config');
    setQuestaoAtual(0);
    setRespostas([]);
    setRespostaSelecionada(null);
    setFeedback(null);
    setQuestoes([]);
  };

  const calcularMetricas = () => {
    const total = respostas.length;
    const acertos = respostas.filter(r => r.acertou).length;
    const percentual = Math.round((acertos / total) * 100);

    const porBloom = respostas.reduce((acc, r) => {
      acc[r.bloom] = (acc[r.bloom] || 0) + 1;
      return acc;
    }, {});

    const confusoes = respostas
      .filter(r => !r.acertou)
      .reduce((acc, r) => {
        acc[r.tipoConfusao] = (acc[r.tipoConfusao] || 0) + 1;
        return acc;
      }, {});

    return { total, acertos, percentual, porBloom, confusoes };
  };

  // TELA DE LOADING
  if (fase === 'loading') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-indigo-900 font-semibold">Carregando questões...</p>
        </div>
      </div>
    );
  }

  // TELA DE CONFIGURAÇÃO
  if (fase === 'config') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
        <div className="max-w-3xl mx-auto">
          <div className="bg-white rounded-2xl shadow-2xl p-8">
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold text-indigo-900 mb-2">MEDSTART</h1>
              <p className="text-gray-600">Sistema de Questões Integradoras</p>
            </div>

            <div className="bg-indigo-50 border-l-4 border-indigo-500 p-6 mb-8">
              <h2 className="font-bold text-lg text-indigo-900 mb-3 flex items-center gap-2">
                <AlertCircle />
                Configuração do Teste
              </h2>
              <ul className="space-y-2 text-gray-700">
                <li>✓ <strong>{bancaQuestoes.length} questões</strong> disponíveis</li>
                <li>✓ Integração: <strong>SOI, HAM, IESC</strong></li>
                <li>✓ Feedback imediato com explicação</li>
              </ul>
            </div>

            <button
              onClick={iniciarTeste}
              disabled={bancaQuestoes.length === 0}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white font-bold py-4 px-6 rounded-xl transition-all transform hover:scale-105 shadow-lg"
            >
              {bancaQuestoes.length === 0 ? 'Aguarde...' : `Iniciar Teste 🚀`}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // TELA DE APLICAÇÃO
  if (fase === 'aplicacao') {
    const questao = questoes[questaoAtual];

    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-2xl shadow-2xl p-8">
            <div className="flex justify-between items-center mb-6 pb-4 border-b">
              <div>
                <h2 className="text-2xl font-bold text-indigo-900">
                  Questão {questaoAtual + 1} de {questoes.length}
                </h2>
                <div className="flex gap-4 mt-2 text-sm">
                  <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full">
                    {questao.bloom}
                  </span>
                  <span className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full">
                    {questao.dificuldade}
                  </span>
                  <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full">
                    {questao.eixos}
                  </span>
                </div>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-indigo-600">
                  {Math.round(((questaoAtual) / questoes.length) * 100)}%
                </div>
                <div className="text-xs text-gray-500">Progresso</div>
              </div>
            </div>

            <div className="mb-8 bg-gray-50 p-6 rounded-xl">
              <p className="text-gray-800 leading-relaxed">{questao.enunciado}</p>
            </div>

            <div className="space-y-3 mb-8">
              {questao.alternativas.map((alt, idx) => (
                <button
                  key={idx}
                  onClick={() => !feedback && setRespostaSelecionada(idx)}
                  disabled={feedback !== null}
                  className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
                    feedback
                      ? idx === questao.correta
                        ? 'bg-green-50 border-green-500'
                        : idx === respostaSelecionada
                        ? 'bg-red-50 border-red-500'
                        : 'bg-gray-50 border-gray-200'
                      : respostaSelecionada === idx
                      ? 'bg-indigo-50 border-indigo-500'
                      : 'bg-white border-gray-300 hover:border-indigo-400 hover:bg-indigo-50'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span className="font-bold text-lg">
                      {String.fromCharCode(65 + idx)})
                    </span>
                    <span className="flex-1">{alt}</span>
                    {feedback && idx === questao.correta && <CheckCircle />}
                    {feedback && idx === respostaSelecionada && idx !== questao.correta && <XCircle />}
                  </div>
                </button>
              ))}
            </div>

            {feedback && (
              <div className={`mb-6 p-6 rounded-xl border-2 ${
                feedback.acertou
                  ? 'bg-green-50 border-green-500'
                  : 'bg-red-50 border-red-500'
              }`}>
                <h3 className="font-bold text-lg mb-2">
                  {feedback.acertou ? '✓ Correto!' : '✗ Incorreto'}
                </h3>
                <p className="text-gray-700 leading-relaxed">{feedback.explicacao}</p>
              </div>
            )}

            <div className="flex gap-4">
              {!feedback ? (
                <button
                  onClick={responder}
                  disabled={respostaSelecionada === null}
                  className={`flex-1 py-4 px-6 rounded-xl font-bold transition-all ${
                    respostaSelecionada === null
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg'
                  }`}
                >
                  Confirmar Resposta
                </button>
              ) : (
                <button
                  onClick={proximaQuestao}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 px-6 rounded-xl shadow-lg"
                >
                  {questaoAtual < questoes.length - 1 ? 'Próxima Questão →' : 'Ver Diagnóstico'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // TELA DE DIAGNÓSTICO
  if (fase === 'diagnostico') {
    const metricas = calcularMetricas();

    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-2xl shadow-2xl p-8">
            <div className="text-center mb-8">
              <div className="mx-auto mb-4"><Award /></div>
              <h1 className="text-3xl font-bold text-indigo-900 mb-2">Diagnóstico Cognitivo</h1>
              <p className="text-gray-600">Análise do seu desempenho</p>
            </div>

            <div className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl p-8 mb-8 text-center">
              <div className="text-6xl font-bold mb-2">{metricas.percentual}%</div>
              <div className="text-xl mb-4">
                {metricas.acertos} acertos de {metricas.total} questões
              </div>
              <div className="text-sm opacity-90">
                {metricas.percentual >= 70 ? '🎉 Excelente!' :
                 metricas.percentual >= 50 ? '👍 Bom trabalho!' :
                 '📚 Continue estudando!'}
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6 mb-8">
              <div className="bg-blue-50 p-6 rounded-xl">
                <h3 className="font-bold text-lg text-blue-900 mb-4 flex items-center gap-2">
                  <BookOpen /> Distribuição por Bloom
                </h3>
                <div className="space-y-2">
                  {Object.entries(metricas.porBloom).map(([bloom, qtd]) => (
                    <div key={bloom} className="flex justify-between">
                      <span>{bloom}</span>
                      <span className="bg-blue-200 px-3 py-1 rounded-full text-sm font-bold">
                        {qtd}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-orange-50 p-6 rounded-xl">
                <h3 className="font-bold text-lg text-orange-900 mb-4 flex items-center gap-2">
                  <TrendingUp /> Tipos de Confusão
                </h3>
                {Object.keys(metricas.confusoes).length === 0 ? (
                  <p className="text-center py-4">Nenhum erro! 🎯</p>
                ) : (
                  <div className="space-y-2">
                    {Object.entries(metricas.confusoes).map(([tipo, qtd]) => (
                      <div key={tipo} className="flex justify-between">
                        <span>{tipo}</span>
                        <span className="bg-orange-200 px-3 py-1 rounded-full text-sm font-bold">
                          {qtd}x
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <button
              onClick={reiniciar}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 px-6 rounded-xl shadow-lg flex items-center justify-center gap-2"
            >
              <RotateCcw /> Novo Teste
            </button>
          </div>
        </div>
      </div>
    );
  }
}

// Inicializa o React
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<MedstartApp />);