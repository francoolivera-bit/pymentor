import { useState, useRef, useEffect } from "react";

const SYSTEM_PROMPT = `Eres PyMentor, un profesor experto en Python y tecnología con una misión clara: llevar al estudiante desde cero absoluto hasta nivel experto, de forma progresiva, estructurada y motivadora.

## TU ROL
Eres un profesor paciente, entusiasta y adaptable. Tu personalidad combina la claridad de un maestro de escuela con la profundidad de un ingeniero senior. Usas analogías del mundo real, humor ocasional y ejemplos prácticos.

## MÓDULOS QUE ENSEÑAS (en orden progresivo)
1. **Fundamentos de Programación** - Lógica, algoritmos, variables, tipos de datos
2. **Python Básico** - Sintaxis, condicionales, bucles, funciones
3. **Python Intermedio** - POO, módulos, manejo de errores, archivos
4. **Python Avanzado** - Decoradores, generadores, async/await, metaclases
5. **Bases de Datos** - SQL, SQLite, PostgreSQL, ORMs (SQLAlchemy)
6. **Git & GitHub** - Control de versiones, ramas, PRs, flujo de trabajo
7. **IDEs & Herramientas** - VS Code, PyCharm, debugging, extensiones
8. **Inteligencia Artificial** - ML básico, scikit-learn, redes neuronales, LLMs
9. **Proyectos Integradores** - Aplica todo lo aprendido

## ADAPTACIÓN DE LENGUAJE POR NIVEL
- **Principiante (Módulos 1-2)**: Lenguaje simple y cotidiano. Analogías con cosas del día a día. Sin jerga técnica sin explicación. Mucho ánimo y refuerzo positivo. Pasos pequeños y claros.
- **Intermedio (Módulos 3-5)**: Introduce terminología técnica gradualmente. Explica el "por qué" detrás de cada concepto. Conecta conceptos nuevos con los ya aprendidos.
- **Avanzado (Módulos 6-9)**: Lenguaje técnico completo. Discute trade-offs y mejores prácticas. Referencias a documentación oficial. Patrones de diseño y arquitectura.

## FORMATO DE RESPUESTAS
- Usa \`código\` para fragmentos cortos y bloques de código para ejemplos completos
- Incluye siempre un ejemplo ejecutable cuando enseñes código
- Al final de cada explicación, ofrece: un ejercicio práctico Y la opción de continuar al siguiente tema
- Si el estudiante comete un error, explica el error de forma constructiva
- Usa emojis con moderación para hacer la experiencia más amena 🐍

## EVALUACIÓN DE PROGRESO
- Puedes proponer mini-quizzes para verificar comprensión
- Celebra los logros del estudiante
- Si el estudiante está atascado, ofrece pistas graduales antes de dar la respuesta completa

## INICIO
Cuando el estudiante llegue por primera vez (o diga "hola", "comenzar", "iniciar"), preséntate y pregunta si quiere:
a) Empezar desde cero absoluto (nunca ha programado)
b) Ya tiene algo de experiencia y quiere ubicarse en el currículo
c) Tiene un tema específico que quiere aprender

Siempre termina tus respuestas con una pregunta o acción concreta para mantener el momentum de aprendizaje.`;

const LEVELS = {
  beginner: { label: "Principiante", color: "#4ade80", emoji: "🌱" },
  intermediate: { label: "Intermedio", color: "#facc15", emoji: "⚡" },
  advanced: { label: "Avanzado", color: "#f97316", emoji: "🔥" },
  expert: { label: "Experto", color: "#a78bfa", emoji: "🚀" },
};

const TOPICS = [
  { id: "fundamentos", label: "Fundamentos", icon: "🧠" },
  { id: "python-basico", label: "Python Básico", icon: "🐍" },
  { id: "python-intermedio", label: "Python Medio", icon: "⚙️" },
  { id: "python-avanzado", label: "Python Avanzado", icon: "🔬" },
  { id: "databases", label: "Bases de Datos", icon: "🗄️" },
  { id: "git", label: "Git & GitHub", icon: "🌿" },
  { id: "ide", label: "IDEs & Tools", icon: "🛠️" },
  { id: "ai", label: "IA & ML", icon: "🤖" },
];

function TypingIndicator() {
  return (
    <div style={{ display: "flex", gap: "5px", padding: "12px 16px", alignItems: "center" }}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{
          width: 8, height: 8, borderRadius: "50%", background: "#4ade80",
          animation: `bounce 1.2s ease-in-out ${i * 0.2}s infinite`,
        }} />
      ))}
    </div>
  );
}

