import Layout from "../components/layout/Layout";

function Dashboard() {
  return (
    <Layout>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="rounded-3xl bg-white p-6 shadow-sm dark:bg-slate-900">
          <p className="text-sm font-medium text-slate-400">Cotizaciones</p>
          <h3 className="mt-3 text-3xl font-bold text-slate-800 dark:text-white">
            0
          </h3>
          <p className="mt-2 text-sm text-slate-400">Registradas hoy</p>
        </div>

        <div className="rounded-3xl bg-white p-6 shadow-sm dark:bg-slate-900">
          <p className="text-sm font-medium text-slate-400">Clientes</p>
          <h3 className="mt-3 text-3xl font-bold text-slate-800 dark:text-white">
            0
          </h3>
          <p className="mt-2 text-sm text-slate-400">Clientes activos</p>
        </div>

        <div className="rounded-3xl bg-white p-6 shadow-sm dark:bg-slate-900">
          <p className="text-sm font-medium text-slate-400">Usuarios</p>
          <h3 className="mt-3 text-3xl font-bold text-slate-800 dark:text-white">
            0
          </h3>
          <p className="mt-2 text-sm text-slate-400">Usuarios registrados</p>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-3xl bg-white p-6 shadow-sm dark:bg-slate-900 lg:col-span-2">
          <h3 className="text-lg font-bold text-slate-800 dark:text-white">
            Últimas cotizaciones
          </h3>

          <div className="mt-6 rounded-2xl border border-dashed border-slate-200 p-10 text-center text-slate-400 dark:border-slate-700 dark:text-slate-500">
            Aún no hay cotizaciones registradas.
          </div>
        </div>

        <div className="rounded-3xl bg-white p-6 shadow-sm dark:bg-slate-900">
          <h3 className="text-lg font-bold text-slate-800 dark:text-white">
            Resumen
          </h3>

          <div className="mt-6 space-y-4">
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Pendientes</span>
              <strong className="text-slate-700 dark:text-white">0</strong>
            </div>

            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Aprobadas</span>
              <strong className="text-slate-700 dark:text-white">0</strong>
            </div>

            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Rechazadas</span>
              <strong className="text-slate-700 dark:text-white">0</strong>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

export default Dashboard;