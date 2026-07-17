export default function MissingApiKeyNotice() {
  return (
    <div className="p-6">
      <div className="bg-red-50 border border-red-200 text-red-800 rounded-xl p-4">
        Δεν έχει οριστεί Google Maps API key. Πρόσθεσε στο <b>.env</b>:
        <pre className="mt-3 bg-white p-3 rounded">
          REACT_APP_GOOGLE_MAPS_API_KEY=YOUR_KEY
        </pre>
        Μετά κάνε restart το React development server.
      </div>
    </div>
  );
}
