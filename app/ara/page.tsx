import type { Metadata } from 'next';
import SearchClient from '@/components/SearchClient';

export const metadata: Metadata = {
  title: 'Arama',
  description: 'KANADALIYIZ arşivinde arama yapın.',
};

export default function SearchPage() {
  return (
    <div className="container layout">
      <div>
        <div className="page-title">
          <h1>Arama</h1>
        </div>
        <SearchClient />
      </div>
    </div>
  );
}
