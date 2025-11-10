import { useAuth0 } from "@auth0/auth0-react";
import React, { useEffect, useState } from "react";
import LoginButton from "./LoginButton";
import LogoutButton from "./LogoutButton";

const BASE_URL = "http://54.233.23.191:8080";


export default function CursoApp() {
  const [cursos, setCursos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [token, setToken] = useState("")

  const [nome, setNomeCurso] = useState("");
  const [nomeProff, setNomeProff] = useState("");
  const [notaCurso, setNota] = useState("");
  const [descricaoCurso, setDescricao] = useState("");

  const {
    user,
    isAuthenticated,
    getAccessTokenSilently
  } = useAuth0();

  useEffect(() => {
    const fetchToken = async () => {
      try {
        const accessToken = await getAccessTokenSilently();
        console.log(accessToken)
        setToken(accessToken);
      } catch (e) {
        console.error('Erro ao buscar token:', e);
      }
    };

    if (isAuthenticated) {
      fetchToken();
    }
  }, [isAuthenticated, getAccessTokenSilently]);


  if (!isAuthenticated) {
    return <LoginButton />;
  }

  async function fetchCursos() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${BASE_URL}/curso`,{
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) throw new Error(`Erro ao carregar: ${res.status}`);
      const data = await res.json();
      setCursos(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate(e) {
    e.preventDefault();
    setError(null);

    const dto = {
      nome: nome || null,
      notaCurso: notaCurso || null,
      descricaoCurso: descricaoCurso || null
    };

    try {
      const res = await fetch(`${BASE_URL}/curso`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
         },
        body: JSON.stringify(dto)
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Erro ao criar: ${res.status} ${text}`);
      }

      const created = await res.json();
      setCursos(prev => [created, ...prev]);

      setNomeCurso("");
      setNomeProff("");
      setNota("");
      setDescricao("");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="min-h-screen p-6 bg-gray-50 font-sans">

      <div>
        <img src={user.picture} alt={user.name} />
        <h2>{user.name}</h2>
        <p>{user.descricaoCurso}</p>
        <LogoutButton />
      </div>


      <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow p-6">
        <h1 className="text-2xl font-bold mb-4">Cursos</h1>

        <form onSubmit={handleCreate} className="space-y-3 mb-6">

          <div className="grid grid-cols-2 gap-3">
            <input value={nome} onChange={e => setNomeCurso(e.target.value)} placeholder="Nome do curso" className="p-2 border rounded" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <input value={nomeProff} onChange={e => setNomeProff(e.target.value)} placeholder="Nome do professor" className="p-2 border rounded" />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <input value={descricaoCurso} onChange={e => setDescricao(e.target.value)} placeholder="Descrição" className="w-full p-2 border rounded" />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <input value={notaCurso} onChange={e => setNota(e.target.value)} placeholder="Nota do curso" className="p-2 border rounded" />
          </div>

          <div className="flex gap-2">
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">Registrar Curso</button>
            <button type="button" onClick={fetchCursos} className="px-4 py-2 bg-gray-200 rounded">Recarregar</button>
          </div>
        </form>

        {error && <div className="mb-4 text-red-600">{error}</div>}

        <div>
          <h2 className="text-xl font-semibold mb-2">Lista de Cursos</h2>

          {loading ? (
            <div>Carregando...</div>
          ) : cursos.length === 0 ? (
            <div>Nenhum ativo encontrado.</div>
          ) : (
            <ul className="space-y-3">
              {cursos.map((s) => (
                <li key={s.id} className="p-3 border rounded">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="font-semibold">{s.nome}</div>
                      {s.descricaoCurso && <div className="text-sm text-gray-600">{s.descricaoCurso}</div>}
                    </div>
                    <div className="text-right">
                      <div className="font-medium">{s.notaCurso ?? "-"}</div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

    </div>
  );
}