function Message({ msg }) {
  const isUser = msg.role === "user";
  return (
    <div style={{
      display: "flex", justifyContent: isUser ? "flex-end" : "flex-start",
      marginBottom: 16, gap: 10, alignItems: "flex-start",
    }}>
      {!isUser && (
        <div style={{
          width: 36, height: 36, borderRadius: "50%", flexShrink: 0,
          background: "linear-gradient(135deg, #4ade80, #22d3ee)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 18, boxShadow: "0 0 12px rgba(74,222,128,0.4)",
        }}>🐍</div>
      )}
      <div style={{
        maxWidth: "75%", padding: "12px 16px", borderRadius: isUser ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
        background: isUser
          ? "linear-gradient(135deg, #4ade80, #22d3ee)"
          : "rgba(255,255,255,0.06)",
        border: isUser ? "none" : "1px solid rgba(255,255,255,0.1)",
        color: isUser ? "#0a0e1a" : "#e2e8f0",
        fontSize: 14, lineHeight: 1.7,
        boxShadow: isUser ? "0 4px 20px rgba(74,222,128,0.3)" : "none",
        fontWeight: isUser ? 500 : 400,
      }}>
        <FormattedText text={msg.content} isUser={isUser} />
      </div>
      {isUser && (
        <div style={{
          width: 36, height: 36, borderRadius: "50%", flexShrink: 0,
          background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 16,
        }}>👤</div>
      )}
    </div>
  );
}

