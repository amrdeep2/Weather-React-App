export type HourlyPoint = {
  time: string;
  tempC: number;
};

type OpenMeteoResponse = {
  hourly?: {
    time: string[];
    temperature_2m: number[];
  };
};

export async function fetchHourlyTemps(
  lat: number,
  lon: number
): Promise<HourlyPoint[]> {
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", String(lat));
  url.searchParams.set("longitude", String(lon));
  url.searchParams.set("hourly", "temperature_2m");
  url.searchParams.set("timezone", "auto");

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error("Failed to fetch Open-Meteo data");
  }

  const data: OpenMeteoResponse = await res.json();

  const times = data.hourly?.time ?? [];
  const temps = data.hourly?.temperature_2m ?? [];

  return times.map((t, i) => ({
    time: t,
    tempC: temps[i],
  }));
}
