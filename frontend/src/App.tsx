import { useEffect, useState } from 'react';

type Pronostico = {
  date: string;
  temperatureC: number;
  summary: string;
};

function App() {
  const [datos, setDatos] = useState<Pronostico[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL}/weatherforecast`)
      .then((r) => r.json())
      .then(setDatos)
      .catch(() => setError('No se pudo conectar con la API'));
  }, []);

  if (error) return <p>{error}</p>;

  return (
    <ul>
      {datos.map((d) => (
        <li key={d.date}>
          {d.date}: {d.temperatureC} °C ({d.summary})
        </li>
      ))}
    </ul>
  );
}

export default App;