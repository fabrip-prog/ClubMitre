'use client';

import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { exportToCSV } from '@/lib/utils';
import { mockJugadores } from '@/data/mockData';
import { FiDownload, FiFileText } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function ReportesPage() {
  const exportarPlantel = () => {
    const data = mockJugadores.map(j => ({
      Dorsal: j.numero_camiseta,
      Nombre: j.nombre_completo,
      Posicion: j.posicion,
      Edad: j.edad,
      Altura_cm: j.altura_cm,
      Peso_kg: j.peso_kg,
      Estado: j.estado,
      Velocidad_Indice: j.capacidades.velocidad,
      Resistencia_Indice: j.capacidades.resistencia,
      Fuerza_Indice: j.capacidades.fuerza,
    }));
    exportToCSV(data, 'Reporte_Plantel_Mitre_2026.csv');
    toast.success('Reporte CSV descargado con éxito');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
          Informes y Reportes Exportables
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Descarga en formato tabular (CSV / Excel) de rendimiento, cargas y evaluaciones físicas
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card title="Planilla General del Plantel" subtitle="Datos antropométricos y estado médico">
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Incluye todos los jugadores activos, dorsales, posiciones, alturas, pesos e índices físicos.
          </p>
          <Button icon={<FiDownload />} onClick={exportarPlantel}>
            Descargar CSV Plantel
          </Button>
        </Card>

        <Card title="Reporte de Cargas GPS" subtitle="Volumen y distancias recorridas">
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Resumen de microciclos, distancias totales (km), sprints por encima de 21 km/h y RPE acumulado.
          </p>
          <Button variant="secondary" icon={<FiDownload />} onClick={() => toast.success('Generando reporte GPS...')}>
            Descargar CSV Cargas
          </Button>
        </Card>
      </div>
    </div>
  );
}
