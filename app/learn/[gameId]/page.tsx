import GameLearnPage from './LearnClient';

// Static export için gerekli
export function generateStaticParams() {
  return [{ gameId: 'rdr2' }];
}

export default function Page() {
  return <GameLearnPage />;
}
