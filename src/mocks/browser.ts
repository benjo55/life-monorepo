// import { setupWorker } from "msw/browser"; // ✅ Import correct pour le navigateur
// import { http, HttpResponse } from "msw"; // ✅ Remplace `rest` par `http`

// // Simuler une API Google Maps
// export const worker = setupWorker(
//   http.get("https://maps.googleapis.com/maps/api/geocode/json", async () => {
//     return HttpResponse.json({
//       results: [{ formatted_address: "Adresse simulée" }],
//     });
//   })
// );
