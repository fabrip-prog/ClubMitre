'use client';

import { useState } from 'react';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Button from '@/components/ui/Button';
import DivisionSelector from '@/components/forms/DivisionSelector';
import { POSICIONES } from '@/components/forms/PlayerForm';
import { ETIQUETAS_ROL } from '@/lib/permisos';
import { normalizarIntegrante, validarIntegrante } from '@/lib/integrantes';
import { FiMail, FiUser } from 'react-icons/fi';
import toast from 'react-hot-toast';

const ESTADO_INICIAL = {
  nombre: '',
  apellido: '',
  email: '',
  rol: 'jugador',
  jugador_id: '',
  posicion: 'Mediocampista',
  numero_camiseta: '',
};

// Alta de integrante (sección Administración del preparador). Para jugadores reutiliza las posiciones de PlayerForm
// y el DivisionSelector; las reglas de validación son las de src/lib/integrantes.js,
// las mismas que vuelve a aplicar el servidor.
export default function IntegranteForm({ divisiones, fichasLibres = [], onSubmit, onCancel, loading = false }) {
  const [form, setForm] = useState(ESTADO_INICIAL);
  const [seleccionDivisiones, setSeleccionDivisiones] = useState([]);

  const esJugador = form.rol === 'jugador';
  const fichaExistente = esJugador && form.jugador_id;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  // Al elegir una ficha ya cargada por el preparador, se completan nombre y apellido desde ella.
  const handleFicha = (e) => {
    const id = e.target.value;
    const ficha = fichasLibres.find((f) => f.id === id);
    setForm((prev) => ({
      ...prev,
      jugador_id: id,
      nombre: ficha ? ficha.nombre : prev.nombre,
      apellido: ficha ? ficha.apellido : prev.apellido,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const datos = normalizarIntegrante({ ...form, divisiones: seleccionDivisiones });
    const error = validarIntegrante(datos);
    if (error) {
      toast.error(error);
      return;
    }
    const ok = await onSubmit(datos);
    if (ok) {
      setForm(ESTADO_INICIAL);
      setSeleccionDivisiones([]);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Input
          label="Nombre"
          name="nombre"
          value={form.nombre}
          onChange={handleChange}
          placeholder="Ej: Marcos"
          icon={<FiUser />}
          required
        />
        <Input
          label="Apellido"
          name="apellido"
          value={form.apellido}
          onChange={handleChange}
          placeholder="Ej: Sánchez"
          required
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Input
          label="Email"
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          placeholder="usuario@clubmitre.com"
          icon={<FiMail />}
          required
        />
        <Select
          label="Rol"
          name="rol"
          value={form.rol}
          onChange={handleChange}
          options={[
            { value: 'jugador', label: `🏃 ${ETIQUETAS_ROL.jugador}` },
            { value: 'preparador', label: `⚽ ${ETIQUETAS_ROL.preparador}` },
          ]}
        />
      </div>

      {form.rol === 'preparador' && (
        <p className="text-xs font-semibold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 rounded-xl px-3 py-2">
          Un preparador también administra el club: puede gestionar usuarios, roles y divisiones.
        </p>
      )}

      {esJugador && (
        <div className="space-y-4 pt-2 border-t border-slate-200 dark:border-slate-800">
          <Select
            label="Ficha de jugador"
            value={form.jugador_id}
            onChange={handleFicha}
            helperText="Si el preparador ya cargó la ficha, vinculala en lugar de crear una nueva."
            options={[
              { value: '', label: '➕ Crear ficha nueva' },
              ...fichasLibres.map((f) => ({
                value: f.id,
                label: `Vincular ficha existente: ${f.nombre_completo}${f.numero_camiseta != null ? ` (#${f.numero_camiseta})` : ''}`,
              })),
            ]}
          />

          {!fichaExistente && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Select
                  label="Posición"
                  name="posicion"
                  value={form.posicion}
                  onChange={handleChange}
                  options={POSICIONES}
                />
                <Input
                  label="Dorsal (N° Camiseta)"
                  name="numero_camiseta"
                  type="number"
                  min="0"
                  max="99"
                  value={form.numero_camiseta}
                  onChange={handleChange}
                  placeholder="Ej: 8"
                  required
                />
              </div>
              <DivisionSelector value={seleccionDivisiones} onChange={setSeleccionDivisiones} opciones={divisiones} />
            </>
          )}
        </div>
      )}

      <div className="flex justify-end gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
        {onCancel && (
          <Button type="button" variant="ghost" onClick={onCancel}>
            Cancelar
          </Button>
        )}
        <Button type="submit" loading={loading}>
          Crear integrante
        </Button>
      </div>
    </form>
  );
}
