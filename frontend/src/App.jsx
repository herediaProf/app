// src/App.jsx
import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import Webcam from 'react-webcam';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
  LineChart, Line, Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis 
} from 'recharts';
import { 
  ShieldAlert, CheckCircle, GraduationCap, Camera, LayoutDashboard, Database, 
  AlertCircle, RefreshCw, User, ChevronRight, Award, TrendingUp 
} from 'lucide-react';

export default function App() {
  const [abaAtual, setAbaAtual] = useState('dashboard');
  const [dadosDashboard, setDadosDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [alunoSelecionado, setAlunoSelecionado] = useState(null);
  
  // Estados da Webcam
  const webcamRef = useRef(null);
  const [statusFace, setStatusFace] = useState("");
  const [tipoFeedback, setTipoFeedback] = useState("");

  useEffect(() => {
    axios.get('http://127.0.0.1:8000/api/dashboard/')
      .then(res => {
        setDadosDashboard(res.data);
        // Reseta qualquer seleção antiga para garantir que o clique funcione de forma limpa
        setAlunoSelecionado(null);
        setLoading(false);
      })
      .catch(err => {
        console.error("Erro ao carregar dados do Postgres", err);
        setLoading(false);
      });
  }, []);

  const capturarEVerificar = () => {
    if (webcamRef.current) {
      const imagemSrc = webcamRef.current.getScreenshot();
      if (!imagemSrc) {
        setStatusFace("Aguarde a inicialização da câmera.");
        setTipoFeedback("atencao");
        return;
      }
      setStatusFace("Processando biometria facial...");
      setTipoFeedback("processando");
      
      axios.post('http://127.0.0.1:8000/api/reconhecimento/', { imagem: imagemSrc })
        .then(res => {
          setStatusFace(res.data.mensagem);
          setTipoFeedback(res.data.status);
        })
        .catch(err => {
          setStatusFace("Erro ao conectar ao servidor de IA.");
          setTipoFeedback("erro");
        });
    }
  };

  return (
    <div className="flex h-screen bg-gray-100 font-sans select-none overflow-hidden">
      
      {/* Menu Lateral */}
      <div className="w-64 bg-slate-900 text-white flex flex-col justify-between shrink-0">
        <div className="p-5">
          <div className="flex items-center gap-2 text-indigo-400 font-bold text-xl mb-8">
            <GraduationCap size={28} />
            <span>Omega APP</span>
          </div>
          <nav className="space-y-2">
            <button 
              onClick={() => setAbaAtual('dashboard')}
              className={`flex items-center gap-3 w-full p-3 rounded transition-colors text-sm font-medium ${abaAtual === 'dashboard' ? 'bg-indigo-600 text-white shadow' : 'text-gray-400 hover:bg-slate-800'}`}
            >
              <LayoutDashboard size={20} /> Dashboard Geral
            </button>
            <button 
              onClick={() => setAbaAtual('alunos')}
              className={`flex items-center gap-3 w-full p-3 rounded transition-colors text-sm font-medium ${abaAtual === 'alunos' ? 'bg-indigo-600 text-white shadow' : 'text-gray-400 hover:bg-slate-800'}`}
            >
              <User size={20} /> Análise por Aluno
            </button>
            <button 
              onClick={() => setAbaAtual('face')}
              className={`flex items-center gap-3 w-full p-3 rounded transition-colors text-sm font-medium ${abaAtual === 'face' ? 'bg-indigo-600 text-white shadow' : 'text-gray-400 hover:bg-slate-800'}`}
            >
              <Camera size={20} /> Validação Biométrica
            </button>
          </nav>
        </div>
        <div className="p-4 bg-slate-950 flex items-center gap-2 text-xs text-emerald-400 font-mono tracking-wider">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <Database size={14} /> POSTGRESQL : 5434
        </div>
      </div>

      {/* Conteúdo Principal */}
      <div className="flex-1 overflow-y-auto p-8">
        {loading ? (
          <div className="flex flex-col gap-3 justify-center items-center h-full text-lg font-semibold text-gray-600">
            <RefreshCw className="animate-spin text-indigo-600" size={32} />
            <span>Carregando dados matemáticos estruturados...</span>
          </div>
        ) : abaAtual === 'dashboard' ? (
          
          /* ABA 1: DASHBOARD GERAL */
          <div>
            <h1 className="text-3xl font-extrabold text-slate-800 mb-2">Painel Analítico Pedagógico</h1>
            <p className="text-gray-600 mb-8">Visão macrofiliada das estatísticas calculadas via NumPy.</p>

            {dadosDashboard?.analise_preditiva_global && (
              <div className="bg-white border-l-4 border-indigo-600 rounded-r shadow-sm p-6 mb-8 flex items-start gap-4">
                <ShieldAlert className="text-indigo-600 shrink-0 mt-1" size={24} />
                <div>
                  <h3 className="text-lg font-bold text-slate-800">Motor de Tomada de Decisão Automatizado</h3>
                  <p className="text-slate-700 mt-1 font-medium">{dadosDashboard.analise_preditiva_global.tomada_de_decisao_sugerida}</p>
                  <div className="mt-3 flex gap-6 text-sm text-gray-500">
                    <span>Índice de Vulnerabilidade Global: <strong className="text-rose-600 font-mono">{dadosDashboard.analise_preditiva_global.indice_vulnerabilidade_geral}</strong></span>
                    <span>Amostragem: <strong>{dadosDashboard.analise_preditiva_global.total_alunos_avaliados} avaliações</strong></span>
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-white p-6 rounded-lg shadow-sm">
                <h3 className="text-md font-bold text-slate-700 mb-4">Aprovados vs Retidos por Disciplina</h3>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={dadosDashboard?.metricas_por_disciplina}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="disciplina" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="alunos_aprovados" name="Aprovados" fill="#10b981" />
                      <Bar dataKey="alunos_retidos" name="Retidos/Recuperação" fill="#f43f5e" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-sm">
                <h3 className="text-md font-bold text-slate-700 mb-4">Comportamento de Médias e Desvio Padrão</h3>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={dadosDashboard?.metricas_por_disciplina}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="disciplina" />
                      <YAxis domain={[0, 10]} />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="media_turma" name="Média da Turma" stroke="#4f46e5" strokeWidth={3} />
                      <Line type="monotone" dataKey="desvio_padrao" name="Desvio Padrão (Dispersão)" stroke="#f59e0b" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>

        ) : abaAtual === 'alunos' ? (
          
          /* ABA 2: ANÁLISE COMPORTAMENTAL ORGANIZADA EM CARDS E WIDGET MODAL */
          <div className="h-full flex flex-col">
            <div className="mb-6">
              <h1 className="text-3xl font-extrabold text-slate-800 mb-2">Desempenho por Aluno</h1>
              <p className="text-gray-600">Selecione o card de um estudante para abrir o painel integrado de competências analíticas.</p>
            </div>
            
            {/* Grid de Cards dos Alunos */}
            <div className="flex-1 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 pb-8 pr-2">
              {dadosDashboard?.alunos?.map(aluno => {
                const isAprovado = aluno.media_global >= 5.0;
                return (
                  <div
                    key={aluno.ra}
                    onClick={() => {
                      console.log("Aluno selecionado para o gráfico:", aluno);
                      setAlunoSelecionado(aluno);
                    }}
                    className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 cursor-pointer hover:shadow-md hover:border-indigo-300 transition-all flex flex-col justify-between group relative overflow-hidden h-40"
                  >
                    <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${isAprovado ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                    
                    <div>
                      <h3 className="text-sm font-bold text-slate-800 uppercase line-clamp-2 tracking-wide group-hover:text-indigo-600 transition-colors">
                        {aluno.nome}
                      </h3>
                      <p className="text-xs text-gray-400 font-mono mt-1">RA: {aluno.ra}</p>
                    </div>

                    <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-50">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-bold font-mono ${
                        isAprovado ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                      }`}>
                        Média: {aluno.media_global}
                      </span>
                      <span className="text-xs text-indigo-500 font-medium flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                        Análise <ChevronRight size={14} />
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* MODAL / WIDGET FLUTUANTE DE ANÁLISE CRÍTICA COM GRÁFICO PESSOAL */}
            {alunoSelecionado && (
              <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden">
                  
                  {/* Cabeçalho do Modal */}
                  <div className="bg-slate-900 text-white p-6 flex justify-between items-center border-b border-slate-800">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-indigo-500/20 text-indigo-400 rounded-xl">
                        <User size={24} />
                      </div>
                      <div>
                        <h2 className="text-xl font-bold uppercase tracking-wide">{alunoSelecionado.nome}</h2>
                        <p className="text-xs text-slate-400 font-mono mt-0.5">
                          RA: {alunoSelecionado.ra} | Classificação: <span className="text-indigo-400 font-bold">{alunoSelecionado.situacao}</span>
                        </p>
                      </div>
                    </div>
                    <button 
                      onClick={() => setAlunoSelecionado(null)}
                      className="text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 transition-colors text-xs font-bold font-mono px-4 py-2 rounded-xl border border-slate-700"
                    >
                      FECHAR ×
                    </button>
                  </div>

                  {/* Conteúdo Interno do Painel */}
                  <div className="p-6 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 gap-6 bg-slate-50">
                    
                    {/* Painel de Pareceres (Esquerda) */}
                    <div className="lg:col-span-4 flex flex-col gap-4 justify-start">
                      <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex items-center gap-4">
                        <div className="p-3 bg-amber-50 text-amber-500 rounded-xl">
                          <Award size={24} />
                        </div>
                        <div>
                          <div className="text-xs text-gray-400 font-bold uppercase tracking-wider">Média Geral Unificada</div>
                          <div className="text-2xl font-black text-slate-800 mt-0.5">{alunoSelecionado.media_global} <span className="text-xs text-gray-400 font-normal">/ 10.0</span></div>
                        </div>
                      </div>

                      <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                        <div className="flex items-center gap-3 text-indigo-600 mb-2">
                          <TrendingUp size={20} />
                          <span className="text-xs font-bold uppercase tracking-wider text-gray-400">Parecer Comportamental</span>
                        </div>
                        <p className="text-xs font-medium text-slate-600 leading-relaxed">
                          {alunoSelecionado.media_global >= 7.0 ? 'Performance de Excelência! O estudante demonstra alto domínio cognitivo nas competências analíticas e de desenvolvimento de código.' :
                           alunoSelecionado.media_global >= 5.0 ? 'Rendimento regular. Recomendado acompanhamento preventivo e reforço focado nas disciplinas que tangenciam a linha de corte.' :
                           'Atenção Crítica: Alto risco de retenção pedagógica. Recomenda-se acionar imediatamente o conselho de classe e plantão emergencial.'}
                        </p>
                      </div>

                      {/* Tabela de Notas de Apoio por Disciplina */}
                      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm space-y-2 flex-1">
                        <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Notas por Componente</div>
                        {alunoSelecionado.perfis_grafico?.map((item, idx) => (
                          <div key={idx} className="flex justify-between items-center text-xs border-b border-gray-50 pb-1 last:border-0 last:pb-0">
                            <span className="text-slate-600 font-medium truncate max-w-[180px]">{item.subject}</span>
                            <span className={`font-mono font-bold px-2 py-0.5 rounded ${item.A >= 5.0 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                              {item.A}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Bloco do Gráfico Penta Isolado Otimizado (Direita) */}
                    <div className="lg:col-span-8 bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col items-center justify-center min-h-[380px]">
                      <h4 className="text-xs font-bold text-slate-500 mb-4 uppercase tracking-widest text-center">
                        Mapeamento Geométrico de Competências Bimestrais
                      </h4>
                      
                      <div className="w-full h-[320px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <RadarChart cx="50%" cy="50%" outerRadius="75%" data={alunoSelecionado.perfis_grafico}>
                            <PolarGrid stroke="#cbd5e1" />
                            <PolarAngleAxis dataKey="subject" tick={{ fill: '#475569', fontSize: 10, fontWeight: 'bold' }} />
                            <PolarRadiusAxis angle={30} domain={[0, 10]} tick={{ fontSize: 9 }} />
                            
                            {/* Gráfico da nota real do aluno */}
                            <Radar name="Nota do Aluno" dataKey="A" stroke="#4f46e5" fill="#6366f1" fillOpacity={0.35} strokeWidth={2.5} />
                            
                            {/* Linha de corte estática em 5.0 */}
                            <Radar name="Linha de Média (5.0)" dataKey="B" stroke="#f43f5e" fill="none" strokeDasharray="4 4" strokeWidth={1.5} />
                            
                            <Tooltip />
                            <Legend wrapperStyle={{ fontSize: 11, pt: 4 }} />
                          </RadarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                  </div>
                </div>
              </div>
            )}
          </div>

        ) : (
          
          /* ABA 3: RECONHECIMENTO FACIAL */
          <div>
            <h1 className="text-3xl font-extrabold text-slate-800 mb-2">Módulo de Validação Facial</h1>
            <p className="text-gray-600 mb-8">Captura biométrica por webcam processada via OpenCV em tempo real.</p>
            
            <div className="bg-white p-8 rounded-lg shadow-sm text-center max-w-xl mx-auto">
              <div className="overflow-hidden rounded-lg mb-6 border-2 border-indigo-600 bg-slate-950 h-64 flex items-center justify-center relative shadow-inner">
                <Webcam
                  audio={false}
                  ref={webcamRef}
                  screenshotFormat="image/jpeg"
                  videoConstraints={{ width: 1280, height: 720, facingMode: "user" }}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 right-3 bg-indigo-600 text-white text-xs px-2 py-1 rounded font-mono shadow animate-pulse">LIVE</div>
              </div>
              
              <button 
                onClick={capturarEVerificar}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-6 py-3 rounded shadow transition-all w-full tracking-wide hover:scale-[1.01] active:scale-[0.99]"
              >
                Verificar Identidade do Aluno
              </button>

              {statusFace && (
                <div className={`mt-6 flex items-center gap-3 p-4 rounded border text-left font-medium transition-all ${
                  tipoFeedback === 'sucesso' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' :
                  tipoFeedback === 'atencao' ? 'bg-amber-50 border-amber-200 text-amber-800' :
                  tipoFeedback === 'processando' ? 'bg-indigo-50 border-indigo-200 text-indigo-800' :
                  'bg-rose-50 border-rose-200 text-rose-800'
                }`}>
                  {tipoFeedback === 'sucesso' && <CheckCircle className="text-emerald-600 shrink-0" size={22} />}
                  {tipoFeedback === 'atencao' && <AlertCircle className="text-amber-600 shrink-0" size={22} />}
                  {tipoFeedback === 'processando' && <RefreshCw className="text-indigo-600 shrink-0 animate-spin" size={22} />}
                  {tipoFeedback === 'erro' && <AlertCircle className="text-rose-600 shrink-0" size={22} />}
                  <span>{statusFace}</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}