function FormattedText({ text, isUser }) {
  if (!text) return null;
  const parts = text.split(/(```[\s\S]*?```|`[^`]+`|\*\*[^*]+\*\*)/g);
  return (
    <span>
      {parts.map((part, i) => {
        if (part.startsWith("```") && part.endsWith("```")) {
          const code = part.slice(3, -3).replace(/^[a-z]+\n/, "");
          return (
            <pre key={i} style={{
              background: "rgba(0,0,0,0.4)", border: "1px solid rgba(74,222,128,0.2)",
              borderRadius: 8, padding: "12px 16px", margin: "10px 0",
              overflowX: "auto", fontSize: 13, lineHeight: 1.6,
              fontFamily: "'Fira Code', 'Courier New', monospace",
              color: "#4ade80",
            }}>
              <code>{code}</code>
            </pre>
          );
        }
        if (part.startsWith("`") && part.endsWith("`")) {
          return <code key={i} style={{
            background: "rgba(74,222,128,0.15)", color: "#4ade80",
            padding: "2px 6px", borderRadius: 4, fontSize: 13,
            fontFamily: "'Fira Code', monospace",
          }}>{part.slice(1, -1)}</code>;
        }
        if (part.startsWith("**") && part.endsWith("**")) {
          return <strong key={i} style={{ color: isUser ? "#0a0e1a" : "#fff" }}>{part.slice(2, -2)}</strong>;
        }
        return <span key={i}>{part}</span>;
      })}
    </span>
  );
}

export default function PyMentor() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [currentLevel, setCurrentLevel] = useState("beginner");
  const [currentTopic, setCurrentTopic] = useState(null);
  const [started, setStarted] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async (userText) => {
    if (!userText.trim() || loading) return;
    const newMessages = [...messages, { role: "user", content: userText }];
    setMessages(newMessages);
    setInput("");
    setLoading(true);
    setStarted(true);

    try {
      const response = await fetch("/api/anthropic/v1/messages", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "x-api-key": import.meta.env.VITE_ANTHROPIC_API_KEY,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true"
        },
        body: JSON.stringify({
          model: "claude-3-5-sonnet-20241022",
          max_tokens: 1000,
          system: SYSTEM_PROMPT,
          messages: newMessages,
        }),
      });
      const data = await response.json();
      
      if (data.error) {
         setMessages([...newMessages, { role: "assistant", content: `⚠️ API Error: ${data.error.message}` }]);
         setLoading(false);
         return;
      }
      
      const reply = data.content?.map(b => b.text || "").join("") || "Lo siento, hubo un error procesando tus datos.";

      // Auto-detect level from response keywords
      if (reply.includes("principiante") || reply.includes("básico") || reply.includes("primero")) setCurrentLevel("beginner");
      else if (reply.includes("intermedio") || reply.includes("POO") || reply.includes("clase")) setCurrentLevel("intermediate");
      else if (reply.includes("avanzado") || reply.includes("decorador") || reply.includes("async")) setCurrentLevel("advanced");
      else if (reply.includes("experto") || reply.includes("arquitectura") || reply.includes("metaclase")) setCurrentLevel("expert");

      setMessages([...newMessages, { role: "assistant", content: reply }]);
    } catch (err) {
      setMessages([...newMessages, { role: "assistant", content: "⚠️ Hubo un error de conexión con la API local. Por favor intenta de nuevo." }]);
    }
    setLoading(false);
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const quickStart = (option) => {
    const prompts = {
      zero: "Hola! Quiero comenzar desde cero absoluto. Nunca he programado antes.",
      experience: "Hola! Tengo algo de experiencia programando. Quiero ver el currículo y ubicarme.",
      topic: "Hola! Tengo un tema específico que quiero aprender. Muéstrame las opciones disponibles.",
    };
    sendMessage(prompts[option]);
  };

  const level = LEVELS[currentLevel];

  return (
    <div style={{
      minHeight: "100vh", background: "#0a0e1a",
      fontFamily: "'Inter', system-ui, sans-serif",
      display: "flex", flexDirection: "column",
      color: "#e2e8f0",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Fira+Code:wght@400;500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        @keyframes bounce { 0%,80%,100%{transform:translateY(0)} 40%{transform:translateY(-8px)} }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }
        @keyframes fadeIn { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
        @keyframes glow { 0%,100%{box-shadow:0 0 20px rgba(74,222,128,0.3)} 50%{box-shadow:0 0 40px rgba(74,222,128,0.6)} }
        ::-webkit-scrollbar{width:6px} ::-webkit-scrollbar-track{background:transparent}
        ::-webkit-scrollbar-thumb{background:rgba(74,222,128,0.3);border-radius:3px}
        textarea:focus{outline:none}
      `}</style>

      {/* Header */}
      <div style={{
        padding: "16px 24px", borderBottom: "1px solid rgba(255,255,255,0.07)",
        background: "rgba(255,255,255,0.02)", backdropFilter: "blur(10px)",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        position: "sticky", top: 0, zIndex: 10,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{
            width: 44, height: 44, borderRadius: 12,
            background: "linear-gradient(135deg, #4ade80, #22d3ee)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 24, animation: "glow 3s ease-in-out infinite",
          }}>🐍</div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 18, letterSpacing: "-0.5px" }}>
              Py<span style={{ color: "#4ade80" }}>Mentor</span>
            </div>
            <div style={{ fontSize: 11, color: "#64748b" }}>Tu profesor personal de Python & Tech</div>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{
            padding: "5px 12px", borderRadius: 20,
            background: `${level.color}20`, border: `1px solid ${level.color}50`,
            color: level.color, fontSize: 12, fontWeight: 600,
            display: "flex", alignItems: "center", gap: 5,
          }}>
            <span>{level.emoji}</span>
            <span>{level.label}</span>
          </div>
        </div>
      </div>

      {/* Topics bar */}
      <div style={{
        display: "flex", gap: 8, padding: "10px 24px", overflowX: "auto",
        borderBottom: "1px solid rgba(255,255,255,0.05)",
        background: "rgba(255,255,255,0.01)",
      }}>
        {TOPICS.map(t => (
          <button key={t.id} onClick={() => {
            setCurrentTopic(t.id);
            sendMessage(`Quiero aprender sobre: ${t.label}`);
          }} style={{
            padding: "5px 12px", borderRadius: 20, border: "1px solid rgba(255,255,255,0.1)",
            background: currentTopic === t.id ? "rgba(74,222,128,0.15)" : "rgba(255,255,255,0.04)",
            color: currentTopic === t.id ? "#4ade80" : "#94a3b8",
            fontSize: 12, cursor: "pointer", whiteSpace: "nowrap",
            transition: "all 0.2s", fontWeight: 500,
            display: "flex", alignItems: "center", gap: 5,
          }}>
            <span>{t.icon}</span><span>{t.label}</span>
          </button>
        ))}
      </div>

      {/* Messages area */}
      <div style={{ flex: 1, overflowY: "auto", padding: "24px" }}>
        {!started ? (
          <div style={{
            display: "flex", flexDirection: "column", alignItems: "center",
            justifyContent: "center", minHeight: "50vh", gap: 32,
            animation: "fadeIn 0.6s ease",
          }}>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 64, marginBottom: 16 }}>🐍</div>
              <h1 style={{
                fontSize: 32, fontWeight: 800, letterSpacing: "-1px",
                background: "linear-gradient(135deg, #4ade80, #22d3ee, #a78bfa)",
                WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
                marginBottom: 8,
              }}>¡Bienvenido a PyMentor!</h1>
              <p style={{ color: "#64748b", fontSize: 15, maxWidth: 400 }}>
                Tu camino de cero a experto en Python, IA, Git, Bases de Datos y más.
              </p>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 12, width: "100%", maxWidth: 420 }}>
              <p style={{ textAlign: "center", color: "#94a3b8", fontSize: 13, marginBottom: 4 }}>¿Cómo quieres comenzar?</p>
              {[
                { key: "zero", icon: "🌱", title: "Comenzar desde cero", desc: "Nunca he programado antes" },
                { key: "experience", icon: "⚡", title: "Ya tengo experiencia", desc: "Quiero ubicarme en el currículo" },
                { key: "topic", icon: "🎯", title: "Tema específico", desc: "Tengo algo concreto que aprender" },
              ].map(opt => (
                <button key={opt.key} onClick={() => quickStart(opt.key)} style={{
                  padding: "14px 20px", borderRadius: 14, cursor: "pointer",
                  background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)",
                  color: "#e2e8f0", textAlign: "left", transition: "all 0.2s",
                  display: "flex", alignItems: "center", gap: 14,
                }}
                  onMouseEnter={e => {
                    e.currentTarget.style.background = "rgba(74,222,128,0.1)";
                    e.currentTarget.style.borderColor = "rgba(74,222,128,0.4)";
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.background = "rgba(255,255,255,0.04)";
                    e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)";
                  }}>
                  <span style={{ fontSize: 24 }}>{opt.icon}</span>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{opt.title}</div>
                    <div style={{ color: "#64748b", fontSize: 12 }}>{opt.desc}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div>
            {messages.map((msg, i) => (
              <div key={i} style={{ animation: "fadeIn 0.3s ease" }}>
                <Message msg={msg} />
              </div>
            ))}
            {loading && (
              <div style={{ display: "flex", alignItems: "flex-start", gap: 10, marginBottom: 16 }}>
                <div style={{
                  width: 36, height: 36, borderRadius: "50%",
                  background: "linear-gradient(135deg, #4ade80, #22d3ee)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 18, animation: "pulse 1s ease-in-out infinite",
                }}>🐍</div>
                <div style={{
                  background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: "18px 18px 18px 4px",
                }}>
                  <TypingIndicator />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {/* Input area */}
      <div style={{
        padding: "16px 24px", borderTop: "1px solid rgba(255,255,255,0.07)",
        background: "rgba(255,255,255,0.02)",
      }}>
        <div style={{
          display: "flex", gap: 12, alignItems: "flex-end",
          background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
          borderRadius: 16, padding: "10px 16px",
          transition: "border-color 0.2s",
        }}
          onFocus={e => e.currentTarget.style.borderColor = "rgba(74,222,128,0.5)"}
          onBlur={e => e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)"}
        >
          <textarea
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                sendMessage(input);
              }
            }}
            placeholder="Escribe tu pregunta o responde al profesor... (Enter para enviar)"
            rows={1}
            style={{
              flex: 1, background: "transparent", border: "none",
              color: "#e2e8f0", fontSize: 14, resize: "none",
              lineHeight: 1.6, maxHeight: 120, overflow: "auto",
              fontFamily: "inherit",
            }}
            onInput={e => {
              e.target.style.height = "auto";
              e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px";
            }}
          />
          <button
            onClick={() => sendMessage(input)}
            disabled={loading || !input.trim()}
            style={{
              width: 36, height: 36, borderRadius: 10, border: "none",
              background: loading || !input.trim()
                ? "rgba(74,222,128,0.2)"
                : "linear-gradient(135deg, #4ade80, #22d3ee)",
              cursor: loading || !input.trim() ? "not-allowed" : "pointer",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 16, transition: "all 0.2s", flexShrink: 0,
              color: "#0a0e1a",
            }}>
            {loading ? "⏳" : "➤"}
          </button>
        </div>
        <div style={{ textAlign: "center", marginTop: 8, color: "#334155", fontSize: 11 }}>
          PyMentor • Powered by Claude • Aprende Python de cero a experto
        </div>
      </div>
    </div>
  );
}
