import { HomeClient } from '@/components/home/HomeClient';
import { getInitialHomeData } from '@/lib/deezer-server';

export const revalidate = 3600;

export default async function HomePage() {
  const { indonesia, global, genres } = await getInitialHomeData();
  return (
    <HomeClient
      initialIndonesia={indonesia}
      initialGlobal={global}
      initialGenres={genres}
    />
  );
}
