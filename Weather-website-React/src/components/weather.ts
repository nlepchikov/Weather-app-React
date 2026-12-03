const BASE_URL = 'https://data.api.xweather.com'

const auth = {
  client_id: import.meta.env.VITE_XWEATHER_CLIENT_ID,
  client_secret: import.meta.env.VITE_XWEATHER_CLIENT_SECRET,
};

export type Place = {
  name: string;
  country : string;
  lat: number;
  lon: number;
}

export type Observation = { 
  tempC: number;
  tempF: number;
  humidity: number;
  weather: string;
  windSpeedKPH: number;
  precipMM: number;
}

type PlacesResponse = {
  success: boolean;
  error : { code: string, description: string,} | null;
  response : {
    loc: { lat: number; long: number };
    place: { name: string; country: string };
    profile: { pop: number | null };
  }[];
};

type ObservationsResponse = {
  success: boolean;
  error: {code: string, description: string} | null;
  response: {ob: Observation};
}

export async function searchPlace(name: string, signal?: AbortSignal): Promise<Place>{
  const params = new URLSearchParams({
    ...auth,
    query: `name:${name}`,
    limit: '10',
  });

  const res = await fetch(`${BASE_URL}/places/search?${params}`, { signal });
  if(!res.ok) throw new Error(`Search failed: ${res.status}`);

  const json: PlacesResponse = await res.json();
  if(!json.success || json.response.length === 0){
    throw new Error('City is not found');
  }

  const best = [...json.response].sort(
    (a,b) => (b.profile.pop ?? 0) - (a.profile.pop ?? 0)
  )[0];

  return {
    name: best.place.name,
    country: best.place.country,
    lat: best.loc.lat,
    lon: best.loc.long,
  };
}



export async function fetchObservation(lat: number, lon: number, signal?: AbortSignal): Promise<Observation> {
  const params = new URLSearchParams({
    ...auth,
    p: `${lat},${lon}`,
  });


  const res = await fetch(`${BASE_URL}/observations?${params}`, { signal });

  if(!res.ok) throw new Error(`FAILED TO FETCH OBSERVATION: ${res.status} ${res.statusText}`);

  const json: ObservationsResponse = await res.json();
  
  console.log(json);

  if(!json.success) {
    throw new Error(json.error?.description || 'FAILED TO FETCH OBSERVATION');
  }
  
  return json.response.ob;


}