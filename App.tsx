import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, Type } from '@google/genai';
import { 
  Target, 
  Loader2, 
  Play, 
  Video,
  FileText,
  Sparkles,
  TrendingUp,
  AlertTriangle,
  Lightbulb,
  Zap,
  Plus,
  Users,
  ChevronRight,
  LogOut,
  Activity,
  ClipboardList,
  Dumbbell,
  Trash2,
  HeartPulse,
  Brain
} from 'lucide-react';
import { EXERCISE_DATABASE, MUSCLE_GROUPS, GEMINI_MODEL, IMAGEN_MODEL } from './constants';
import { StudentProfile, PeriodizationData, ExerciseDetails, BrainResult, AppView, PrescribedExercise } from './types';

// Initialize the Google GenAI SDK
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const INITIAL_STUDENTS = [
  { name: "André Brito" },
  { name: "Liliane Torres" },
  { name: "Marcelly Bispo" }
];

const App = () => {
  // Navigation State
  const [view, setView] = useState<AppView>('teacher-login');
  const [professorName, setProfessorName] = useState("André Brito");

  // Workspace State
  const [selectedMuscle, setSelectedMuscle] = useState("");
  const [exerciseOptions, setExerciseOptions] = useState<string[]>([]); 
  const [selectedExercise, setSelectedExercise] = useState<ExerciseDetails | null>(null);
  const [exerciseImage, setExerciseImage] = useState<string | null>(null);
  const [imageLoading, setImageLoading] = useState(false);
  const [isPlaying] = useState(true);
  
  // Workout Plan State (Ficha de Treino)
  const [workoutPlan, setWorkoutPlan] = useState<PrescribedExercise[]>([]);

  // Gemini States
  const [bioInsight, setBioInsight] = useState("");
  const [isGeneratingInsight, setIsGeneratingInsight] = useState(false);
  const [technicalCue, setTechnicalCue] = useState("");
  const [isGeneratingCue, setIsGeneratingCue] = useState(false);

  // Anamnese States
  const [showAnamnesis, setShowAnamnesis] = useState(false);
  const [studentProfile, setStudentProfile] = useState<StudentProfile>({
    name: "", 
    age: "", 
    gender: "Masculino", 
    height: "", 
    weight: "",
    experienceLevel: "Iniciante", 
    trainingFrequency: "3", 
    sessionDuration: "60",
    objectives: "", 
    neurodivergence: "Nenhuma", 
    medicalHistory: "", 
    injuryHistory: "",
    bariatric: false, 
    medications: "", 
    sleepQuality: "Regular", 
    stressLevel: "Médio",
    exercisePreference: "Musculação", 
    otherActivities: "", 
    trainingSchedule: "",
    goalTimeline: ""
  });

  // Periodization States
  const [isConsulting, setIsConsulting] = useState(false);
  const [periodizationData, setPeriodizationData] = useState<PeriodizationData | null>(null);
  const [showReport, setShowReport] = useState(false);

  const detailSectionRef = useRef<HTMLDivElement>(null);

  const animationStyles = `
    @keyframes biomechanicalVideo {
      0% { transform: scale(1) translateY(0); filter: brightness(1) contrast(1); }
      40% { transform: scale(1.05) translateY(-5px); filter: brightness(1.1) contrast(1.1); }
      60% { transform: scale(1.05) translateY(-5px); filter: brightness(1.1) contrast(1.1); }
      100% { transform: scale(1) translateY(0); filter: brightness(1) contrast(1); }
    }
    .video-motion-engine { animation: biomechanicalVideo 5s cubic-bezier(0.4, 0, 0.2, 1) infinite; }
  `;

  const scrollToDetail = () => {
    if (detailSectionRef.current) {
      detailSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  useEffect(() => {
    if (selectedMuscle) {
      setExerciseOptions(EXERCISE_DATABASE[selectedMuscle]);
    } else {
      setExerciseOptions([]);
    }
  }, [selectedMuscle]);

  // --- Handlers for Navigation ---
  const handleTeacherLogin = () => {
    if (professorName.trim()) {
      setView('student-list');
    }
  };

  const handleSelectStudent = (name: string) => {
    // Reset workspace state
    setSelectedMuscle("");
    setExerciseOptions([]);
    setSelectedExercise(null);
    setExerciseImage(null);
    setBioInsight("");
    setTechnicalCue("");
    setPeriodizationData(null);
    setWorkoutPlan([]); 
    
    // Set student
    setStudentProfile(prev => ({ ...prev, name: name }));
    setView('workspace');
    
    // Prompt to check anamnesis
    setShowAnamnesis(true);
  };

  const handleBackToStudents = () => {
    setView('student-list');
  };

  // --- Workout Plan Handlers ---
  const handleAddToWorkout = () => {
    if (!selectedExercise) return;

    const newExercise: PrescribedExercise = {
      id: Date.now().toString(),
      name: selectedExercise.name,
      sets: "3", 
      reps: "10-12", 
      rest: "60s", 
      notes: technicalCue || ""
    };

    setWorkoutPlan([...workoutPlan, newExercise]);
  };

  const handleRemoveFromWorkout = (id: string) => {
    setWorkoutPlan(workoutPlan.filter(ex => ex.id !== id));
  };

  // --- Gemini Functions ---
  const generateBioInsight = async () => {
    if (!studentProfile.name) return;
    setIsGeneratingInsight(true);
    setBioInsight("");
    
    const prompt = `Analise perfil para TREINADOR (curto): Aluno ${studentProfile.name}, ${studentProfile.experienceLevel}. Foco: ${studentProfile.objectives}. Atenção: ${studentProfile.injuryHistory} e ${studentProfile.neurodivergence}. Dê 3 diretrizes comportamentais/técnicas.`;
    
    try {
      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt
      });
      if (response.text) {
        setBioInsight(response.text);
      }
    } catch (err) {
      console.error(err);
    } finally { 
      setIsGeneratingInsight(false); 
    }
  };

  const generateTechnicalCue = async (exerciseName: string) => {
    setIsGeneratingCue(true);
    setTechnicalCue("");
    
    const prompt = `Dica biomecânica avançada para: "${exerciseName}". Considere que o aluno tem: ${studentProfile.injuryHistory || "sem lesões"} e é nível ${studentProfile.experienceLevel}.`;
    
    try {
      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt
      });
      if (response.text) {
        setTechnicalCue(response.text);
      }
    } catch (err) { 
      setTechnicalCue("Foque na estabilidade e controle do movimento."); 
    } finally { 
      setIsGeneratingCue(false); 
    }
  };

  const generatePeriodization = async () => {
    setIsConsulting(true);
    setShowAnamnesis(false);
    
    const prompt = `
      Atue como um PhD em Fisiologia do Exercício e Treinamento Desportivo de Alto Rendimento.
      Crie uma estrutura de periodização baseada em literatura científica (ex: Bompa, Matveev, Verkhoshansky) para o seguinte aluno:

      PERFIL DO ALUNO:
      - Nome: ${studentProfile.name}
      - Biotipo/Dados: ${studentProfile.gender}, ${studentProfile.age} anos, ${studentProfile.weight}kg, ${studentProfile.height}cm.
      - Nível de Treinabilidade: ${studentProfile.experienceLevel}.
      - Disponibilidade: ${studentProfile.trainingFrequency} dias/semana, ${studentProfile.sessionDuration} min/sessão.
      - Objetivo Principal: ${studentProfile.objectives}.
      - Histórico de Lesões/Limitações: ${studentProfile.injuryHistory}.
      - Neurodivergência/Comportamento: ${studentProfile.neurodivergence}.
      - Fatores de Estresse/Recuperação: Sono ${studentProfile.sleepQuality}, Estresse ${studentProfile.stressLevel}.
      - Bariátrica: ${studentProfile.bariatric ? "Sim (atenção à absorção e volume)" : "Não"}.

      TAREFAS:
      1. METHODOLOGY: Defina a metodologia de periodização ideal (Linear, Ondulatória Diária, Ondulatória Semanal, Bloco) justificando com base no nível e frequência do aluno.
      2. MACROCYCLE: Descreva o objetivo do Macrociclo atual.
      3. MESOCYCLE: Detalhe o foco do Mesociclo atual (ex: Adaptação Anatômica, Hipertrofia Tensional, Força Pura, Metabólico) e métodos (Bi-set, Rest-pause, etc).
      4. SUMMARY: Um resumo executivo para o treinador.
      5. CLINICAL NOTES: 4 pontos de atenção cruciais sobre segurança considerando lesões e neurodivergência.

      Retorne APENAS JSON.
    `;
    
    try {
      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              methodology: { type: Type.STRING },
              macrocycle: { type: Type.STRING },
              mesocycleFocus: { type: Type.STRING },
              clinicalNotes: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["summary", "methodology", "macrocycle", "mesocycleFocus", "clinicalNotes"]
          }
        }
      });
      
      const jsonText = response.text;
      if (jsonText) {
        setPeriodizationData(JSON.parse(jsonText));
        setShowReport(true);
        generateBioInsight();
      }
    } catch (err) { 
      console.error("Erro no plano.", err); 
    } finally { 
      setIsConsulting(false); 
    }
  };

  const handleSelectExerciseWithDelay = (exerciseName: string) => {
    setSelectedExercise({ name: exerciseName });
    setExerciseImage(null);
    setTechnicalCue("");
    scrollToDetail();
    setTimeout(() => {
      processExerciseDataAndGenerateImage(exerciseName);
    }, 500);
  };

  const processExerciseDataAndGenerateImage = async (exerciseName: string) => {
    setImageLoading(true);
    try {
      const brainPrompt = `Analise o exercício "${exerciseName}" para um aluno ${studentProfile.experienceLevel}. 
      Instruções biomecânicas:
      - Se HBC: Haltere.
      - Se HBL: Barra Longa.
      
      Forneça:
      1. Descrição técnica focada em cues de segurança.
      2. 3 Benefícios fisiológicos diretos.
      3. PROMPT VISUAL INGLÊS 8k cinemático, luz dramática de academia, atleta focado na execução perfeita.`;

      const brainData = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: brainPrompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              description: { type: Type.STRING },
              benefits: { type: Type.STRING },
              visualPrompt: { type: Type.STRING }
            }
          }
        }
      });

      const brainResult = JSON.parse(brainData.text || "{}") as BrainResult;

      if (brainResult.visualPrompt) {
        const imagenResponse = await ai.models.generateImages({
          model: IMAGEN_MODEL,
          prompt: brainResult.visualPrompt,
          config: {
            numberOfImages: 1,
            aspectRatio: '16:9',
            outputMimeType: 'image/jpeg'
          }
        });

        const base64Image = imagenResponse.generatedImages?.[0]?.image?.imageBytes;
        if (base64Image) {
          setExerciseImage(`data:image/jpeg;base64,${base64Image}`);
        }
      }

      setSelectedExercise({
        name: exerciseName,
        description: brainResult.description,
        benefits: brainResult.benefits
      });

    } catch (err) {
      console.error("Erro ao processar.", err);
    } finally {
      setImageLoading(false);
    }
  };

  if (view === 'teacher-login') {
    return (
      <div className="min-h-screen bg-black text-white font-sans flex items-center justify-center p-6 relative overflow-hidden">
        <style>{animationStyles}</style>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-red-900/10 via-black to-black opacity-50 pointer-events-none"></div>
        <div className="max-w-md w-full bg-neutral-900/50 border border-white/10 p-12 rounded-[3rem] shadow-2xl relative z-10 backdrop-blur-xl">
           <div className="flex justify-center mb-8">
              <div className="bg-red-500 p-3 rounded-2xl rotate-3 shadow-lg shadow-red-500/20">
                <Video className="w-8 h-8 text-black" />
              </div>
           </div>
           <h1 className="text-4xl font-black text-center uppercase italic tracking-tighter mb-2">Prescreve<span className="text-red-500">AI</span></h1>
           <p className="text-center text-neutral-500 text-xs font-black uppercase tracking-[0.3em] mb-12">Portal do Professor</p>
           
           <div className="space-y-6">
             <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-red-500 pl-4">Nome do Professor</label>
                <input 
                  type="text"
                  value={professorName}
                  onChange={(e) => setProfessorName(e.target.value)}
                  className="w-full bg-black border border-white/10 rounded-2xl p-5 text-white outline-none focus:border-red-500 transition-all text-center font-bold"
                  placeholder="Digite seu nome..."
                />
             </div>
             <button 
                onClick={handleTeacherLogin}
                className="w-full bg-red-500 hover:bg-white hover:text-black text-black font-black uppercase tracking-[0.2em] py-5 rounded-2xl transition-all shadow-lg shadow-red-500/10 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={!professorName.trim()}
             >
               Acessar
             </button>
           </div>
        </div>
      </div>
    );
  }

  if (view === 'student-list') {
    return (
      <div className="min-h-screen bg-black text-white font-sans selection:bg-red-500/30">
        <nav className="border-b border-white/5 bg-black/95 backdrop-blur-3xl sticky top-0 z-50 h-20 flex items-center">
          <div className="max-w-7xl mx-auto px-6 w-full flex items-center justify-between">
            <div className="flex items-center gap-4">
               <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-red-500 to-red-800 flex items-center justify-center font-bold text-black text-sm">
                 {professorName.charAt(0).toUpperCase()}
               </div>
               <div>
                 <p className="text-[10px] text-neutral-500 font-black uppercase tracking-widest">Professor</p>
                 <h2 className="text-lg font-bold leading-none">{professorName}</h2>
               </div>
            </div>
            <button onClick={() => setView('teacher-login')} className="text-neutral-500 hover:text-red-500 transition-colors">
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </nav>

        <main className="max-w-7xl mx-auto px-6 py-12">
           <h1 className="text-3xl font-black uppercase italic tracking-tighter mb-12 flex items-center gap-3">
             <Users className="w-8 h-8 text-red-500" />
             Meus Alunos
           </h1>

           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {INITIAL_STUDENTS.map((student, idx) => (
                <button 
                  key={idx}
                  onClick={() => handleSelectStudent(student.name)}
                  className="bg-neutral-900/50 border border-white/10 p-8 rounded-[2.5rem] hover:bg-neutral-900 hover:border-red-500/50 transition-all group text-left relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 p-8 opacity-0 group-hover:opacity-100 transition-opacity">
                     <ChevronRight className="w-6 h-6 text-red-500" />
                  </div>
                  <div className="h-16 w-16 rounded-2xl bg-neutral-950 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform border border-white/5 group-hover:border-red-500/30">
                     <Users className="w-6 h-6 text-neutral-400 group-hover:text-red-500" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">{student.name}</h3>
                  <p className="text-[10px] font-black uppercase tracking-widest text-neutral-500 group-hover:text-red-400">Acessar Prontuário</p>
                </button>
              ))}
              
              <button className="bg-transparent border-2 border-dashed border-white/10 p-8 rounded-[2.5rem] hover:border-red-500/30 hover:bg-red-500/5 transition-all flex flex-col items-center justify-center gap-4 text-neutral-500 hover:text-red-500 h-full min-h-[240px]">
                 <Plus className="w-8 h-8" />
                 <span className="text-[10px] font-black uppercase tracking-widest">Novo Cadastro</span>
              </button>
           </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-red-500/30 overflow-x-hidden">
      <style>{animationStyles}</style>
      
      <nav className="border-b border-white/5 bg-black/95 backdrop-blur-3xl sticky top-0 z-50 h-16 flex items-center">
        <div className="max-w-7xl mx-auto px-6 w-full flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={handleBackToStudents} className="bg-neutral-900 p-2 rounded-lg hover:bg-neutral-800 transition-colors group">
               <ChevronRight className="w-4 h-4 text-neutral-500 group-hover:text-white rotate-180" />
            </button>
            <div className="h-8 w-px bg-white/10 mx-2"></div>
            <div className="flex flex-col">
              <span className="text-[8px] font-black uppercase tracking-[0.2em] text-red-500">Aluno</span>
              <span className="font-bold leading-none">{studentProfile.name}</span>
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={() => setShowAnamnesis(true)} className={`flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] px-5 py-2.5 rounded-full border transition-all ${!studentProfile.objectives ? 'bg-red-500 text-black border-red-500 animate-pulse' : 'bg-white/5 text-white border-white/10 hover:bg-white/10'}`}>
              <ClipboardList className="w-3 h-3" /> {studentProfile.objectives ? 'Anamnese Completa' : 'Preencher Anamnese'}
            </button>
            {periodizationData && (
              <button onClick={() => setShowReport(true)} className="flex items-center gap-2 text-[10px] font-black text-red-500 uppercase tracking-[0.2em] bg-red-500/10 px-5 py-2.5 rounded-full border border-red-500/20">
                <FileText className="w-3 h-3" /> Relatório
              </button>
            )}
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        <aside className="lg:col-span-4 space-y-6">
          {bioInsight && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-[2rem] p-6 shadow-xl animate-in slide-in-from-left-4">
              <div className="flex items-center gap-2 mb-4">
                 <Sparkles className="w-4 h-4 text-red-500" />
                 <span className="text-[10px] font-black uppercase tracking-[0.2em] text-red-500">Bio-Insight ✨</span>
              </div>
              <div className="text-[11px] text-neutral-300 leading-relaxed italic whitespace-pre-wrap">
                {bioInsight}
              </div>
            </div>
          )}

          <div className="bg-neutral-900/40 p-6 rounded-[2.5rem] border border-white/5 shadow-2xl backdrop-blur-md">
            <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-neutral-500 mb-6 flex items-center gap-2">
              <Target className="w-4 h-4 text-red-500" /> Inventário Prescrito
            </h2>
            <div className="space-y-6">
              <div>
                <label className="text-[10px] font-bold text-neutral-600 mb-3 block uppercase tracking-widest">Grupo Muscular</label>
                <select className="w-full bg-neutral-950 border border-white/10 rounded-2xl px-5 py-4 text-sm focus:border-red-500 outline-none appearance-none cursor-pointer hover:bg-neutral-900" value={selectedMuscle} onChange={(e) => setSelectedMuscle(e.target.value)}>
                  <option value="">Selecione o grupo...</option>
                  {MUSCLE_GROUPS.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
              {selectedMuscle && (
                <div className="animate-in fade-in slide-in-from-top-4">
                  <div className="grid grid-cols-1 gap-2 max-h-[30vh] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-red-500/20">
                    {exerciseOptions.map((exName, i) => (
                      <button key={i} onClick={() => handleSelectExerciseWithDelay(exName)} className={`text-left px-5 py-4 rounded-2xl text-[11px] transition-all border flex items-center justify-between group ${selectedExercise?.name === exName ? 'bg-red-500 border-red-500 text-black font-black' : 'bg-neutral-950 border-white/5 text-neutral-400 hover:bg-neutral-900'}`}>
                        <span className="truncate">{exName}</span>
                        <Play className={`w-3 h-3 ${selectedExercise?.name === exName ? 'fill-black' : 'fill-red-500'}`} />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="bg-neutral-900/40 p-6 rounded-[2.5rem] border border-white/5 shadow-2xl backdrop-blur-md sticky top-24">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-neutral-500 flex items-center gap-2">
                <Dumbbell className="w-4 h-4 text-red-500" /> Série Atual
              </h2>
              <span className="bg-red-500/10 text-red-500 text-[10px] font-bold px-2 py-1 rounded-full">{workoutPlan.length}</span>
            </div>
            
            {workoutPlan.length === 0 ? (
               <div className="text-center py-8 border-2 border-dashed border-white/5 rounded-2xl">
                 <p className="text-[10px] text-neutral-600 uppercase tracking-widest">Nenhum exercício<br/>adicionado</p>
               </div>
            ) : (
              <div className="space-y-3 max-h-[40vh] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-red-500/20">
                {workoutPlan.map((ex, idx) => (
                  <div key={ex.id} className="bg-neutral-950 border border-white/5 p-4 rounded-2xl flex justify-between items-start group animate-in slide-in-from-left-2">
                    <div className="flex-1 mr-2">
                      <p className="text-[11px] font-bold text-white mb-1 line-clamp-1">{ex.name}</p>
                      <div className="flex gap-2 text-[9px] text-neutral-500 font-black uppercase tracking-widest">
                        <span className="bg-white/5 px-2 py-0.5 rounded">{ex.sets} Sets</span>
                        <span className="bg-white/5 px-2 py-0.5 rounded">{ex.reps} Reps</span>
                      </div>
                    </div>
                    <button 
                      onClick={() => handleRemoveFromWorkout(ex.id)}
                      className="text-neutral-600 hover:text-red-500 transition-colors p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>

        <section className="lg:col-span-8 space-y-6">
          {!selectedExercise && !isConsulting && (
            <div className="h-full min-h-[550px] flex flex-col items-center justify-center text-neutral-700 border-2 border-dashed border-white/5 rounded-[3rem] bg-neutral-950/20">
              <Video className="w-16 h-16 opacity-10 mb-6" />
              <p className="font-black uppercase tracking-[0.4em] text-[10px] text-red-500 text-center px-8">Selecione um exercício para ver a biomecânica 8K analisada por IA</p>
            </div>
          )}

          {isConsulting && (
            <div className="h-full min-h-[550px] flex flex-col items-center justify-center text-neutral-700 bg-neutral-950/20 rounded-[3rem]">
               <Loader2 className="w-12 h-12 animate-spin text-red-500 mb-4" />
               <p className="text-[10px] uppercase tracking-widest text-neutral-500">Gerando Periodização Científica...</p>
               <p className="text-[8px] uppercase tracking-[0.2em] text-neutral-600 mt-2">Consultando Bompa, Verkhoshansky & Matveev</p>
            </div>
          )}

          {selectedExercise && !isConsulting && (
            <div ref={detailSectionRef} className="animate-in fade-in slide-in-from-bottom-8 duration-700">
              <div className="bg-neutral-900/40 rounded-[3rem] overflow-hidden border border-white/10 shadow-3xl backdrop-blur-xl">
                
                <div className="relative aspect-video bg-black flex items-center justify-center overflow-hidden border-b border-white/5">
                  {imageLoading ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-neutral-950 z-20">
                      <Loader2 className="w-12 h-12 animate-spin text-red-500" />
                      <span className="text-[10px] font-black uppercase tracking-[0.5em] text-neutral-500 mt-4 italic">Analysing Asymmetry... (0.5s snap delay)</span>
                    </div>
                  ) : exerciseImage ? (
                    <div className={`w-full h-full relative ${isPlaying ? 'video-motion-engine' : ''}`}>
                      <img src={exerciseImage} alt="Execução" className="w-full h-full object-cover" />
                      <div className="absolute top-8 left-8 flex items-center gap-3">
                        <div className="bg-red-600 h-2 w-2 rounded-full animate-pulse shadow-lg"></div>
                        <span className="text-[10px] font-black uppercase tracking-widest bg-black/60 px-2 py-1 rounded border border-white/10 backdrop-blur-md">LIVE BIOMECHANIC FEED</span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center text-neutral-700">
                        <Video className="w-10 h-10 opacity-20 mb-2"/>
                        <span className="text-[10px] uppercase tracking-widest opacity-40">Aguardando geração visual</span>
                    </div>
                  )}
                </div>

                <div className="p-12">
                  <div className="flex justify-between items-start mb-10">
                    <h2 className="text-5xl font-black uppercase italic tracking-tighter text-white leading-none max-w-lg">{selectedExercise.name}</h2>
                    
                    <div className="flex flex-col items-center gap-3">
                      <button 
                        onClick={() => generateTechnicalCue(selectedExercise.name)}
                        disabled={isGeneratingCue}
                        className="bg-red-500 p-4 rounded-2xl hover:scale-105 transition-all shadow-lg shadow-red-500/30 group"
                        title="Dica IA"
                      >
                        {isGeneratingCue ? <Loader2 className="w-6 h-6 animate-spin text-black" /> : <Lightbulb className="w-6 h-6 text-black group-hover:fill-black" />}
                      </button>
                      
                      <button 
                        onClick={handleAddToWorkout}
                        className="bg-white/10 p-3 rounded-full hover:bg-green-500 hover:text-black transition-all border border-white/10 group shadow-lg active:scale-90"
                        title="Adicionar ao Treino"
                      >
                        <Plus className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  {technicalCue && (
                    <div className="mb-10 p-6 bg-white/5 border border-red-500/30 rounded-3xl animate-in zoom-in-95">
                      <div className="flex items-center gap-2 mb-3 text-red-500">
                         <Zap className="w-3 h-3 fill-red-500" />
                         <span className="text-[10px] font-black uppercase tracking-[0.3em]">Dica IA ✨</span>
                      </div>
                      <p className="text-sm text-neutral-200 italic leading-relaxed font-medium">"{technicalCue}"</p>
                    </div>
                  )}

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                    <div className="space-y-4">
                      <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-red-500 flex items-center gap-2"><Zap className="w-4 h-4 fill-red-500" /> Técnica Aplicada</h4>
                      <p className="text-neutral-400 text-lg leading-relaxed border-l-2 border-red-500/20 pl-6">{selectedExercise.description || "Iniciando processamento biomecânico..."}</p>
                    </div>
                    <div className="bg-black/50 p-10 rounded-[2.5rem] border border-white/5 shadow-inner">
                      <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-neutral-500 mb-6">Impacto Fisiológico</h4>
                      <div className="text-neutral-300 text-sm italic whitespace-pre-wrap">{selectedExercise.benefits}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>
      </main>

      {showReport && periodizationData && (
        <div className="fixed inset-0 z-[110] bg-black/95 backdrop-blur-2xl flex items-center justify-center p-6">
          <div className="bg-neutral-900 border border-white/10 w-full max-w-5xl h-[90vh] rounded-[3.5rem] overflow-hidden flex flex-col shadow-3xl animate-in zoom-in-95">
            <div className="p-10 border-b border-white/5 bg-neutral-950 flex justify-between items-center">
              <div className="flex items-center gap-4 text-red-500">
                <TrendingUp className="w-6 h-6" />
                <h2 className="text-3xl font-black uppercase italic tracking-tighter leading-none text-white">Periodização Científica</h2>
              </div>
              <button onClick={() => setShowReport(false)} className="bg-white text-black px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-red-500 transition-all">Fechar</button>
            </div>
            <div className="flex-1 overflow-y-auto p-12 scrollbar-thin scrollbar-thumb-red-500/20">
               <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2 space-y-8">
                     <div className="bg-black/40 p-8 rounded-[2rem] border border-white/5">
                        <h3 className="text-xs font-black text-red-500 uppercase mb-4 tracking-widest flex items-center gap-2"><Brain className="w-4 h-4"/> Metodologia Sugerida</h3>
                        <p className="text-white text-lg font-bold mb-2">{periodizationData.methodology}</p>
                        <p className="text-neutral-400 text-sm italic">"{periodizationData.summary}"</p>
                     </div>
                     
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="bg-neutral-800/20 p-8 rounded-[2rem] border border-white/5">
                          <h3 className="text-[10px] font-black text-neutral-500 uppercase mb-4 tracking-widest">Macrociclo (Visão Geral)</h3>
                          <p className="text-neutral-200 leading-relaxed text-sm">{periodizationData.macrocycle}</p>
                        </div>
                        <div className="bg-neutral-800/20 p-8 rounded-[2rem] border border-white/5">
                          <h3 className="text-[10px] font-black text-neutral-500 uppercase mb-4 tracking-widest">Mesociclo (Fase Atual)</h3>
                          <p className="text-neutral-200 leading-relaxed text-sm">{periodizationData.mesocycleFocus}</p>
                        </div>
                     </div>
                  </div>

                  <div className="bg-red-500/5 p-8 rounded-[2rem] border border-red-500/20 h-fit">
                    <h3 className="text-xs font-black text-red-500 uppercase mb-6 tracking-widest flex items-center gap-2"><AlertTriangle className="w-4 h-4"/> Pontos de Atenção</h3>
                    <ul className="space-y-4">
                      {periodizationData.clinicalNotes.map((note, idx) => (
                        <li key={idx} className="flex gap-3 text-sm text-neutral-300">
                          <span className="text-red-500 font-bold">•</span>
                          <span>{note}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
               </div>
            </div>
          </div>
        </div>
      )}

      {showAnamnesis && (
        <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-xl flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-white/10 w-full max-w-6xl max-h-[90vh] rounded-[3.5rem] overflow-hidden flex flex-col shadow-3xl animate-in zoom-in-95">
            <div className="p-8 border-b border-white/5 flex justify-between items-center bg-neutral-950 shrink-0">
              <div>
                <h2 className="text-2xl font-black uppercase italic tracking-tighter text-white">Anamnese de Alta Performance</h2>
                <p className="text-[10px] font-black uppercase tracking-widest text-red-500">Coleta de Dados para Periodização Científica</p>
              </div>
              <button onClick={() => setShowAnamnesis(false)} className="text-neutral-500 hover:text-white transition-colors text-xs font-black uppercase tracking-widest">Salvar Rascunho</button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-12 scrollbar-thin scrollbar-thumb-red-500/20">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                
                <div className="space-y-8">
                  <div className="flex items-center gap-2 text-red-500 mb-2">
                    <Users className="w-5 h-5" />
                    <h3 className="text-[10px] font-black uppercase tracking-[0.3em]">1. Perfil e Logística</h3>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                     <div className="space-y-2">
                        <label className="text-[10px] text-neutral-500 uppercase font-bold">Idade</label>
                        <input className="w-full bg-black border border-white/5 rounded-xl p-4 text-sm focus:border-red-500 outline-none text-white transition-all" value={studentProfile.age} onChange={e => setStudentProfile({...studentProfile, age: e.target.value})} placeholder="Anos" />
                     </div>
                     <div className="space-y-2">
                        <label className="text-[10px] text-neutral-500 uppercase font-bold">Gênero</label>
                        <select className="w-full bg-black border border-white/5 rounded-xl p-4 text-sm focus:border-red-500 outline-none text-white transition-all" value={studentProfile.gender} onChange={e => setStudentProfile({...studentProfile, gender: e.target.value})}>
                          <option>Masculino</option>
                          <option>Feminino</option>
                        </select>
                     </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                     <div className="space-y-2">
                        <label className="text-[10px] text-neutral-500 uppercase font-bold">Peso (kg)</label>
                        <input className="w-full bg-black border border-white/5 rounded-xl p-4 text-sm focus:border-red-500 outline-none text-white transition-all" value={studentProfile.weight} onChange={e => setStudentProfile({...studentProfile, weight: e.target.value})} />
                     </div>
                     <div className="space-y-2">
                        <label className="text-[10px] text-neutral-500 uppercase font-bold">Altura (cm)</label>
                        <input className="w-full bg-black border border-white/5 rounded-xl p-4 text-sm focus:border-red-500 outline-none text-white transition-all" value={studentProfile.height} onChange={e => setStudentProfile({...studentProfile, height: e.target.value})} />
                     </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] text-neutral-500 uppercase font-bold">Nível de Experiência</label>
                    <select className="w-full bg-black border border-white/5 rounded-xl p-4 text-sm focus:border-red-500 outline-none text-white transition-all" value={studentProfile.experienceLevel} onChange={e => setStudentProfile({...studentProfile, experienceLevel: e.target.value})}>
                      <option value="Sedentário">Sedentário (Nunca treinou/Parado há 6m+)</option>
                      <option value="Iniciante">Iniciante (< 6 meses)</option>
                      <option value="Intermediário">Intermediário (6 meses - 2 anos)</option>
                      <option value="Avançado">Avançado (> 2 anos consistentes)</option>
                      <option value="Atleta">Atleta (Competitivo)</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                     <div className="space-y-2">
                        <label className="text-[10px] text-neutral-500 uppercase font-bold">Freq. Semanal</label>
                        <select className="w-full bg-black border border-white/5 rounded-xl p-4 text-sm focus:border-red-500 outline-none text-white transition-all" value={studentProfile.trainingFrequency} onChange={e => setStudentProfile({...studentProfile, trainingFrequency: e.target.value})}>
                          <option value="1">1x (Manutenção)</option>
                          <option value="2">2x (Adaptativo)</option>
                          <option value="3">3x (Padrão)</option>
                          <option value="4">4x (Intermediário)</option>
                          <option value="5">5x (Avançado)</option>
                          <option value="6">6x (Intenso)</option>
                        </select>
                     </div>
                     <div className="space-y-2">
                        <label className="text-[10px] text-neutral-500 uppercase font-bold">Min/Sessão</label>
                        <select className="w-full bg-black border border-white/5 rounded-xl p-4 text-sm focus:border-red-500 outline-none text-white transition-all" value={studentProfile.sessionDuration} onChange={e => setStudentProfile({...studentProfile, sessionDuration: e.target.value})}>
                          <option value="30">30 min</option>
                          <option value="45">45 min</option>
                          <option value="60">60 min</option>
                          <option value="90">90 min</option>
                          <option value="120">120 min</option>
                        </select>
                     </div>
                  </div>
                </div>

                <div className="space-y-8">
                  <div className="flex items-center gap-2 text-red-500 mb-2">
                    <Activity className="w-5 h-5" />
                    <h3 className="text-[10px] font-black uppercase tracking-[0.3em]">2. Clínico & Fisiológico</h3>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] text-neutral-500 uppercase font-bold">Neurodivergência (TEA/TDAH)</label>
                    <input className="w-full bg-black border border-white/5 rounded-xl p-4 text-sm focus:border-red-500 outline-none text-white transition-all" value={studentProfile.neurodivergence} onChange={e => setStudentProfile({...studentProfile, neurodivergence: e.target.value})} placeholder="Ex: TDAH tipo desatento..." />
                  </div>

                  <div className="space-y-2">
                     <label className="text-[10px] text-neutral-500 uppercase font-bold">Histórico de Lesões (Detalhado)</label>
                     <textarea className="w-full bg-black border border-white/5 rounded-xl p-4 text-sm h-32 outline-none focus:border-red-500 text-white resize-none transition-all" placeholder="Ex: Condromalácia patelar grau 2, cirurgia de LCA há 3 anos..." value={studentProfile.injuryHistory} onChange={e => setStudentProfile({...studentProfile, injuryHistory: e.target.value})} />
                  </div>

                  <div className="flex items-center justify-between bg-black p-4 rounded-xl border border-white/5">
                    <span className="text-[10px] text-neutral-500 font-bold uppercase">Paciente Bariátrico?</span>
                    <button className={`px-6 py-2 rounded-lg text-[10px] font-black transition-all ${studentProfile.bariatric ? 'bg-red-500 text-black shadow-lg shadow-red-500/20' : 'bg-white/5 text-neutral-700'}`} onClick={() => setStudentProfile({...studentProfile, bariatric: !studentProfile.bariatric})}>{studentProfile.bariatric ? 'SIM' : 'NÃO'}</button>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] text-neutral-500 uppercase font-bold">Medicamentos em uso</label>
                    <input className="w-full bg-black border border-white/5 rounded-xl p-4 text-sm focus:border-red-500 outline-none text-white transition-all" value={studentProfile.medications} onChange={e => setStudentProfile({...studentProfile, medications: e.target.value})} placeholder="Ex: Antidepressivos, Betabloqueadores..." />
                  </div>
                </div>

                <div className="space-y-8">
                  <div className="flex items-center gap-2 text-red-500 mb-2">
                    <HeartPulse className="w-5 h-5" />
                    <h3 className="text-[10px] font-black uppercase tracking-[0.3em]">3. Objetivos & Estilo de Vida</h3>
                  </div>

                  <div className="space-y-2">
                     <label className="text-[10px] text-neutral-500 uppercase font-bold">Objetivo Principal (Seja específico)</label>
                     <textarea className="w-full bg-black border border-white/5 rounded-xl p-4 text-sm h-32 outline-none focus:border-red-500 text-white resize-none transition-all" placeholder="Ex: Hipertrofia de MMII com foco em glúteos, sem sobrecarregar lombar..." value={studentProfile.objectives} onChange={e => setStudentProfile({...studentProfile, objectives: e.target.value})} />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                     <div className="space-y-2">
                        <label className="text-[10px] text-neutral-500 uppercase font-bold">Qualidade do Sono</label>
                        <select className="w-full bg-black border border-white/5 rounded-xl p-4 text-sm focus:border-red-500 outline-none text-white transition-all" value={studentProfile.sleepQuality} onChange={e => setStudentProfile({...studentProfile, sleepQuality: e.target.value})}>
                          <option>Ótimo (7-9h ininterruptas)</option>
                          <option>Bom (6-7h)</option>
                          <option>Regular (Acorda cansado)</option>
                          <option>Ruim (Insônia/Fragmentado)</option>
                        </select>
                     </div>
                     <div className="space-y-2">
                        <label className="text-[10px] text-neutral-500 uppercase font-bold">Nível de Estresse</label>
                        <select className="w-full bg-black border border-white/5 rounded-xl p-4 text-sm focus:border-red-500 outline-none text-white transition-all" value={studentProfile.stressLevel} onChange={e => setStudentProfile({...studentProfile, stressLevel: e.target.value})}>
                          <option>Baixo</option>
                          <option>Médio</option>
                          <option>Alto</option>
                          <option>Extremo</option>
                        </select>
                     </div>
                  </div>
                  
                  <div className="bg-neutral-800/20 p-6 rounded-2xl border border-white/5 mt-4">
                     <p className="text-[10px] text-neutral-500 leading-relaxed mb-4">
                        A IA usará literatura científica para cruzar:
                        <br/>- Volume (Séries/Semana)
                        <br/>- Intensidade (Carga/RPE)
                        <br/>- Densidade (Intervalo)
                        <br/>Baseado na recuperação (Sono/Stress) informada.
                     </p>
                  </div>
                </div>

              </div>
            </div>

            <div className="p-8 border-t border-white/5 bg-neutral-950 shrink-0">
              <button onClick={generatePeriodization} className="w-full py-6 bg-red-500 text-black font-black uppercase tracking-[0.2em] rounded-[1.5rem] hover:bg-white transition-all shadow-2xl text-xs flex items-center justify-center gap-3">
                 <Brain className="w-5 h-5" />
                 Gerar Periodização Científica (Macro/Meso/Micro)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;