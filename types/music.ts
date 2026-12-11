export interface Artist {
  id: number;
  name: string;
  picture: string;
  nbFan?: number;
}

export interface ArtistSnapshot {
  id: number;
  name: string;
  picture: string;
}

export interface Album {
  id: number;
  title: string;
  cover: string;
  coverBig: string;
  releaseDate?: string;
  artist?: Pick<Artist, 'id' | 'name'>;
  tracks?: Track[];
}

export interface Track {
  id: number;
  title: string;
  duration: number;
  previewUrl: string;
  artist: Pick<Artist, 'id' | 'name' | 'picture'>;
  album: Pick<Album, 'id' | 'title' | 'cover' | 'coverBig'>;
}

export interface TrackSnapshot {
  id: number;
  title: string;
  duration: number;
  artistId: number;
  artistName: string;
  artistPicture: string;
  albumId: number;
  albumTitle: string;
  cover: string;
  coverBig: string;
}

export interface Genre {
  id: number;
  name: string;
  picture: string;
}

export interface SearchResult {
  tracks: Track[];
  artists: Artist[];
  albums: Album[];
}

export interface ChartData {
  tracks: Track[];
  albums: Album[];
  artists: Artist[];
}

export interface Playlist {
  id: string;
  name: string;
  pigment: string;
  tracks: TrackSnapshot[];
  createdAt: string;
  updatedAt: string;
}

export function toArtistSnapshot(artist: Pick<Artist, 'id' | 'name' | 'picture'>): ArtistSnapshot {
  return {
    id: artist.id,
    name: artist.name,
    picture: artist.picture,
  };
}

export function toTrackSnapshot(track: Track): TrackSnapshot {
  return {
    id: track.id,
    title: track.title,
    duration: track.duration,
    artistId: track.artist.id,
    artistName: track.artist.name,
    artistPicture: track.artist.picture,
    albumId: track.album.id,
    albumTitle: track.album.title,
    cover: track.album.cover,
    coverBig: track.album.coverBig,
  };
}

export function toTrack(snapshot: TrackSnapshot): Track {
  return {
    id: snapshot.id,
    title: snapshot.title,
    duration: snapshot.duration,
    previewUrl: '',
    artist: {
      id: snapshot.artistId,
      name: snapshot.artistName,
      picture: snapshot.artistPicture,
    },
    album: {
      id: snapshot.albumId,
      title: snapshot.albumTitle,
      cover: snapshot.cover,
      coverBig: snapshot.coverBig,
    },
  };
}
