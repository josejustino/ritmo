'use client';

import useSWR from 'swr';
import {
  LucideArrowUpDown,
  LucideDatabase,
  LucideGitBranch,
  LucideNetwork,
  LucideUserGroup,
} from 'lucide-react';
import { ReactNode } from 'react';
import Link from 'next/link';

type Status = {
  updated_at: string;
  dependencies: Dependencies;
};

type Dependencies = {
  database: Database;
};

type Database = {
  version: string;
  max_connections: number;
  opened_connections: number;
};

type DatabaseMetricKey = keyof Database | 'healthy';

type StatusKeyConfig = {
  title: string;
  icon: ReactNode;
  dbmsName?: string;
  status?: string;
  neonStatus?: ReactNode;
};

async function fetchAPI(key: string) {
  const response = await fetch(key);

  if (!response.ok) {
    throw new Error('Falha ao buscar status.');
  }

  const responseBody = await response.json();

  return responseBody;
}

export default function Status() {
  const { data, isLoading, error } = useSWR<Status>(
    '/api/v1/status',
    fetchAPI,
    {
      refreshInterval: 2000,
    },
  );

  return (
    <div className="bg-slate-50 flex justify-center w-full p-4">
      <div className="flex flex-col items-center max-w-7xl w-full">
        <h1 className="self-start text-zinc-950 font-bold text-2xl">Status</h1>
        <UpdatedAt
          updatedAt={data?.updated_at}
          isLoading={isLoading}
          error={error}
        />
        <DatabaseStatus
          database={data?.dependencies?.database}
          isLoading={isLoading}
          error={error}
        />
      </div>
    </div>
  );
}

function UpdatedAt({
  isLoading,
  updatedAt,
  error,
}: {
  updatedAt: string;
  isLoading: boolean;
  error: unknown;
}) {
  let updatedAtText = '...Carregando';

  if (error) {
    updatedAtText = 'Sistema fora do ar';
  } else if (!isLoading && updatedAt) {
    updatedAtText = new Date(updatedAt).toLocaleString('pt-BR');
  }

  return (
    <div className="flex gap-1 self-start mt-4">
      <span className="text-xs font-normal text-slate-600">
        Última atualização:
      </span>
      <span className="text-xs text-indigo-600 font-medium">
        {updatedAtText}
      </span>
    </div>
  );
}

function DatabaseStatus({
  database,
  isLoading,
  error,
}: {
  database: Database;
  isLoading: boolean;
  error: unknown;
}) {
  const renderStatusText = () => {
    if (isLoading) return 'Conectando...';
    if (error) return 'Offline';

    return 'Online';
  };

  const className = 'w-5 h-5 text-slate-900';
  const mappedStatus: Record<DatabaseMetricKey, StatusKeyConfig> = {
    healthy: {
      title: 'Saúde do Banco',
      icon: <LucideDatabase className={className} />,
      status: renderStatusText(),
      neonStatus: (
        <Link
          href="https://neonstatus.com/"
          target="_blank"
          className="flex flex-row items-center gap-2 mt-4"
        >
          <LucideArrowUpDown className="w-4 h-4 text-slate-500" />
          <span className="text-sm text-slate-500">
            Clique para checar o status do Neon
          </span>
        </Link>
      ),
    },
    version: {
      title: 'Versão',
      icon: <LucideGitBranch className={className} />,
      dbmsName: 'PostgreSQL',
    },
    max_connections: {
      title: 'Conexões máximas',
      icon: <LucideNetwork className={className} />,
    },
    opened_connections: {
      title: 'Conexões abertas',
      icon: <LucideUserGroup className={className} />,
    },
  };

  const renderBadge = () => {
    let badgeBackground: string;

    badgeBackground = 'bg-green-700';

    if (isLoading) {
      badgeBackground = 'bg-yellow-500';
    }

    if (error) {
      badgeBackground = 'bg-red-700';
    }

    return <span className={`flex w-2 h-2 ${badgeBackground} rounded-full`} />;
  };

  const isDatabaseKey = (key: DatabaseMetricKey): key is keyof Database => {
    return key !== 'healthy';
  };

  const renderCardValue = (key: DatabaseMetricKey, config: StatusKeyConfig) => {
    if (error) {
      return 'Offline';
    }

    if (key === 'healthy') {
      return isLoading ? '...' : config.status;
    }

    if (isDatabaseKey(key)) {
      return database?.[key] ?? '...';
    }

    return null;
  };

  return (
    <div className="mt-4 w-full">
      <h2 className="text-lg text-zinc-950 font-medium">Database</h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full mt-3">
        {Object.entries(mappedStatus).map(
          ([key, value]: [DatabaseMetricKey, StatusKeyConfig]) => {
            return (
              <div
                key={key}
                className="flex flex-col items-start border border-slate-200 rounded-lg p-4 shadow-sm shadow-indigo-600/50"
              >
                <div className="flex flex-row w-full justify-between">
                  <div className="flex flex-row items-center gap-2">
                    {value.icon}
                    <span className="text-sm text-slate-900 leading-none">
                      {value.title}
                    </span>
                  </div>
                  {value.status && (
                    <div className="flex flex-row items-center gap-1">
                      {renderBadge()}
                      <span className="text-xs text-slate-500">
                        {value.status}
                      </span>
                    </div>
                  )}
                </div>
                <span
                  className={`text-2xl mt-2 ${error ? 'text-red-700' : 'text-indigo-600'}`}
                >
                  {renderCardValue(key, value)}
                </span>
                {value.dbmsName && (
                  <span className="text-xs text-slate-500 mt-1">
                    {value.dbmsName}
                  </span>
                )}
                {value.neonStatus}
              </div>
            );
          },
        )}
      </div>
    </div>
  );
}
