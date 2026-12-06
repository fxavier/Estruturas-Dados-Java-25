package eda;

public final class GeoHash {
    private GeoHash() {}
    private static final String BASE32 = "0123456789bcdefghjkmnpqrstuvwxyz";

    // >>> GeoHash.encode
    /** Intercala bits de longitude e latitude (bisecção sucessiva) e codifica em base32. */
    public static String encode(double lat, double lon, int precision) {
        double latLo = -90, latHi = 90, lonLo = -180, lonHi = 180;
        StringBuilder sb = new StringBuilder();
        boolean evenBit = true;                     // começa pela longitude
        int bit = 0, ch = 0;
        while (sb.length() < precision) {
            if (evenBit) {
                double mid = (lonLo + lonHi) / 2;
                if (lon >= mid) { ch = (ch << 1) | 1; lonLo = mid; } else { ch <<= 1; lonHi = mid; }
            } else {
                double mid = (latLo + latHi) / 2;
                if (lat >= mid) { ch = (ch << 1) | 1; latLo = mid; } else { ch <<= 1; latHi = mid; }
            }
            evenBit = !evenBit;
            if (++bit == 5) { sb.append(BASE32.charAt(ch)); bit = 0; ch = 0; }
        }
        return sb.toString();
    }
    // <<<

    // >>> GeoHash.haversine
    /** Distância na esfera (km) entre dois pontos. */
    public static double haversineKm(double lat1, double lon1, double lat2, double lon2) {
        double R = 6371.0088;                       // raio médio da Terra (km)
        double dLat = Math.toRadians(lat2 - lat1), dLon = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                 + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        return 2 * R * Math.asin(Math.sqrt(a));
    }
    // <<<
}
